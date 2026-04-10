import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CodeBlockProps {
  code: string;
  language: string;
}

export default function CodeBlock({ code, language }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="my-3 rounded-md overflow-hidden text-sm"
      style={{ background: "#0f0f0f", border: "1px solid #1e1e1e" }}
    >
      {/* Toolbar */}
      <div
        className="flex items-center justify-between px-3 py-1.5"
        style={{ background: "#141414", borderBottom: "1px solid #1e1e1e" }}
      >
        <span
          className="text-xs font-mono font-medium"
          style={{ color: "#6b7280" }}
        >
          {language || "text"}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded px-2 py-1 text-xs transition-colors"
          style={{ color: copied ? "#10b981" : "#6b7280" }}
          onMouseEnter={(e) => {
            if (!copied) e.currentTarget.style.color = "#9ca3af";
          }}
          onMouseLeave={(e) => {
            if (!copied) e.currentTarget.style.color = "#6b7280";
          }}
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>

      {/* Code */}
      <pre
        className="overflow-x-auto p-4 text-xs leading-relaxed"
        style={{
          margin: 0,
          fontFamily: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
          color: "#e5e7eb",
        }}
      >
        <code>{code.trim()}</code>
      </pre>
    </div>
  );
}
