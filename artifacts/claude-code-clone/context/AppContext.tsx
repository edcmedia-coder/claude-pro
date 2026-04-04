import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  isStreaming?: boolean;
  toolCalls?: ToolCall[];
  thinkingContent?: string;
}

export interface ToolCall {
  id: string;
  name: string;
  input: Record<string, unknown>;
  output?: string;
  status: "pending" | "running" | "done" | "error";
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  model: string;
  systemPrompt?: string;
}

export interface Skill {
  id: string;
  name: string;
  description: string;
  content: string;
  category: string;
  version: string;
  enabled: boolean;
  icon: string;
  downloads?: number;
  author?: string;
  tags?: string[];
  createdAt: number;
  updatedAt: number;
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
  skills: string[];
  model: string;
  temperature: number;
  maxTokens: number;
  enabled: boolean;
  icon: string;
  color: string;
  createdAt: number;
  updatedAt: number;
  conversations?: string[];
}

export interface AppSettings {
  geminiApiKey: string;
  defaultModel: string;
  streamingEnabled: boolean;
  theme: "dark" | "light" | "system";
  fontSize: number;
  codeHighlighting: boolean;
}

interface AppContextType {
  conversations: Conversation[];
  currentConversation: Conversation | null;
  skills: Skill[];
  agents: Agent[];
  settings: AppSettings;
  isLoading: boolean;

  createConversation: (agentId?: string) => Conversation;
  deleteConversation: (id: string) => void;
  selectConversation: (id: string) => void;
  addMessage: (conversationId: string, message: Message) => void;
  updateMessage: (
    conversationId: string,
    messageId: string,
    updates: Partial<Message>
  ) => void;
  updateConversationTitle: (id: string, title: string) => void;

  addSkill: (skill: Omit<Skill, "id" | "createdAt" | "updatedAt">) => Skill;
  updateSkill: (id: string, updates: Partial<Skill>) => void;
  deleteSkill: (id: string) => void;
  toggleSkill: (id: string) => void;

  addAgent: (agent: Omit<Agent, "id" | "createdAt" | "updatedAt">) => Agent;
  updateAgent: (id: string, updates: Partial<Agent>) => void;
  deleteAgent: (id: string) => void;

  updateSettings: (updates: Partial<AppSettings>) => void;

  getAgent: (id: string) => Agent | undefined;
  getSkill: (id: string) => Skill | undefined;
}

const AppContext = createContext<AppContextType | null>(null);

const DEFAULT_SETTINGS: AppSettings = {
  geminiApiKey: "",
  defaultModel: "gemini-2.0-flash",
  streamingEnabled: true,
  theme: "dark",
  fontSize: 14,
  codeHighlighting: true,
};

