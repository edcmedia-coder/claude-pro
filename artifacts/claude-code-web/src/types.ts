export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  model: string;
  systemPrompt?: string;
  agentId?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Skill {
  id: string;
  name: string;
  description: string;
  category: string;
  systemPrompt: string;
  enabled: boolean;
  isInstalled: boolean;
  icon: string;
  isCustom?: boolean;
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
  model: string;
  icon: string;
  color: string;
  skills: string[];
  isCustom?: boolean;
}

export interface AppSettings {
  geminiApiKey?: string;
  defaultModel: string;
  streaming: boolean;
}

export type GroupLabel = "Today" | "Yesterday" | "Last 7 days" | "Older";
