"use client";

import { useState, useCallback, useMemo, useRef, useEffect, memo } from "react";
import Link from "next/link";
import {
  Zap,
  Search,
  X,
  Plus,
  LogOut,
  Settings,
  MessageSquarePlus,
  Users,
  ChevronRight,
  Bell,
} from "lucide-react";
import { User } from "@/src/context/AppContext";

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

interface Conversation {
  id: string;
  name: string;
  avatar: string;
  isOnline?: boolean;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount?: number;
  isTyping?: boolean;
}

interface ChatSidebarProps {
  conversations?: Conversation[];
  activeConversationId?: string;
  onSelectConversation?: (id: string) => void;
  sidebarOpen?: boolean;
  setSidebarOpen?: (open: boolean) => void;
  showAllUsers?: boolean;
  setShowAllUsers?: (show: boolean | ((prev: boolean) => boolean)) => void;
  users?: User[] | null;
  loggedInUser?: User | null;
  chats?: any[] | null;
  selectedUser?: string | null;
  setSelectedUser?: (userId: string | null) => void;
  handleLogout?: () => void;
  createChat?: (user: User) => void;
  onlineUsers?: string[];
}

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

const formatTime = (raw: string | Date | undefined): string => {
  if (!raw) return "";
  const d = new Date(raw);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000);
  if (diffDays === 0) return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return d.toLocaleDateString([], { weekday: "short" });
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
};

const getInitials = (name: string): string =>
  (name ?? "?")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?";

// Deterministic gradient per user based on name
const GRADIENTS = [
  "from-violet-500 to-indigo-600",
  "from-blue-500 to-cyan-500",
  "from-emerald-500 to-teal-600",
  "from-rose-500 to-pink-600",
  "from-amber-500 to-orange-600",
  "from-fuchsia-500 to-purple-600",
];
const getGradient = (name: string) =>
  GRADIENTS[
    name.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) % GRADIENTS.length
  ];

// ─────────────────────────────────────────────────────────────
// Avatar
// ─────────────────────────────────────────────────────────────

