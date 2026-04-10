import React, { useState } from "react";
import { Check, Eye, EyeOff, X, Zap } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { testApiKey, GEMINI_MODELS } from "@/lib/gemini";

interface SettingsModalProps {
  onClose: () => void;
}

export default function SettingsModal({ onClose }: SettingsModalProps) {
  const { settings, updateSettings, conversations } = useApp();
  const [apiKey, setApiKey] = useState(settings.geminiApiKey ?? "");
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<"ok" | "fail" | null>(null);

  const handleSave = () => {
    updateSettings({
      geminiApiKey: apiKey.trim() || undefined,
    });
    onClose();
  };

  const handleTest = async () => {
    if (!apiKey.trim()) return;
    setTesting(true);
    setTestResult(null);
    try {
      const ok = await testApiKey(apiKey.trim());
      setTestResult(ok ? "ok" : "fail");
    } finally {
      setTesting(false);
    }
  };

  return (
    <Overlay onClose={onClose}>
      <div
        className="rounded-xl w-full max-w-md"
        style={{
          background: "#111111",
          border: "1px solid #1e1e1e",
          boxShadow: "0 24px 64px rgba(0,0,0,0.6)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{ borderBottom: "1px solid #1e1e1e" }}
        >
          <div className="flex items-center gap-2">
            <Zap size={16} style={{ color: "#f59e0b" }} />
            <h2 className="text-sm font-semibold" style={{ color: "#e5e7eb" }}>
              Settings
            </h2>
          </div>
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

        <div className="px-5 py-4 space-y-5">
          {/* API Key */}
          <section>
            <label className="block text-xs font-medium mb-1.5" style={{ color: "#9ca3af" }}>
              Gemini API Key
            </label>
            <p className="text-xs mb-2" style={{ color: "#4b5563" }}>
              Optional. Built-in models work without a key. Add your own key to
              use additional models or avoid shared rate limits.
            </p>
            <div
              className="flex items-center rounded-md overflow-hidden"
              style={{ border: "1px solid #2a2a2a", background: "#0d0d0d" }}
            >
              <input
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIza…"
                className="flex-1 bg-transparent px-3 py-2 text-sm outline-none"
                style={{ color: "#e5e7eb" }}
              />
              <button
                onClick={() => setShowKey((s) => !s)}
                className="px-3 py-2"
                style={{ color: "#6b7280" }}
              >
                {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <button
                onClick={handleTest}
                disabled={!apiKey.trim() || testing}
                className="text-xs rounded px-2.5 py-1.5 transition-colors"
                style={{
                  background: "#1a1a1a",
                  border: "1px solid #2a2a2a",
                  color: "#9ca3af",
                  opacity: !apiKey.trim() ? 0.5 : 1,
                }}
              >
                {testing ? "Testing…" : "Test key"}
              </button>
              {testResult === "ok" && (
                <span
                  className="flex items-center gap-1 text-xs"
                  style={{ color: "#10b981" }}
                >
                  <Check size={12} /> Valid
                </span>
              )}
              {testResult === "fail" && (
                <span className="text-xs" style={{ color: "#ef4444" }}>
                  Invalid key
                </span>
              )}
            </div>
          </section>

          {/* Default model */}
          <section>
            <label className="block text-xs font-medium mb-1.5" style={{ color: "#9ca3af" }}>
              Default Model
            </label>
            <div className="space-y-1">
              {GEMINI_MODELS.map((m) => {
                const selected = settings.defaultModel === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => updateSettings({ defaultModel: m.id })}
                    className="flex items-center justify-between w-full rounded-md px-3 py-2.5 text-xs transition-colors"
                    style={{
                      background: selected ? "#1c1404" : "#0d0d0d",
                      border: `1px solid ${selected ? "#3d2e0a" : "#1e1e1e"}`,
                      color: selected ? "#f59e0b" : "#9ca3af",
                    }}
                  >
                    <div className="text-left">
                      <div className="font-medium">{m.name}</div>
                      <div style={{ color: "#4b5563", marginTop: 1 }}>{m.description}</div>
                    </div>
                    {selected && <Check size={13} style={{ color: "#f59e0b" }} />}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Streaming toggle */}
          <section>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-medium" style={{ color: "#9ca3af" }}>
                  Streaming responses
                </div>
                <div className="text-xs mt-0.5" style={{ color: "#4b5563" }}>
                  Show tokens as they arrive
                </div>
              </div>
              <Toggle
                checked={settings.streaming}
                onChange={(v) => updateSettings({ streaming: v })}
              />
            </div>
          </section>

          {/* Stats */}
          <section
            className="rounded-md px-3 py-2.5 text-xs"
            style={{ background: "#0d0d0d", border: "1px solid #1e1e1e" }}
          >
            <div className="flex justify-between" style={{ color: "#6b7280" }}>
              <span>Total conversations</span>
              <span style={{ color: "#9ca3af" }}>{conversations.length}</span>
            </div>
            <div
              className="flex justify-between mt-1"
              style={{ color: "#6b7280" }}
            >
              <span>Total messages</span>
              <span style={{ color: "#9ca3af" }}>
                {conversations.reduce((s, c) => s + c.messages.length, 0)}
              </span>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div
          className="flex justify-end gap-2 px-5 py-3"
          style={{ borderTop: "1px solid #1e1e1e" }}
        >
          <button
            onClick={onClose}
            className="rounded-md px-3 py-1.5 text-xs transition-colors"
            style={{
              background: "transparent",
              border: "1px solid #1e1e1e",
              color: "#6b7280",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#e5e7eb")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "#6b7280")}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
            style={{ background: "#f59e0b", color: "#0d0d0d" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "#fbbf24")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "#f59e0b")
            }
          >
            Save changes
          </button>
        </div>
      </div>
    </Overlay>
  );
}

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="relative rounded-full transition-colors flex-shrink-0"
      style={{
        width: 36,
        height: 20,
        background: checked ? "#f59e0b" : "#1e1e1e",
        border: "1px solid",
        borderColor: checked ? "#f59e0b" : "#2a2a2a",
      }}
    >
      <span
        className="absolute top-0.5 rounded-full transition-transform"
        style={{
          width: 14,
          height: 14,
          background: "#fff",
          left: 2,
          transform: checked ? "translateX(16px)" : "translateX(0)",
        }}
      />
    </button>
  );
}

export function Overlay({
  onClose,
  children,
}: {
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
    >
      <div
        className="absolute inset-0"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-md">{children}</div>
    </div>
  );
}
