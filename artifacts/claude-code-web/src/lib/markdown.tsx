import React from "react";
import CodeBlock from "@/components/CodeBlock";

/** Parse markdown text into React elements, with proper code block extraction. */
export function renderMarkdown(text: string): React.ReactNode {
  // Split on fenced code blocks first so we don't process their contents
  const segments = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className="prose-content">
      {segments.map((segment, i) => {
        if (segment.startsWith("```")) {
          const match = segment.match(/^```(\w*)\n?([\s\S]*?)```$/);
          if (match) {
            return (
              <CodeBlock key={i} language={match[1] || "text"} code={match[2]} />
            );
          }
        }
        return <InlineMarkdown key={i} text={segment} />;
      })}
    </div>
  );
}

function InlineMarkdown({ text }: { text: string }): React.ReactElement {
  const lines = text.split("\n");
  const result: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Blank line
    if (line.trim() === "") {
      i++;
      continue;
    }

    // Heading
    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = headingMatch[2];
      const Tag = `h${level}` as "h1" | "h2" | "h3";
      const cls =
        level === 1
          ? "text-lg font-bold text-[#e5e7eb] mt-4 mb-2"
          : level === 2
            ? "text-base font-semibold text-[#e5e7eb] mt-3 mb-1"
            : "text-sm font-semibold text-[#e5e7eb] mt-2 mb-1";
      result.push(
        <Tag key={i} className={cls}>
          {parseInline(content)}
        </Tag>,
      );
      i++;
      continue;
    }

    // Unordered list
    if (line.match(/^[\-\*\+]\s+/)) {
      const items: React.ReactNode[] = [];
      while (i < lines.length && lines[i].match(/^[\-\*\+]\s+/)) {
        items.push(
          <li key={i} className="ml-4 my-0.5">
            {parseInline(lines[i].replace(/^[\-\*\+]\s+/, ""))}
          </li>,
        );
        i++;
      }
      result.push(
        <ul key={`ul-${i}`} className="list-disc list-inside my-2 space-y-0.5">
          {items}
        </ul>,
      );
      continue;
    }

    // Ordered list
    if (line.match(/^\d+\.\s+/)) {
      const items: React.ReactNode[] = [];
      while (i < lines.length && lines[i].match(/^\d+\.\s+/)) {
        items.push(
          <li key={i} className="ml-4 my-0.5">
            {parseInline(lines[i].replace(/^\d+\.\s+/, ""))}
          </li>,
        );
        i++;
      }
      result.push(
        <ol key={`ol-${i}`} className="list-decimal list-inside my-2 space-y-0.5">
          {items}
        </ol>,
      );
      continue;
    }

    // Horizontal rule
    if (line.match(/^---+$/)) {
      result.push(<hr key={i} className="border-[#2a2a2a] my-3" />);
      i++;
      continue;
    }

    // Regular paragraph
    result.push(
      <p key={i} className="my-1 leading-relaxed">
        {parseInline(line)}
      </p>,
    );
    i++;
  }

  return <>{result}</>;
}

function parseInline(text: string): React.ReactNode[] {
  // Pattern order matters: code > bold+italic > bold > italic > strikethrough
  const pattern =
    /(`[^`]+`|\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*|~~[^~]+~~)/g;
  const parts = text.split(pattern);

  return parts.map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded text-[0.85em] font-mono bg-[#1a1a1a] text-[#f59e0b] border border-[#2a2a2a]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("***") && part.endsWith("***")) {
      return (
        <strong key={i}>
          <em>{part.slice(3, -3)}</em>
        </strong>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i} className="font-semibold text-[#e5e7eb]">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    if (part.startsWith("~~") && part.endsWith("~~")) {
      return <del key={i}>{part.slice(2, -2)}</del>;
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}
