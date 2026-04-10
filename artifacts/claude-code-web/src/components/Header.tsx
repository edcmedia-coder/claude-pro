import React, { useState } from "react";
import { ChevronDown, Settings, Square } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { GEMINI_MODELS } from "@/lib/gemini";

interface HeaderProps {
  onOpenSettings: () => void;
}

export default function Header({ onOpenSettings }: HeaderProps) {
  const { currentConversation, conversations, isStreaming, stopStreaming } =
    useApp();
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const { updateSettings, settings } = useApp();

  const currentModelName =
    GEMINI_MODELS.find((m) => m.id === (currentConversation?.model ?? settings.defaultModel))
      ?.name ?? "Select model";

  return (
    <header
      className="flex items-center justify-between px-4"
      style={{
        height: 48,
        borderBottom: "1px solid #1e1e1e",
        background: "#0d0d0d",
        flexShrink: 0,
      }}
    >
      {/* Left: breadcrumb */}
      <div className="flex items-center gap-2 min-w-0">
        {currentConversation ? (
          <span
            className="text-sm truncate max-w-xs"
            style={{ color: "#9ca3af" }}
          >
            {currentConversation.title}
          </span>
        ) : (
          <span className="text-sm" style={{ color: "#4b5563" }}>
            {conversations.length} conversation
            {conversations.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Right: controls */}
      <div className="flex items-center gap-2">
        {/* Stop streaming button */}
        {isStreaming && (
          <button
            onClick={stopStreaming}
            className="flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs transition-colors"
            style={{
              background: "#1e1e1e",
              color: "#f59e0b",
              border: "1px solid #2a2a2a",
            }}
          >
            <Square size={11} fill="currentColor" />
            Stop
          </button>
        )}

        {/* Model selector */}
        <div className="relative">
          <button
            onClick={() => setModelMenuOpen((o) => !o)}
            className="flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs transition-colors"
            style={{
              background: "#111111",
              color: "#9ca3af",
              border: "1px solid #1e1e1e",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#2a2a2a";
              e.currentTarget.style.color = "#e5e7eb";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#1e1e1e";
              e.currentTarget.style.color = "#9ca3af";
            }}
          >
            {currentModelName}
            <ChevronDown size={11} />
          </button>

          {modelMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setModelMenuOpen(false)}
              />
              <div
                className="absolute right-0 top-full mt-1 rounded-md z-20 overflow-hidden"
                style={{
                  background: "#1a1a1a",
                  border: "1px solid #2a2a2a",
                  minWidth: 200,
                  boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
                }}
              >
                {GEMINI_MODELS.map((model) => (
                  <button
                    key={model.id}
                    className="flex flex-col w-full text-left px-3 py-2.5 text-xs transition-colors"
                    style={{
                      color:
                        model.id === settings.defaultModel
                          ? "#f59e0b"
                          : "#9ca3af",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "#222222";
                      if (model.id !== settings.defaultModel)
                        e.currentTarget.style.color = "#e5e7eb";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "transparent";
                      if (model.id !== settings.defaultModel)
                        e.currentTarget.style.color = "#9ca3af";
                    }}
                    onClick={() => {
                      updateSettings({ defaultModel: model.id });
                      setModelMenuOpen(false);
                    }}
                  >
                    <span className="font-medium">{model.name}</span>
                    <span style={{ color: "#4b5563", marginTop: 1 }}>
                      {model.description}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Settings */}
        <button
          onClick={onOpenSettings}
          className="rounded p-1.5 transition-colors"
          style={{ color: "#4b5563" }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = "#9ca3af";
            e.currentTarget.style.background = "#1a1a1a";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = "#4b5563";
            e.currentTarget.style.background = "transparent";
          }}
        >
          <Settings size={15} />
        </button>
      </div>
    </header>
  );
}
