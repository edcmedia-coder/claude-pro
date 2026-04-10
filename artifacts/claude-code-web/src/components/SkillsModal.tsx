import React, { useState } from "react";
import {
  Download,
  Plus,
  ToggleLeft,
  ToggleRight,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Overlay } from "./SettingsModal";

interface SkillsModalProps {
  onClose: () => void;
}

const STORE_SKILLS = [
  {
    id: "store-rust",
    name: "Rust Expert",
    description: "Memory-safe systems programming with Rust",
    category: "Languages",
    systemPrompt:
      "You are a Rust expert. Write idiomatic, safe Rust code. Explain ownership, borrowing, and lifetimes clearly.",
    icon: "⚙️",
  },
  {
    id: "store-go",
    name: "Go Developer",
    description: "Idiomatic Go patterns and concurrency",
    category: "Languages",
    systemPrompt:
      "You are a Go expert. Write idiomatic Go using proper error handling, goroutines, and channels.",
    icon: "🔵",
  },
  {
    id: "store-terraform",
    name: "Terraform IaC",
    description: "Infrastructure as Code with Terraform",
    category: "DevOps",
    systemPrompt:
      "You are a Terraform expert. Write clean, modular HCL configurations and follow IaC best practices.",
    icon: "🏗",
  },
  {
    id: "store-sql",
    name: "SQL Expert",
    description: "Query optimization and schema design",
    category: "Database",
    systemPrompt:
      "You are a SQL expert. Write efficient queries, design normalized schemas, and explain query plans.",
    icon: "🗄",
  },
];

export default function SkillsModal({ onClose }: SkillsModalProps) {
  const { skills, toggleSkill, installSkill, addSkill, deleteSkill } = useApp();
  const [tab, setTab] = useState<"my" | "store">("my");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "Custom",
    systemPrompt: "",
    icon: "⚡",
    enabled: true,
  });

  const installedIds = new Set(skills.map((s) => s.id));

  const handleCreate = () => {
    if (!form.name.trim() || !form.systemPrompt.trim()) return;
    addSkill(form);
    setForm({
      name: "",
      description: "",
      category: "Custom",
      systemPrompt: "",
      icon: "⚡",
      enabled: true,
    });
    setShowCreate(false);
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
            <Zap size={16} style={{ color: "#f59e0b" }} />
            <h2 className="text-sm font-semibold" style={{ color: "#e5e7eb" }}>
              Skills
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
              <Plus size={12} />
              New skill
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

        {/* Tabs */}
        <div
          className="flex flex-shrink-0"
          style={{ borderBottom: "1px solid #1e1e1e" }}
        >
          {(["my", "store"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="flex-1 py-2.5 text-xs font-medium transition-colors"
              style={{
                color: tab === t ? "#f59e0b" : "#6b7280",
                borderBottom: tab === t ? "2px solid #f59e0b" : "2px solid transparent",
              }}
            >
              {t === "my" ? `My Skills (${skills.filter((s) => s.isInstalled).length})` : "Skill Store"}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 p-4 space-y-2">
          {tab === "my" ? (
            skills.filter((s) => s.isInstalled).length === 0 ? (
              <div className="text-center py-8 text-xs" style={{ color: "#4b5563" }}>
                No skills installed yet.
                <br />
                Browse the Skill Store to add some.
              </div>
            ) : (
              skills
                .filter((s) => s.isInstalled)
                .map((skill) => (
                  <div
                    key={skill.id}
                    className="flex items-start gap-3 rounded-lg px-3 py-3"
                    style={{ background: "#0d0d0d", border: "1px solid #1e1e1e" }}
                  >
                    <div className="text-lg leading-none mt-0.5">{skill.icon}</div>
                    <div className="flex-1 min-w-0">
                      <div
                        className="text-xs font-semibold"
                        style={{ color: "#e5e7eb" }}
                      >
                        {skill.name}
                      </div>
                      <div
                        className="text-xs mt-0.5"
                        style={{ color: "#4b5563" }}
                      >
                        {skill.description}
                      </div>
                      <div
                        className="text-xs mt-1 rounded px-1.5 py-0.5 inline-block"
                        style={{
                          background: "#1a1a1a",
                          color: "#6b7280",
                          border: "1px solid #1e1e1e",
                        }}
                      >
                        {skill.category}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => toggleSkill(skill.id)}
                        title={skill.enabled ? "Disable" : "Enable"}
                      >
                        {skill.enabled ? (
                          <ToggleRight size={18} style={{ color: "#f59e0b" }} />
                        ) : (
                          <ToggleLeft size={18} style={{ color: "#4b5563" }} />
                        )}
                      </button>
                      {skill.isCustom && (
                        <button onClick={() => deleteSkill(skill.id)}>
                          <Trash2 size={13} style={{ color: "#4b5563" }} />
                        </button>
                      )}
                    </div>
                  </div>
                ))
            )
          ) : (
            STORE_SKILLS.map((skill) => {
              const installed = installedIds.has(skill.id);
              return (
                <div
                  key={skill.id}
                  className="flex items-start gap-3 rounded-lg px-3 py-3"
                  style={{ background: "#0d0d0d", border: "1px solid #1e1e1e" }}
                >
                  <div className="text-lg leading-none mt-0.5">{skill.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div
                      className="text-xs font-semibold"
                      style={{ color: "#e5e7eb" }}
                    >
                      {skill.name}
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: "#4b5563" }}>
                      {skill.description}
                    </div>
                  </div>
                  <button
                    disabled={installed}
                    onClick={() => {
                      if (!installed) {
                        addSkill({
                          ...skill,
                          enabled: true,
                        });
                      }
                    }}
                    className="flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs flex-shrink-0 transition-colors"
                    style={{
                      background: installed ? "#1a1a1a" : "#1c1404",
                      border: `1px solid ${installed ? "#2a2a2a" : "#3d2e0a"}`,
                      color: installed ? "#4b5563" : "#f59e0b",
                      cursor: installed ? "not-allowed" : "pointer",
                    }}
                  >
                    {installed ? (
                      "Installed"
                    ) : (
                      <>
                        <Download size={11} /> Install
                      </>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Create skill form */}
        {showCreate && (
          <div
            className="p-4 flex-shrink-0 space-y-3"
            style={{ borderTop: "1px solid #1e1e1e" }}
          >
            <div className="text-xs font-semibold" style={{ color: "#9ca3af" }}>
              Create custom skill
            </div>
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Skill name"
              className="w-full rounded-md px-3 py-2 text-xs outline-none"
              style={{
                background: "#0d0d0d",
                border: "1px solid #2a2a2a",
                color: "#e5e7eb",
              }}
            />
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
              placeholder="System prompt…"
              rows={3}
              className="w-full rounded-md px-3 py-2 text-xs outline-none resize-none"
              style={{
                background: "#0d0d0d",
                border: "1px solid #2a2a2a",
                color: "#e5e7eb",
              }}
            />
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
                disabled={!form.name.trim() || !form.systemPrompt.trim()}
                className="rounded px-2.5 py-1.5 text-xs font-medium"
                style={{
                  background: "#f59e0b",
                  color: "#0d0d0d",
                  opacity: !form.name.trim() || !form.systemPrompt.trim() ? 0.5 : 1,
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
