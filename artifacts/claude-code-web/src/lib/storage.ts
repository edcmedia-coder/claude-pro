export const StorageKeys = {
  conversations: "cc_conversations",
  skills: "cc_skills",
  agents: "cc_agents",
  settings: "cc_settings",
} as const;

export function loadFromStorage<T>(key: string): T | null {
  try {
    const item = localStorage.getItem(key);
    return item ? (JSON.parse(item) as T) : null;
  } catch {
    return null;
  }
}

export function saveToStorage<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Storage quota exceeded or unavailable — fail silently
  }
}
