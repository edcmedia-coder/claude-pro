import React from "react";
import { Zap } from "lucide-react";
import { useApp } from "@/context/AppContext";

const SUGGESTIONS = [
  { label: "Explain this code", prompt: "Explain how this code works and suggest improvements:\n\n```\n// paste your code here\n```" },
  { label: "Debug an error", prompt: "I'm getting this error. Help me debug it:\n\n```\n// paste your error here\n```" },
  { label: "Write a function", prompt: "Write a function that does the following:\n\n" },
  { label: "Review my PR", prompt: "Review this diff and provide feedback on code quality, bugs, and improvements:\n\n```diff\n// paste diff here\n```" },
  { label: "Design a system", prompt: "Help me design a system architecture for:" },
  { label: "Write tests", prompt: "Write comprehensive unit tests for this code:\n\n```\n// paste your code here\n```" },
];

export default function WelcomeScreen() {
  const { sendMessage, createConversation } = useApp();

  const handleSuggestion = (prompt: string) => {
    createConversation();
    // small delay to let the conversation be set up
    setTimeout(() => sendMessage(prompt), 50);
  };

  return (
    <div
      className="flex-1 flex flex-col items-center justify-center p-8"
      style={{ background: "#0d0d0d" }}
    >
      {/* Logo */}
      <div className="mb-6 flex flex-col items-center gap-3">
        <div
          className="flex items-center justify-center rounded-xl"
          style={{
            width: 56,
            height: 56,
            background: "#1c1404",
            border: "1px solid #3d2e0a",
          }}
        >
          <Zap size={28} style={{ color: "#f59e0b" }} />
        </div>
        <div className="text-center">
          <h1
            className="text-2xl font-bold tracking-tight"
            style={{ color: "#e5e7eb" }}
          >
            Claude Code
          </h1>
          <p className="text-sm mt-1" style={{ color: "#4b5563" }}>
            AI coding assistant · Powered by Gemini
          </p>
        </div>
      </div>

      {/* Suggestions */}
      <div className="w-full max-w-lg">
        <p className="text-xs mb-3 text-center" style={{ color: "#374151" }}>
          Try one of these prompts to get started
        </p>
        <div className="grid grid-cols-2 gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s.label}
              onClick={() => handleSuggestion(s.prompt)}
              className="text-left rounded-lg px-3.5 py-3 text-sm transition-colors"
              style={{
                background: "#111111",
                border: "1px solid #1e1e1e",
                color: "#9ca3af",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#141414";
                e.currentTarget.style.borderColor = "#2a2a2a";
                e.currentTarget.style.color = "#e5e7eb";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "#111111";
                e.currentTarget.style.borderColor = "#1e1e1e";
                e.currentTarget.style.color = "#9ca3af";
              }}
            >
              <span
                className="block text-xs font-semibold mb-0.5"
                style={{ color: "#f59e0b" }}
              >
                {s.label}
              </span>
              <span className="text-xs leading-snug line-clamp-2">
                {s.prompt.split("\n")[0]}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
