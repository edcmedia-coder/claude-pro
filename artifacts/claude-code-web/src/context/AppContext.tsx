import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { Agent, AppSettings, Conversation, Message, Skill } from "@/types";
import { loadFromStorage, saveToStorage, StorageKeys } from "@/lib/storage";
import { generateId } from "@/lib/utils";
import { sendMessageToGemini } from "@/lib/gemini";

// ─── Default data ────────────────────────────────────────────────────────────

const DEFAULT_SKILLS: Skill[] = [
  {
    id: "skill-bash",
    name: "Bash Expert",
    description: "Shell scripting, pipelines, and POSIX best practices",
    category: "DevOps",
    systemPrompt:
      "You are an expert in bash scripting and shell commands. Provide efficient, safe shell scripts and explain any potential pitfalls.",
    enabled: true,
    isInstalled: true,
    icon: "terminal",
  },
  {
    id: "skill-python",
    name: "Python Master",
    description: "Idiomatic Python, type hints, and modern tooling",
    category: "Languages",
    systemPrompt:
      "You are a Python expert. Write idiomatic, PEP-8 compliant Python with type hints. Prefer modern patterns and standard library solutions.",
    enabled: true,
    isInstalled: true,
    icon: "code",
  },
  {
    id: "skill-ts",
    name: "TypeScript Pro",
    description: "Strict TypeScript, generics, and type safety",
    category: "Languages",
    systemPrompt:
      "You are a TypeScript expert. Enforce strict type safety, use generics appropriately, and follow modern TypeScript patterns.",
    enabled: false,
    isInstalled: true,
    icon: "file-code",
  },
  {
    id: "skill-git",
    name: "Git Workflow",
    description: "Branching strategies, rebasing, and commit hygiene",
    category: "Tools",
    systemPrompt:
      "You are a git expert. Advise on clean commit messages, branching strategies, and conflict resolution.",
    enabled: false,
    isInstalled: true,
    icon: "git-branch",
  },
  {
    id: "skill-security",
    name: "Security Auditor",
    description: "OWASP, vulnerability analysis, and secure coding",
    category: "Security",
    systemPrompt:
      "You are a security expert. Review code for vulnerabilities, suggest mitigations, and reference OWASP guidelines.",
    enabled: false,
    isInstalled: true,
    icon: "shield",
  },
  {
    id: "skill-docker",
    name: "Docker & K8s",
    description: "Containers, orchestration, and cloud-native patterns",
    category: "DevOps",
    systemPrompt:
      "You are an expert in Docker and Kubernetes. Write efficient Dockerfiles, compose files, and Kubernetes manifests.",
    enabled: false,
    isInstalled: false,
    icon: "box",
  },
];

const DEFAULT_AGENTS: Agent[] = [
  {
    id: "agent-claude",
    name: "Claude Code",
    description: "General-purpose coding assistant",
    systemPrompt:
      "You are Claude Code, an AI assistant specialized in software engineering. Help with coding tasks, debugging, architecture decisions, and code reviews. Be precise, practical, and show working code examples.",
    model: "gemini-2.5-flash",
    icon: "⚡",
    color: "#f59e0b",
    skills: ["skill-bash", "skill-python"],
  },
  {
    id: "agent-architect",
    name: "System Architect",
    description: "High-level design and system thinking",
    systemPrompt:
      "You are a senior system architect. Help with software design, scalability, microservices, database modeling, and technical decision-making. Think in terms of trade-offs, constraints, and long-term maintainability.",
    model: "gemini-2.5-pro",
    icon: "🏗",
    color: "#6366f1",
    skills: [],
  },
  {
    id: "agent-reviewer",
    name: "Code Reviewer",
    description: "Thorough code review and quality feedback",
    systemPrompt:
      "You are an expert code reviewer. Analyze code for correctness, performance, security, readability, and maintainability. Be specific about issues and suggest concrete improvements.",
    model: "gemini-2.5-flash",
    icon: "🔍",
    color: "#10b981",
    skills: ["skill-security", "skill-ts"],
  },
];