const SAMPLE_SKILLS: Omit<Skill, "createdAt" | "updatedAt">[] = [
  {
    id: "skill-bash",
    name: "Bash Expert",
    description:
      "Expert-level bash scripting, shell commands, and Unix system administration",
    content:
      "You are an expert bash scripter. Write efficient, portable shell scripts with proper error handling, using best practices for Unix/Linux systems. Include comments and handle edge cases.",
    category: "Development",
    version: "1.0.0",
    enabled: true,
    icon: "terminal",
    downloads: 12400,
    author: "community",
    tags: ["bash", "shell", "unix", "scripting"],
  },
  {
    id: "skill-python",
    name: "Python Master",
    description: "Advanced Python development with modern patterns and best practices",
    content:
      "You are a Python expert. Write clean, Pythonic code following PEP 8. Use type hints, proper error handling, and modern Python features. Prefer functional approaches when appropriate.",
    category: "Development",
    version: "2.1.0",
    enabled: true,
    icon: "code",
    downloads: 34200,
    author: "community",
    tags: ["python", "coding", "backend"],
  },
  {
    id: "skill-git",
    name: "Git Workflow",
    description: "Advanced Git workflows, branching strategies, and best practices",
    content:
      "You are a Git expert. Guide through complex branching strategies, conflict resolution, rebase workflows, and collaborative development practices. Always explain the why behind Git operations.",
    category: "DevOps",
    version: "1.2.0",
    enabled: false,
    icon: "git-branch",
    downloads: 8900,
    author: "community",
    tags: ["git", "version-control", "workflow"],
  },
  {
    id: "skill-security",
    name: "Security Auditor",
    description: "Code security review, vulnerability detection, and remediation",
    content:
      "You are a security expert. Review code for vulnerabilities including SQL injection, XSS, CSRF, authentication flaws, and data exposure. Provide specific remediation steps following OWASP guidelines.",
    category: "Security",
    version: "1.5.0",
    enabled: false,
    icon: "shield",
    downloads: 6700,
    author: "community",
    tags: ["security", "audit", "owasp", "vulnerabilities"],
  },
  {
    id: "skill-typescript",
    name: "TypeScript Pro",
    description: "Advanced TypeScript patterns, generics, and type safety",
    content:
      "You are a TypeScript expert. Write fully type-safe code using advanced generics, conditional types, mapped types, and utility types. Avoid any escape hatches like 'any'.",
    category: "Development",
    version: "1.3.0",
    enabled: true,
    icon: "layers",
    downloads: 19800,
    author: "community",
    tags: ["typescript", "types", "javascript"],
  },
  {
    id: "skill-docker",
    name: "Docker & Kubernetes",
    description: "Container orchestration, Dockerfile optimization, K8s manifests",
    content:
      "You are a DevOps expert specializing in Docker and Kubernetes. Write efficient Dockerfiles, docker-compose configurations, and K8s manifests. Focus on security, minimal images, and proper resource management.",
    category: "DevOps",
    version: "1.1.0",
    enabled: false,
    icon: "package",
    downloads: 5400,
    author: "community",
    tags: ["docker", "kubernetes", "containers", "devops"],
  },
];

