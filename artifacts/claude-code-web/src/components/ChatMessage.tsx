import React from "react";
import { User, Zap } from "lucide-react";
import type { Message } from "@/types";
import { formatTime } from "@/lib/utils";
import { renderMarkdown } from "@/lib/markdown";
import TypingIndicator from "./TypingIndicator";

interface ChatMessageProps {
  message: Message;
  isStreaming?: boolean;
}

export default function ChatMessage({
  message,
  isStreaming,
}: ChatMessageProps) {
  const isUser = message.role === "user";
  const isEmpty = message.content === "" && !isUser;

  return (
    <div
      className="group flex gap-3 px-4 py-3 transition-colors"
      style={{
        background: isUser ? "transparent" : "#0f0f0f",
        borderBottom: "1px solid #141414",
      }}
    >
      {/* Avatar */}
      <div className="flex-shrink-0 mt-0.5">
        {isUser ? (
          <div
            className="flex items-center justify-center rounded-full"
            style={{
              width: 26,
              height: 26,
              background: "#1e1e2e",
              border: "1px solid #2a2a3e",
            }}
          >
            <User size={13} style={{ color: "#818cf8" }} />
          </div>
        ) : (
          <div
            className="flex items-center justify-center rounded-full"
            style={{
              width: 26,
              height: 26,
              background: "#1c1404",
              border: "1px solid #3d2e0a",
            }}
          >
            <Zap size={13} style={{ color: "#f59e0b" }} />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 pt-0.5">
        <div className="flex items-baseline gap-2 mb-1">
          <span
            className="text-xs font-semibold"
            style={{ color: isUser ? "#818cf8" : "#f59e0b" }}
          >
            {isUser ? "You" : "Claude Code"}
          </span>
          <span className="text-xs" style={{ color: "#374151" }}>
            {formatTime(message.timestamp)}
          </span>
        </div>

        <div
          className="text-sm leading-relaxed"
          style={{ color: "#d1d5db" }}
        >
          {isEmpty && isStreaming ? (
            <TypingIndicator />
          ) : (
            renderMarkdown(message.content)
          )}
          {isStreaming && !isEmpty && (
            <span
              className="inline-block ml-0.5"
              style={{
                width: 2,
                height: "1em",
                background: "#f59e0b",
                verticalAlign: "text-bottom",
                animation: "blink 1s step-end infinite",
              }}
            />
          )}
        </div>
      </div>

      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        .prose-content { line-height: 1.6; }
        .prose-content p { margin: 0 0 0.5em 0; }
        .prose-content p:last-child { margin-bottom: 0; }
      `}</style>
    </div>
  );
}
