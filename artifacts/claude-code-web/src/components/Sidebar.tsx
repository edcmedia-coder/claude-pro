import React, { useMemo, useState } from "react";
import {
  MessageSquarePlus,
  Search,
  Trash2,
  Zap,
  Bot,
  Cpu,
  ChevronDown,
  ChevronRight,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { getGroupLabel, truncate } from "@/lib/utils";
import type { GroupLabel } from "@/types";

interface SidebarProps {
  onOpenSkills: () => void;
  onOpenAgents: () => void;
  onOpenSettings: () => void;
}

const GROUP_ORDER: GroupLabel[] = ["Today", "Yesterday", "Last 7 days", "Older"];

export default function Sidebar({
  onOpenSkills,
  onOpenAgents,
  onOpenSettings,
}: SidebarProps) {
  const {
    conversations,
    currentConversationId,
    createConversation,
    selectConversation,
    deleteConversation,
    agents,
  } = useApp();

  const [search, setSearch] = useState("");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return conversations.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.messages.some((m) => m.content.toLowerCase().includes(q)),
    );
  }, [conversations, search]);

  const grouped = useMemo(() => {
    const map = new Map<GroupLabel, typeof conversations>();
    for (const c of filtered) {
      const label = getGroupLabel(c.updatedAt);
      if (!map.has(label)) map.set(label, []);
      map.get(label)!.push(c);
    }
    return map;
  }, [filtered]);

  const toggleGroup = (label: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  };

  return (
    <aside
      className="flex flex-col h-full"
      style={{
        width: 260,
        minWidth: 260,
        background: "#111111",
        borderRight: "1px solid #1e1e1e",
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-2 px-4 py-4"
        style={{ borderBottom: "1px solid #1e1e1e" }}
      >
        <div
          className="flex items-center justify-center rounded"
          style={{
            width: 28,
            height: 28,
            background: "#f59e0b",
            flexShrink: 0,
          }}
        >
          <Zap size={15} color="#0d0d0d" strokeWidth={2.5} />
        </div>
        <span
          className="font-semibold text-sm tracking-tight"
          style={{ color: "#e5e7eb" }}
        >
          Claude Code
        </span>
      </div>

      {/* New Chat button */}
      <div className="px-3 pt-3 pb-2">
        <button
          onClick={() => createConversation()}
          className="flex items-center gap-2 w-full rounded-md px-3 py-2 text-sm font-medium transition-colors"
          style={{
            background: "#f59e0b",
            color: "#0d0d0d",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.background = "#fbbf24")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = "#f59e0b")
          }
        >
          <MessageSquarePlus size={15} strokeWidth={2} />
          New conversation
        </button>
      </div>

      {/* Search */}
      <div className="px-3 pb-2">
        <div
          className="flex items-center gap-2 rounded-md px-3 py-2"
          style={{ background: "#1a1a1a", border: "1px solid #2a2a2a" }}
        >
          <Search size={13} style={{ color: "#6b7280" }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations…"
            className="flex-1 bg-transparent text-xs outline-none"
            style={{ color: "#e5e7eb" }}
          />
          {search && (
            <button onClick={() => setSearch("")}>
              <X size={13} style={{ color: "#6b7280" }} />
            </button>
          )}
        </div>
      </div>

      {/* Conversation list */}
      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {conversations.length === 0 ? (
          <div
            className="text-center text-xs py-8"
            style={{ color: "#4b5563" }}
          >
            No conversations yet.
            <br />
            Start a new one above.
          </div>
        ) : filtered.length === 0 ? (
          <div
            className="text-center text-xs py-8"
            style={{ color: "#4b5563" }}
          >
            No results for "{search}"
          </div>
        ) : (
          GROUP_ORDER.filter((g) => grouped.has(g)).map((group) => {
            const items = grouped.get(group)!;
            const isCollapsed = collapsedGroups.has(group);
            return (
              <div key={group} className="mb-1">
                <button
                  className="flex items-center gap-1 w-full px-2 py-1 text-xs font-medium rounded transition-colors"
                  style={{ color: "#6b7280" }}
                  onClick={() => toggleGroup(group)}
                >
                  {isCollapsed ? (
                    <ChevronRight size={11} />
                  ) : (
                    <ChevronDown size={11} />
                  )}
                  {group}
                </button>
                {!isCollapsed &&
                  items.map((conv) => {
                    const agent = agents.find((a) => a.id === conv.agentId);
                    const isActive = conv.id === currentConversationId;
                    const isHovered = hoveredId === conv.id;
                    return (
                      <div
                        key={conv.id}
                        className="group relative flex items-center rounded-md cursor-pointer transition-colors"
                        style={{
                          background: isActive
                            ? "#1e1e1e"
                            : isHovered
                              ? "#191919"
                              : "transparent",
                          marginBottom: 1,
                        }}
                        onMouseEnter={() => setHoveredId(conv.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        onClick={() => selectConversation(conv.id)}
                      >
                        <div className="flex items-center gap-2 flex-1 min-w-0 px-2 py-2">
                          {agent ? (
                            <span className="text-base leading-none flex-shrink-0">
                              {agent.icon}
                            </span>
                          ) : (
                            <Cpu
                              size={13}
                              style={{ color: "#4b5563", flexShrink: 0 }}
                            />
                          )}
                          <span
                            className="text-xs truncate"
                            style={{
                              color: isActive ? "#e5e7eb" : "#9ca3af",
                            }}
                          >
                            {truncate(conv.title, 36)}
                          </span>
                        </div>
                        {(isActive || isHovered) && (
                          <button
                            className="pr-2 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteConversation(conv.id);
                            }}
                          >
                            <Trash2
                              size={12}
                              style={{ color: "#6b7280" }}
                            />
                          </button>
                        )}
                      </div>
                    );
                  })}
              </div>
            );
          })
        )}
      </div>

      {/* Bottom nav */}
      <div
        className="px-3 py-3 space-y-1"
        style={{ borderTop: "1px solid #1e1e1e" }}
      >
        <NavButton
          icon={<Zap size={14} />}
          label="Skills"
          onClick={onOpenSkills}
        />
        <NavButton
          icon={<Bot size={14} />}
          label="Agents"
          onClick={onOpenAgents}
        />
        <NavButton
          icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93A10 10 0 0 0 4.93 19.07M4.93 4.93a10 10 0 0 0 14.14 14.14"/></svg>}
          label="Settings"
          onClick={onOpenSettings}
        />
      </div>
    </aside>
  );
}

function NavButton({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 w-full rounded-md px-3 py-2 text-xs transition-colors"
      style={{
        color: hovered ? "#e5e7eb" : "#6b7280",
        background: hovered ? "#1a1a1a" : "transparent",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {icon}
      {label}
    </button>
  );
}