const DEFAULT_SETTINGS: AppSettings = {
  defaultModel: "gemini-2.5-flash",
  streaming: true,
};

// ─── Context ─────────────────────────────────────────────────────────────────

interface AppContextValue {
  // State
  conversations: Conversation[];
  currentConversationId: string | null;
  skills: Skill[];
  agents: Agent[];
  settings: AppSettings;
  isStreaming: boolean;

  // Derived
  currentConversation: Conversation | null;

  // Actions
  createConversation: (agentId?: string) => string;
  selectConversation: (id: string | null) => void;
  deleteConversation: (id: string) => void;
  sendMessage: (content: string) => Promise<void>;
  updateSettings: (patch: Partial<AppSettings>) => void;
  toggleSkill: (id: string) => void;
  installSkill: (id: string) => void;
  addSkill: (skill: Omit<Skill, "id" | "isInstalled">) => void;
  deleteSkill: (id: string) => void;
  addAgent: (agent: Omit<Agent, "id">) => void;
  updateAgent: (id: string, patch: Partial<Agent>) => void;
  deleteAgent: (id: string) => void;
  stopStreaming: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>(
    () => loadFromStorage<Conversation[]>(StorageKeys.conversations) ?? [],
  );
  const [currentConversationId, setCurrentConversationId] = useState<
    string | null
  >(null);
  const [skills, setSkills] = useState<Skill[]>(
    () => loadFromStorage<Skill[]>(StorageKeys.skills) ?? DEFAULT_SKILLS,
  );
  const [agents, setAgents] = useState<Agent[]>(
    () => loadFromStorage<Agent[]>(StorageKeys.agents) ?? DEFAULT_AGENTS,
  );
  const [settings, setSettings] = useState<AppSettings>(
    () => loadFromStorage<AppSettings>(StorageKeys.settings) ?? DEFAULT_SETTINGS,
  );
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<boolean>(false);

  // Persist on change
  useEffect(() => {
    saveToStorage(StorageKeys.conversations, conversations);
  }, [conversations]);

  useEffect(() => {
    saveToStorage(StorageKeys.skills, skills);
  }, [skills]);

  useEffect(() => {
    saveToStorage(StorageKeys.agents, agents);
  }, [agents]);

  useEffect(() => {
    saveToStorage(StorageKeys.settings, settings);
  }, [settings]);

  const currentConversation = conversations.find(
    (c) => c.id === currentConversationId,
  ) ?? null;

  const createConversation = useCallback(
    (agentId?: string): string => {
      const agent = agents.find((a) => a.id === agentId);
      const conv: Conversation = {
        id: generateId(),
        title: "New conversation",
        messages: [],
        model: agent?.model ?? settings.defaultModel,
        systemPrompt: agent?.systemPrompt,
        agentId,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setConversations((prev) => [conv, ...prev]);
      setCurrentConversationId(conv.id);
      return conv.id;
    },
    [agents, settings.defaultModel],
  );

  const selectConversation = useCallback((id: string | null) => {
    setCurrentConversationId(id);
  }, []);

  const deleteConversation = useCallback(
    (id: string) => {
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (currentConversationId === id) {
        setCurrentConversationId(null);
      }
    },
    [currentConversationId],
  );

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isStreaming) return;

      // Ensure we have an active conversation
      let convId = currentConversationId;
      if (!convId) {
        convId = createConversation();
      }

      const userMsg: Message = {
        id: generateId(),
        role: "user",
        content: content.trim(),
        timestamp: Date.now(),
      };

      const assistantMsgId = generateId();
      const assistantMsg: Message = {
        id: assistantMsgId,
        role: "assistant",
        content: "",
        timestamp: Date.now(),
      };