const Avatar = memo(
  ({
    src,
    name,
    isOnline,
    size = "md",
  }: {
    src?: string;
    name: string;
    isOnline?: boolean;
    size?: "xs" | "sm" | "md" | "lg";
  }) => {
    const sizes = {
      xs: "h-7 w-7 text-[9px]",
      sm: "h-9 w-9 text-[10px]",
      md: "h-10 w-10 text-xs",
      lg: "h-12 w-12 text-sm",
    };
    const grad = getGradient(name);

    return (
      <div className={`relative shrink-0 rounded-full ${sizes[size]} bg-gradient-to-br ${grad}`}>
        {src ? (
          <img
            src={src}
            alt={name}
            className="h-full w-full rounded-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-bold text-white uppercase tracking-tight">
            {getInitials(name)}
          </div>
        )}
        {isOnline !== undefined && (
          <span
            className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0b0f1a] ${
              isOnline ? "bg-emerald-400" : "bg-slate-600"
            }`}
          >
            {isOnline && (
              <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-60" />
            )}
          </span>
        )}
      </div>
    );
  }
);
Avatar.displayName = "Avatar";

// ─────────────────────────────────────────────────────────────
// Conversation Item
// ─────────────────────────────────────────────────────────────

const ConversationItem = memo(
  ({
    conv,
    isActive,
    onSelect,
  }: {
    conv: Conversation;
    isActive: boolean;
    onSelect: () => void;
  }) => (
    <button
      onClick={onSelect}
      className={`group relative flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 transition-all duration-150 active:scale-[0.98] ${
        isActive
          ? "bg-blue-500/10 ring-1 ring-inset ring-blue-500/20"
          : "hover:bg-white/[0.04]"
      }`}
    >
      {/* Active pill */}
      <div
        className={`absolute left-0 top-3 bottom-3 w-0.5 rounded-r-full bg-blue-500 transition-all duration-200 ${
          isActive ? "opacity-100" : "opacity-0"
        }`}
      />

      <Avatar src={conv.avatar} name={conv.name} isOnline={conv.isOnline} />

      <div className="flex flex-1 flex-col min-w-0 gap-0.5">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`truncate text-[13px] font-semibold leading-none ${
              isActive ? "text-white" : "text-slate-200/90"
            }`}
          >
            {conv.name}
          </span>
          <span className="shrink-0 text-[10px] text-slate-500 tabular-nums">
            {formatTime(conv.lastMessageTime)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[12px] text-slate-500 leading-none">
            {conv.isTyping ? (
              <span className="text-blue-400 font-medium">typing…</span>
            ) : (
              conv.lastMessage || "No messages yet"
            )}
          </p>
          {!!conv.unreadCount && (
            <span className="shrink-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-500 px-1 text-[10px] font-bold text-white">
              {conv.unreadCount > 99 ? "99+" : conv.unreadCount}
            </span>
          )}
        </div>
      </div>
    </button>
  )
);
ConversationItem.displayName = "ConversationItem";

// ─────────────────────────────────────────────────────────────
// User Item (New Chat list)
// ─────────────────────────────────────────────────────────────

const UserItem = memo(
  ({
    user,
    isOnline,
    onCreate,
  }: {
    user: User;
    isOnline: boolean;
    onCreate: () => void;
  }) => (
    <button
      onClick={onCreate}
      className="group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 transition-all duration-150 hover:bg-white/[0.04] active:scale-[0.98]"
    >
      <Avatar name={user.name ?? ""} isOnline={isOnline} />
      <div className="flex flex-col items-start min-w-0 flex-1">
        <span className="text-[13px] font-semibold text-slate-200/90 truncate w-full text-left">
          {user.name}
        </span>
        <span
          className={`text-[11px] ${
            isOnline ? "text-emerald-400" : "text-slate-500"
          }`}
        >
          {isOnline ? "● Online" : "○ Offline"}
        </span>
      </div>
      <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="flex items-center gap-1 rounded-lg bg-blue-500/15 px-2 py-1 text-[11px] font-semibold text-blue-400">
          <Plus className="h-3 w-3" />
          Chat
        </div>
      </div>
    </button>
  )
);
UserItem.displayName = "UserItem";

// ─────────────────────────────────────────────────────────────
// Section Label
// ─────────────────────────────────────────────────────────────

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center gap-2 px-3 mb-1.5">
    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-600">
      {children}
    </span>
    <div className="flex-1 h-px bg-white/[0.04]" />
  </div>
);

// ─────────────────────────────────────────────────────────────
// Empty State
// ─────────────────────────────────────────────────────────────

const EmptyState = ({ label }: { label: string }) => (
  <div className="flex flex-col items-center justify-center py-12 gap-2">
    <div className="w-10 h-10 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
      <Search className="h-4 w-4 text-white/20" />
    </div>
    <p className="text-xs text-slate-600">{label}</p>
  </div>
);

// ─────────────────────────────────────────────────────────────
// Main Sidebar
// ─────────────────────────────────────────────────────────────

const ChatSidebar = ({
  conversations = [],
  activeConversationId,
  onSelectConversation,
  sidebarOpen = true,
  setSidebarOpen,
  showAllUsers = false,
  setShowAllUsers,
  users,
  loggedInUser,
  chats,
  selectedUser,
  setSelectedUser,
  handleLogout,
  createChat,
  onlineUsers = [],
}: ChatSidebarProps) => {
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  // Merge real chats into Conversation shape
  const mergedConversations = useMemo<Conversation[]>(() => {
    if (conversations.length > 0) return conversations;
    if (!chats?.length) return [];
    return chats.map((c) => ({
      id: c.chat._id,
      name: c.user?.name ?? "Unknown",
      avatar: c.user?.avatar ?? "",
      isOnline: onlineUsers.includes(c.user?._id ?? ""),
      lastMessage: c.chat.latestMessage?.text ?? "",
      lastMessageTime: c.chat.updatedAt,
      unreadCount: c.chat.unseenCount ?? 0,
    }));
  }, [conversations, chats, onlineUsers]);

  const filtered = useMemo(
    () =>
      mergedConversations.filter((c) =>
        c.name.toLowerCase().includes(query.toLowerCase())
      ),
    [mergedConversations, query]
  );

  const filteredUsers = useMemo(() => {
    if (!users || !showAllUsers) return [];
    return users.filter(
      (u) =>
        u._id !== loggedInUser?._id &&
        u.name?.toLowerCase().includes(query.toLowerCase())
    );
  }, [users, loggedInUser, query, showAllUsers]);

  const onlineCount = useMemo(
    () => mergedConversations.filter((c) => c.isOnline).length,
    [mergedConversations]
  );

  const handleSelect = useCallback(
    (id: string) => {
      onSelectConversation?.(id);
      setSelectedUser?.(id);
      setSidebarOpen?.(false);
    },
    [onSelectConversation, setSelectedUser, setSidebarOpen]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape") setSidebarOpen?.(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [setSidebarOpen]);

  return (
    <>
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/70 backdrop-blur-sm sm:hidden"
          onClick={() => setSidebarOpen?.(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-full w-[280px] flex-col bg-[#0b0f1a] border-r border-white/[0.06] transition-transform duration-300 ease-out sm:static sm:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* ── Header ── */}
        <div className="shrink-0 px-4 pt-4 pb-3 space-y-3">
          {/* Brand + actions */}
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 group">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-xl shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform"
                style={{
                  background: "linear-gradient(135deg, #3b82f6, #6366f1)",
                }}
              >
                <Zap className="h-4 w-4 text-white fill-white" />
              </div>
              <span className="text-[15px] font-bold tracking-tight text-white">
                Blink<span className="text-blue-400">Chat</span>
              </span>
            </Link>

            <div className="flex items-center gap-1">
              <button className="relative flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-white/[0.06] hover:text-white transition-colors">
                <Bell className="h-4 w-4" />
                <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-blue-500" />
              </button>
              <button
                onClick={() => {
                  setShowAllUsers?.((p) => !p);
                  setQuery("");
                }}
                className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${
                  showAllUsers
                    ? "bg-red-500/10 text-red-400 hover:bg-red-500/20"
                    : "bg-blue-500/10 text-blue-400 hover:bg-blue-500/20"
                }`}
              >
                {showAllUsers ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
              </button>
              <button
                onClick={() => setSidebarOpen?.(false)}
                className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-white/[0.06] sm:hidden"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Online pill */}
          {!showAllUsers && onlineCount > 0 && (
            <div className="flex items-center gap-1.5 px-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] text-emerald-400 font-medium">
                {onlineCount} online
              </span>
            </div>
          )}

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500 pointer-events-none" />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={showAllUsers ? "Find people…" : "Search…"}
              className="w-full rounded-xl border border-white/[0.06] bg-white/[0.04] py-2 pl-9 pr-10 text-[13px] text-white placeholder:text-slate-600 focus:border-blue-500/40 focus:bg-white/[0.06] focus:ring-1 focus:ring-blue-500/30 outline-none transition-all"
            />
            {query ? (
              <button
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:flex items-center rounded border border-white/10 px-1.5 py-0.5 text-[9px] text-slate-600">
                ⌘K
              </kbd>
            )}
          </div>
        </div>

        {/* ── List ── */}
        <div className="flex-1 min-h-0 overflow-y-auto px-2 py-1 scrollbar-thin scrollbar-thumb-white/[0.07] scrollbar-track-transparent hover:scrollbar-thumb-white/[0.12]">
          {showAllUsers ? (
            <>
              <SectionLabel>
                <Users className="inline h-3 w-3 mr-1" />
                People
              </SectionLabel>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((u) => (
                  <UserItem
                    key={u._id}
                    user={u}
                    isOnline={onlineUsers.includes(u._id)}
                    onCreate={() => {
                      createChat?.(u);
                      handleSelect(u._id);
                      setShowAllUsers?.(false);
                    }}
                  />
                ))
              ) : (
                <EmptyState label="No people found" />
              )}
            </>
          ) : (
            <>
              <SectionLabel>
                <MessageSquarePlus className="inline h-3 w-3 mr-1" />
                Messages
              </SectionLabel>
              {filtered.length > 0 ? (
                filtered.map((conv) => (
                  <ConversationItem
                    key={conv.id}
                    conv={conv}
                    isActive={conv.id === (activeConversationId ?? selectedUser)}
                    onSelect={() => handleSelect(conv.id)}
                  />
                ))
              ) : (
                <EmptyState
                  label={
                    query ? "No conversations found" : "No conversations yet"
                  }
                />
              )}
            </>
          )}
        </div>

        {/* ── Footer ── */}
        <div className="shrink-0 border-t border-white/[0.06] p-3 space-y-1">
          {loggedInUser && (
            <div className="flex items-center gap-3 rounded-2xl px-3 py-2.5 hover:bg-white/[0.04] transition-colors cursor-pointer group">
              <Avatar name={loggedInUser.name ?? ""} size="sm" />
              <div className="flex flex-col min-w-0 flex-1">
                <span className="truncate text-[13px] font-semibold text-white/90">
                  {loggedInUser.name}
                </span>
                <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                  <span className="h-1 w-1 rounded-full bg-emerald-400 inline-block" />
                  Active now
                </span>
              </div>
              <Settings className="h-3.5 w-3.5 text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          )}

          <div className="flex gap-1 pt-1">
            <Link
              href="/settings"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-medium text-slate-500 transition-colors hover:bg-white/[0.04] hover:text-slate-300"
            >
              <Settings className="h-3.5 w-3.5" />
              Settings
            </Link>
            <button
              onClick={handleLogout}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-medium text-slate-500 transition-colors hover:bg-red-500/10 hover:text-red-400"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default memo(ChatSidebar);