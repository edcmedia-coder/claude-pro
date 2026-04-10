import React, { useEffect, useRef } from "react";
import { useApp } from "@/context/AppContext";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";
import WelcomeScreen from "./WelcomeScreen";

export default function ChatArea() {
  const { currentConversation, isStreaming } = useApp();
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new content arrives
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentConversation?.messages, isStreaming]);

  if (!currentConversation) {
    return (
      <div className="flex-1 flex flex-col" style={{ background: "#0d0d0d" }}>
        <WelcomeScreen />
        <ChatInput />
      </div>
    );
  }

  const messages = currentConversation.messages;
  const lastMsg = messages[messages.length - 1];
  const lastIsStreaming =
    isStreaming && lastMsg?.role === "assistant";

  return (
    <div
      className="flex-1 flex flex-col min-h-0"
      style={{ background: "#0d0d0d" }}
    >
      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <div
            className="flex items-center justify-center h-full text-sm"
            style={{ color: "#374151" }}
          >
            Send a message to start…
          </div>
        ) : (
          <>
            {messages.map((msg, i) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                isStreaming={
                  lastIsStreaming && i === messages.length - 1
                }
              />
            ))}
            <div ref={bottomRef} />
          </>
        )}
      </div>

      {/* Input */}
      <ChatInput />
    </div>
  );
}
