import React, { useState } from "react";
import { Bot, MessageSquarePlus, Plus, Trash2, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Overlay } from "./SettingsModal";
import { GEMINI_MODELS } from "@/lib/gemini";

interface AgentsModalProps {
  onClose: () => void;
}

const AGENT_COLORS = [
  "#f59e0b", "#6366f1", "#10b981", "#ef4444",
  "#ec4899", "#06b6d4", "#8b5cf6", "#f97316",
];
const AGENT_ICONS = ["⚡", "🤖", "🔍", "🏗", "🛡", "🔬", "🚀", "💡", "🎯", "⚙️"];

export default function AgentsModal({ onClose }: AgentsModalProps) {
  const { agents, skills, createConversation, addAgent, deleteAgent, selectConversation } = useApp();
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    systemPrompt: "",
    model: "gemini-2.5-flash",
    icon: "⚡",
    color: "#f59e0b",
    skills: [] as string[],
  });

  const handleCreate = () => {
    if (!form.name.trim()) return;
    addAgent(form);
    setForm({
      name: "",
      description: "",
      systemPrompt: "",
      model: "gemini-2.5-flash",
      icon: "⚡",
      color: "#f59e0b",
      skills: [],
    });
    setShowCreate(false);
  };

  const handleStartChat = (agentId: string) => {
    createConversation(agentId);
    onClose();
  };

  return (
    <Overlay onClose={onClose}>
      <div
        className="rounded-xl w-full max-w-lg"
        style={{
          background: "#111111",
          border: "1px solid #1e1e1e",
          boxShadow: "0 24px 64px rgba(0,0,0,0.6)",
          maxHeight: "80vh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 flex-shrink-0"
          style={{ borderBottom: "1px solid #1e1e1e" }}
        >
          <div className="flex items-center gap-2">
            <Bot size={16} style={{ color: "#f59e0b" }} />
            <h2 className="text-sm font-semibold" style={{ color: "#e5e7eb" }}>
              Agents
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs transition-colors"
              style={{
                background: "#1a1a1a",
                border: "1px solid #2a2a2a",
                color: "#9ca3af",
              }}
            >
              <Plus size={12} /> New agent
            </button>
            <button
              onClick={onClose}
              className="rounded p-1"
              style={{ color: "#6b7280" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#e5e7eb")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#6b7280")}
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Agent list */}
        <div className="overflow-y-auto flex-1 p-4 space-y-2">
          {agents.map((agent) => (
            <div
              key={agent.id}
              className="flex items-start gap-3 rounded-lg px-3 py-3"
              style={{ background: "#0d0d0d", border: "1px solid #1e1e1e" }}
            >
              {/* Icon */}
              <div
                className="flex items-center justify-center rounded-lg flex-shrink-0 text-lg leading-none"
                style={{
                  width: 36,
                  height: 36,
                  background: agent.color + "22",
                  border: `1px solid ${agent.color}44`,
                }}
              >
                {agent.icon}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div
                  className="text-xs font-semibold"
                  style={{ color: "#e5e7eb" }}
                >
                  {agent.name}
                </div>
                <div className="text-xs mt-0.5" style={{ color: "#4b5563" }}>
                  {agent.description}
                </div>
                <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                  <span
                    className="text-xs rounded px-1.5 py-0.5"
                    style={{
                      background: "#1a1a1a",
                      border: "1px solid #1e1e1e",
                      color: "#6b7280",
                    }}
                  >
                    {GEMINI_MODELS.find((m) => m.id === agent.model)?.name ??
                      agent.model}
                  </span>
                  {agent.skills.length > 0 && (
                    <span
                      className="text-xs rounded px-1.5 py-0.5"
                      style={{
                        background: "#1a1a1a",
                        border: "1px solid #1e1e1e",
                        color: "#6b7280",
                      }}
                    >
                      {agent.skills.length} skill
                      {agent.skills.length !== 1 ? "s" : ""}
                    </span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => handleStartChat(agent.id)}
                  className="flex items-center gap-1 rounded px-2 py-1.5 text-xs transition-colors"
                  style={{
                    background: "#1c1404",
                    border: "1px solid #3d2e0a",
                    color: "#f59e0b",
                  }}
                >
                  <MessageSquarePlus size={11} />
                  Chat
                </button>
                {agent.isCustom && (
                  <button
                    onClick={() => deleteAgent(agent.id)}
                    className="rounded p-1.5"
                    style={{ color: "#4b5563" }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color = "#ef4444")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color = "#4b5563")
                    }
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Create form */}
        {showCreate && (
          <div
            className="p-4 flex-shrink-0 space-y-3"
            style={{ borderTop: "1px solid #1e1e1e" }}
          >
            <div className="text-xs font-semibold" style={{ color: "#9ca3af" }}>
              Create custom agent
            </div>

            <div className="flex gap-2">
              {/* Icon picker */}
              <div className="relative group">
                <button
                  className="flex items-center justify-center rounded-lg text-lg"
                  style={{
                    width: 40,
                    height: 40,
                    background: form.color + "22",
                    border: `1px solid ${form.color}44`,
                  }}
                >
                  {form.icon}
                </button>
                {/* Simple inline icon grid */}
                <div
                  className="absolute top-full left-0 mt-1 rounded-lg p-2 grid grid-cols-5 gap-1 z-10"
                  style={{
                    background: "#1a1a1a",
                    border: "1px solid #2a2a2a",
                    display: "none",
                  }}
                >
                  {AGENT_ICONS.map((ic) => (
                    <button
                      key={ic}
                      className="text-base p-1 rounded hover:bg-[#2a2a2a]"
                      onClick={() => setForm((f) => ({ ...f, icon: ic }))}
                    >
                      {ic}
                    </button>
                  ))}
                </div>
              </div>

              <input
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="Agent name"
                className="flex-1 rounded-md px-3 py-2 text-xs outline-none"
                style={{
                  background: "#0d0d0d",
                  border: "1px solid #2a2a2a",
                  color: "#e5e7eb",
                }}
              />
            </div>

            {/* Color picker */}
            <div className="flex gap-1.5">
              {AGENT_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setForm((f) => ({ ...f, color: c }))}
                  className="rounded-full transition-transform"
                  style={{
                    width: 18,
                    height: 18,
                    background: c,
                    outline:
                      form.color === c ? `2px solid ${c}` : "none",
                    outlineOffset: 2,
                    transform: form.color === c ? "scale(1.15)" : "scale(1)",
                  }}
                />
              ))}
            </div>

            <input
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              placeholder="Short description"
              className="w-full rounded-md px-3 py-2 text-xs outline-none"
              style={{
                background: "#0d0d0d",
                border: "1px solid #2a2a2a",
                color: "#e5e7eb",
              }}
            />

            <textarea
              value={form.systemPrompt}
              onChange={(e) =>
                setForm((f) => ({ ...f, systemPrompt: e.target.value }))
              }
              placeholder="System prompt (defines agent behavior)…"
              rows={3}
              className="w-full rounded-md px-3 py-2 text-xs outline-none resize-none"
              style={{
                background: "#0d0d0d",
                border: "1px solid #2a2a2a",
                color: "#e5e7eb",
              }}
            />

            {/* Model select */}
            <select
              value={form.model}
              onChange={(e) =>
                setForm((f) => ({ ...f, model: e.target.value }))
              }
              className="w-full rounded-md px-3 py-2 text-xs outline-none"
              style={{
                background: "#0d0d0d",
                border: "1px solid #2a2a2a",
                color: "#9ca3af",
              }}
            >
              {GEMINI_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>

            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowCreate(false)}
                className="rounded px-2.5 py-1.5 text-xs"
                style={{ color: "#6b7280" }}
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={!form.name.trim()}
                className="rounded px-2.5 py-1.5 text-xs font-medium"
                style={{
                  background: "#f59e0b",
                  color: "#0d0d0d",
                  opacity: !form.name.trim() ? 0.5 : 1,
                }}
              >
                Create
              </button>
            </div>
          </div>
        )}
      </div>
    </Overlay>
  );
}
