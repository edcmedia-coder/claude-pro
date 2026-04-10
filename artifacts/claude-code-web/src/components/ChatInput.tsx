import React, { useEffect, useRef, useState } from "react";
import { ArrowUp, Paperclip } from "lucide-react";
import { useApp } from "@/context/AppContext";

export default function ChatInput() {
  const { sendMessage, isStreaming } = useApp();
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 160) + "px";
  }, [value]);

  const canSend = value.trim().length > 0 && !isStreaming;

  const handleSend = () => {
    if (!canSend) return;
    sendMessage(value);
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div
      className="px-4 pb-4 pt-3"
      style={{ borderTop: "1px solid #141414", background: "#0d0d0d" }}
    >
      <div
        className="flex items-end gap-2 rounded-lg px-3 py-2.5"
        style={{
          background: "#111111",
          border: "1px solid #1e1e1e",
          transition: "border-color 0.15s",
        }}
        onFocusCapture={(e) => {
          e.currentTarget.style.borderColor = "#2a2a2a";
        }}
        onBlurCapture={(e) => {
          e.currentTarget.style.borderColor = "#1e1e1e";
        }}
      >
        {/* Attachment placeholder */}
        <button
          className="flex-shrink-0 rounded p-1 transition-colors"
          style={{ color: "#374151" }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "#6b7280")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "#374151")}
          title="Attach file (coming soon)"
          disabled
        >
          <Paperclip size={15} />
        </button>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            isStreaming
              ? "Claude Code is thinking…"
              : "Ask anything… (Enter to send, Shift+Enter for newline)"
          }
          rows={1}
          disabled={isStreaming}
          className="flex-1 bg-transparent text-sm resize-none outline-none leading-relaxed"
          style={{
            color: "#e5e7eb",
            minHeight: 22,
            maxHeight: 160,
            overflowY: "auto",
          }}
        />

        {/* Send button */}
        <button
          onClick={handleSend}
          disabled={!canSend}
          className="flex-shrink-0 flex items-center justify-center rounded-md transition-all"
          style={{
            width: 30,
            height: 30,
            background: canSend ? "#f59e0b" : "#1e1e1e",
            color: canSend ? "#0d0d0d" : "#374151",
            cursor: canSend ? "pointer" : "not-allowed",
          }}
          onMouseEnter={(e) => {
            if (canSend) e.currentTarget.style.background = "#fbbf24";
          }}
          onMouseLeave={(e) => {
            if (canSend) e.currentTarget.style.background = "#f59e0b";
          }}
        >
          <ArrowUp size={15} strokeWidth={2.5} />
        </button>
      </div>

      <p className="text-center text-xs mt-2" style={{ color: "#374151" }}>
        Powered by Gemini · Not affiliated with Anthropic
      </p>
    </div>
  );
}