const SAMPLE_AGENTS: Omit<Agent, "createdAt" | "updatedAt">[] = [
  {
    id: "agent-default",
    name: "Claude Code",
    description: "Intelligent coding assistant powered by Gemini",
    systemPrompt:
      "You are Claude Code, an expert AI coding assistant. Help users write, debug, refactor, and understand code across all programming languages. Be concise, accurate, and provide working examples. Format code blocks with proper syntax highlighting markers.",
    skills: ["skill-bash", "skill-python", "skill-typescript"],
    model: "gemini-2.0-flash",
    temperature: 0.7,
    maxTokens: 8192,
    enabled: true,
    icon: "cpu",
    color: "#D97757",
  },
  {
    id: "agent-architect",
    name: "System Architect",
    description: "High-level system design and architecture planning",
    systemPrompt:
      "You are a senior system architect. Help design scalable, maintainable software systems. Provide architectural diagrams in text form, discuss trade-offs, and recommend proven patterns. Focus on long-term maintainability and scalability.",
    skills: ["skill-docker", "skill-security"],
    model: "gemini-2.0-flash",
    temperature: 0.5,
    maxTokens: 8192,
    enabled: true,
    icon: "grid",
    color: "#5B9BD5",
  },
  {
    id: "agent-reviewer",
    name: "Code Reviewer",
    description: "Thorough code review with actionable feedback",
    systemPrompt:
      "You are an expert code reviewer. Analyze code for bugs, security issues, performance problems, and style violations. Provide specific, actionable feedback with examples. Rate severity as critical/major/minor.",
    skills: ["skill-security", "skill-typescript", "skill-git"],
    model: "gemini-2.0-flash",
    temperature: 0.3,
    maxTokens: 8192,
    enabled: true,
    icon: "eye",
    color: "#4CAF80",
  },
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] =
    useState<Conversation | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [convData, skillData, agentData, settingsData] = await Promise.all([
        AsyncStorage.getItem("conversations"),
        AsyncStorage.getItem("skills"),
        AsyncStorage.getItem("agents"),
        AsyncStorage.getItem("settings"),
      ]);

      if (convData) setConversations(JSON.parse(convData));

      if (skillData) {
        setSkills(JSON.parse(skillData));
      } else {
        const now = Date.now();
        const defaultSkills = SAMPLE_SKILLS.map((s) => ({
          ...s,
          createdAt: now,
          updatedAt: now,
        }));
        setSkills(defaultSkills);
        await AsyncStorage.setItem("skills", JSON.stringify(defaultSkills));
      }

      if (agentData) {
        setAgents(JSON.parse(agentData));
      } else {
        const now = Date.now();
        const defaultAgents = SAMPLE_AGENTS.map((a) => ({
          ...a,
          createdAt: now,
          updatedAt: now,
        }));
        setAgents(defaultAgents);
        await AsyncStorage.setItem("agents", JSON.stringify(defaultAgents));
      }

      if (settingsData) {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(settingsData) });
      }
    } catch (err) {
      console.error("Failed to load data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const saveConversations = useCallback(async (convs: Conversation[]) => {
    await AsyncStorage.setItem("conversations", JSON.stringify(convs));
  }, []);

  const saveSkills = useCallback(async (s: Skill[]) => {
    await AsyncStorage.setItem("skills", JSON.stringify(s));
  }, []);

  const saveAgents = useCallback(async (a: Agent[]) => {
    await AsyncStorage.setItem("agents", JSON.stringify(a));
  }, []);

  const createConversation = useCallback(
    (agentId?: string) => {
      const agent = agentId ? agents.find((a) => a.id === agentId) : agents[0];
      const newConv: Conversation = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        title: "New Conversation",
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
        model: agent?.model || settings.defaultModel,
        systemPrompt: agent?.systemPrompt,
      };
      const updated = [newConv, ...conversations];
      setConversations(updated);
      setCurrentConversation(newConv);
      saveConversations(updated);
      return newConv;
    },
    [conversations, agents, settings.defaultModel, saveConversations]
  );

  const deleteConversation = useCallback(
    (id: string) => {
      const updated = conversations.filter((c) => c.id !== id);
      setConversations(updated);
      if (currentConversation?.id === id) {
        setCurrentConversation(updated[0] || null);
      }
      saveConversations(updated);
    },
    [conversations, currentConversation, saveConversations]
  );

  const selectConversation = useCallback(
    (id: string) => {
      const conv = conversations.find((c) => c.id === id);
      if (conv) setCurrentConversation(conv);
    },
    [conversations]
  );

  const addMessage = useCallback(
    (conversationId: string, message: Message) => {
      setConversations((prev) => {
        const updated = prev.map((c) => {
          if (c.id !== conversationId) return c;
          const messages = [...c.messages, message];
          const title =
            c.messages.length === 0 && message.role === "user"
              ? message.content.slice(0, 40) +
                (message.content.length > 40 ? "..." : "")
              : c.title;
          return { ...c, messages, title, updatedAt: Date.now() };
        });
        saveConversations(updated);
        return updated;
      });
      setCurrentConversation((prev) => {
        if (!prev || prev.id !== conversationId) return prev;
        const messages = [...prev.messages, message];
        const title =
          prev.messages.length === 0 && message.role === "user"
            ? message.content.slice(0, 40) +
              (message.content.length > 40 ? "..." : "")
            : prev.title;
        return { ...prev, messages, title, updatedAt: Date.now() };
      });
    },
    [saveConversations]
  );

  const updateMessage = useCallback(
    (conversationId: string, messageId: string, updates: Partial<Message>) => {
      setConversations((prev) => {
        const updated = prev.map((c) => {
          if (c.id !== conversationId) return c;
          const messages = c.messages.map((m) =>
            m.id === messageId ? { ...m, ...updates } : m
          );
          return { ...c, messages, updatedAt: Date.now() };
        });
        saveConversations(updated);
        return updated;
      });
      setCurrentConversation((prev) => {
        if (!prev || prev.id !== conversationId) return prev;
        const messages = prev.messages.map((m) =>
          m.id === messageId ? { ...m, ...updates } : m
        );
        return { ...prev, messages, updatedAt: Date.now() };
      });
    },
    [saveConversations]
  );

  const updateConversationTitle = useCallback(
    (id: string, title: string) => {
      setConversations((prev) => {
        const updated = prev.map((c) =>
          c.id === id ? { ...c, title, updatedAt: Date.now() } : c
        );
        saveConversations(updated);
        return updated;
      });
      setCurrentConversation((prev) =>
        prev?.id === id ? { ...prev, title } : prev
      );
    },
    [saveConversations]
  );

  const addSkill = useCallback(
    (skill: Omit<Skill, "id" | "createdAt" | "updatedAt">) => {
      const now = Date.now();
      const newSkill: Skill = {
        ...skill,
        id: "skill-" + now + Math.random().toString(36).substr(2, 9),
        createdAt: now,
        updatedAt: now,
      };
      setSkills((prev) => {
        const updated = [newSkill, ...prev];
        saveSkills(updated);
        return updated;
      });
      return newSkill;
    },
    [saveSkills]
  );

  const updateSkill = useCallback(
    (id: string, updates: Partial<Skill>) => {
      setSkills((prev) => {
        const updated = prev.map((s) =>
          s.id === id ? { ...s, ...updates, updatedAt: Date.now() } : s
        );
        saveSkills(updated);
        return updated;
      });
    },
    [saveSkills]
  );

  const deleteSkill = useCallback(
    (id: string) => {
      setSkills((prev) => {
        const updated = prev.filter((s) => s.id !== id);
        saveSkills(updated);
        return updated;
      });
    },
    [saveSkills]
  );

  const toggleSkill = useCallback(
    (id: string) => {
      setSkills((prev) => {
        const updated = prev.map((s) =>
          s.id === id ? { ...s, enabled: !s.enabled, updatedAt: Date.now() } : s
        );
        saveSkills(updated);
        return updated;
      });
    },
    [saveSkills]
  );

  const addAgent = useCallback(
    (agent: Omit<Agent, "id" | "createdAt" | "updatedAt">) => {
      const now = Date.now();
      const newAgent: Agent = {
        ...agent,
        id: "agent-" + now + Math.random().toString(36).substr(2, 9),
        createdAt: now,
        updatedAt: now,
      };
      setAgents((prev) => {
        const updated = [newAgent, ...prev];
        saveAgents(updated);
        return updated;
      });
      return newAgent;
    },
    [saveAgents]
  );

  const updateAgent = useCallback(
    (id: string, updates: Partial<Agent>) => {
      setAgents((prev) => {
        const updated = prev.map((a) =>
          a.id === id ? { ...a, ...updates, updatedAt: Date.now() } : a
        );
        saveAgents(updated);
        return updated;
      });
    },
    [saveAgents]
  );

  const deleteAgent = useCallback(
    (id: string) => {
      setAgents((prev) => {
        const updated = prev.filter((a) => a.id !== id);
        saveAgents(updated);
        return updated;
      });
    },
    [saveAgents]
  );

  const updateSettings = useCallback(
    async (updates: Partial<AppSettings>) => {
      const updated = { ...settings, ...updates };
      setSettings(updated);
      await AsyncStorage.setItem("settings", JSON.stringify(updated));
    },
    [settings]
  );

  const getAgent = useCallback(
    (id: string) => agents.find((a) => a.id === id),
    [agents]
  );

  const getSkill = useCallback(
    (id: string) => skills.find((s) => s.id === id),
    [skills]
  );

  return (
    <AppContext.Provider
      value={{
        conversations,
        currentConversation,
        skills,
        agents,
        settings,
        isLoading,
        createConversation,
        deleteConversation,
        selectConversation,
        addMessage,
        updateMessage,
        updateConversationTitle,
        addSkill,
        updateSkill,
        deleteSkill,
        toggleSkill,
        addAgent,
        updateAgent,
        deleteAgent,
        updateSettings,
        getAgent,
        getSkill,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