      // Add user message and placeholder for assistant
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== convId) return c;
          const updated = {
            ...c,
            messages: [...c.messages, userMsg, assistantMsg],
            title:
              c.messages.length === 0
                ? content.slice(0, 60)
                : c.title,
            updatedAt: Date.now(),
          };
          return updated;
        }),
      );

      setIsStreaming(true);
      abortRef.current = false;

      try {
        const conv = conversations.find((c) => c.id === convId)!;

        // Build system prompt from agent + active skills
        const agent = agents.find((a) => a.id === conv.agentId);
        const activeSkillPrompts = skills
          .filter((s) => s.enabled && s.isInstalled)
          .map((s) => s.systemPrompt);

        let systemPrompt = conv.systemPrompt ?? agent?.systemPrompt ?? "";
        if (activeSkillPrompts.length > 0) {
          systemPrompt =
            [systemPrompt, ...activeSkillPrompts].filter(Boolean).join("\n\n");
        }

        const history = conv.messages.map((m) => ({
          role: m.role,
          content: m.content,
        }));
        const allMessages = [...history, { role: "user" as const, content: content.trim() }];

        let accumulated = "";

        const onStream = settings.streaming
          ? (chunk: string) => {
              if (abortRef.current) return;
              accumulated += chunk;
              setConversations((prev) =>
                prev.map((c) => {
                  if (c.id !== convId) return c;
                  return {
                    ...c,
                    messages: c.messages.map((m) =>
                      m.id === assistantMsgId
                        ? { ...m, content: accumulated }
                        : m,
                    ),
                  };
                }),
              );
            }
          : undefined;

        const result = await sendMessageToGemini({
          apiKey: settings.geminiApiKey,
          model: conv.model,
          messages: allMessages,
          systemPrompt: systemPrompt || undefined,
          onStream,
        });

        if (!abortRef.current) {
          setConversations((prev) =>
            prev.map((c) => {
              if (c.id !== convId) return c;
              return {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === assistantMsgId
                    ? { ...m, content: result }
                    : m,
                ),
                updatedAt: Date.now(),
              };
            }),
          );
        }
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : "Something went wrong";
        setConversations((prev) =>
          prev.map((c) => {
            if (c.id !== convId) return c;
            return {
              ...c,
              messages: c.messages.map((m) =>
                m.id === assistantMsgId
                  ? { ...m, content: `⚠️ Error: ${errorMsg}` }
                  : m,
              ),
            };
          }),
        );
      } finally {
        setIsStreaming(false);
      }
    },
    [
      currentConversationId,
      conversations,
      agents,
      skills,
      settings,
      isStreaming,
      createConversation,
    ],
  );

  const stopStreaming = useCallback(() => {
    abortRef.current = true;
    setIsStreaming(false);
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleSkill = useCallback((id: string) => {
    setSkills((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)),
    );
  }, []);

  const installSkill = useCallback((id: string) => {
    setSkills((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isInstalled: true } : s)),
    );
  }, []);

  const addSkill = useCallback((skill: Omit<Skill, "id" | "isInstalled">) => {
    const newSkill: Skill = {
      ...skill,
      id: generateId(),
      isInstalled: true,
      isCustom: true,
    };
    setSkills((prev) => [...prev, newSkill]);
  }, []);

  const deleteSkill = useCallback((id: string) => {
    setSkills((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const addAgent = useCallback((agent: Omit<Agent, "id">) => {
    const newAgent: Agent = { ...agent, id: generateId(), isCustom: true };
    setAgents((prev) => [...prev, newAgent]);
  }, []);

  const updateAgent = useCallback((id: string, patch: Partial<Agent>) => {
    setAgents((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    );
  }, []);

  const deleteAgent = useCallback((id: string) => {
    setAgents((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const value: AppContextValue = {
    conversations,
    currentConversationId,
    skills,
    agents,
    settings,
    isStreaming,
    currentConversation,
    createConversation,
    selectConversation,
    deleteConversation,
    sendMessage,
    updateSettings,
    toggleSkill,
    installSkill,
    addSkill,
    deleteSkill,
    addAgent,
    updateAgent,
    deleteAgent,
    stopStreaming,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
