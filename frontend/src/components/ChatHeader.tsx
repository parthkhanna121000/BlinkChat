"use client";

import { useState, useRef, useEffect, memo } from "react";
import {
  Video,
  Phone,
  Search,
  MoreVertical,
  Shield,
  UserX,
  Flag,
  VolumeX,
  Trash2,
  Image,
  Menu,
  ChevronLeft,
  PhoneOff,
  VideoOff,
  Mic,
  MicOff,
  Camera,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

interface ChatUser {
  _id?: string;
  name: string;
  avatar?: string;
  isOnline?: boolean;
  lastSeen?: string;
}

interface ChatHeaderProps {
  user: ChatUser | null;
  setSidebarOpen: (open: boolean) => void;
  isTyping?: boolean;
  onlineUsers?: string[];
}

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

const getInitials = (name: string) =>
  (name ?? "")
    .split(" ")
    .map((w) => w[0] ?? "")
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?";

const GRADIENTS: [string, string][] = [
  ["#6EE7F7", "#818CF8"],
  ["#818CF8", "#F472B6"],
  ["#34D399", "#6EE7F7"],
  ["#FBBF24", "#F472B6"],
  ["#F472B6", "#818CF8"],
  ["#6EE7F7", "#34D399"],
];
const getGradient = (name: string): [string, string] =>
  GRADIENTS[
    (name ?? "").split("").reduce((a, c) => a + c.charCodeAt(0), 0) %
      GRADIENTS.length
  ];

// ─────────────────────────────────────────────────────────────
// Avatar
// ─────────────────────────────────────────────────────────────

const Avatar = memo(({ user, isOnline }: { user: ChatUser; isOnline: boolean }) => {
  const [g0, g1] = getGradient(user.name);
  return (
    <div className="relative shrink-0">
      {user.avatar ? (
        <img
          src={user.avatar}
          alt={user.name}
          className="w-9 h-9 rounded-full object-cover ring-2 ring-white/10"
        />
      ) : (
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-bold text-[#0a0a0f] select-none"
          style={{ background: `linear-gradient(135deg, ${g0}, ${g1})` }}
        >
          {getInitials(user.name)}
        </div>
      )}
      <span
        className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#0d1117] ${
          isOnline ? "bg-emerald-400" : "bg-slate-600"
        }`}
      >
        {isOnline && (
          <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-50" />
        )}
      </span>
    </div>
  );
});
Avatar.displayName = "Avatar";

// ─────────────────────────────────────────────────────────────
// Typing dots
// ─────────────────────────────────────────────────────────────

const TypingDots = memo(() => (
  <span className="inline-flex items-center gap-[3px]">
    {[0, 1, 2].map((i) => (
      <span
        key={i}
        className="block w-[5px] h-[5px] rounded-full bg-blue-400 animate-bounce"
        style={{ animationDelay: `${i * 0.15}s`, animationDuration: "0.7s" }}
      />
    ))}
  </span>
));
TypingDots.displayName = "TypingDots";

// ─────────────────────────────────────────────────────────────
// Icon Button
// ─────────────────────────────────────────────────────────────

const IconBtn = memo(
  ({
    icon,
    label,
    onClick,
    active,
    danger,
    className = "",
  }: {
    icon: React.ReactNode;
    label: string;
    onClick?: () => void;
    active?: boolean;
    danger?: boolean;
    className?: string;
  }) => (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`relative flex items-center justify-center w-8 h-8 rounded-xl border transition-all duration-150 active:scale-95 outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 ${
        danger
          ? "border-transparent text-slate-500 hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20"
          : active
          ? "border-blue-500/30 bg-blue-500/10 text-blue-400"
          : "border-transparent text-slate-500 hover:text-white hover:bg-white/[0.06] hover:border-white/[0.08]"
      } ${className}`}
    >
      {icon}
    </button>
  )
);
IconBtn.displayName = "IconBtn";

// ─────────────────────────────────────────────────────────────
// Dropdown — FIXED: key on Fragment replaced with wrapping div
// ─────────────────────────────────────────────────────────────

const MENU_ITEMS = [
  { icon: <Search className="w-3.5 h-3.5" />, label: "Search in chat", danger: false },
  { icon: <Image className="w-3.5 h-3.5" />, label: "View media", danger: false },
  { icon: <VolumeX className="w-3.5 h-3.5" />, label: "Mute notifications", danger: false },
  { icon: <Flag className="w-3.5 h-3.5" />, label: "Report", danger: true },
  { icon: <UserX className="w-3.5 h-3.5" />, label: "Block user", danger: true },
  { icon: <Trash2 className="w-3.5 h-3.5" />, label: "Delete chat", danger: true },
];

// Index where the divider is inserted (before index 3)
const DIVIDER_BEFORE = 3;

const DropdownMenu = memo(({ onClose }: { onClose: () => void }) => (
  <div
    className="absolute right-0 top-[calc(100%+8px)] z-50 w-52 rounded-2xl border border-white/[0.08] bg-[#13161f] shadow-2xl shadow-black/60 overflow-hidden py-1.5"
    style={{ animation: "dropdownIn 0.16s cubic-bezier(0.22,1,0.36,1) both" }}
    role="menu"
  >
    <style>{`
      @keyframes dropdownIn {
        from { opacity:0; transform:scale(0.95) translateY(-6px); }
        to   { opacity:1; transform:scale(1)    translateY(0);    }
      }
    `}</style>

    {MENU_ITEMS.map(({ icon, label, danger }, i) => (
      // ✅ FIX: key on the outer div, not on a Fragment
      <div key={label}>
        {i === DIVIDER_BEFORE && (
          <div className="my-1.5 h-px bg-white/[0.06] mx-3" />
        )}
        <button
          onClick={onClose}
          role="menuitem"
          className={`flex w-full items-center gap-3 px-4 py-2.5 text-[13px] font-medium transition-colors ${
            danger
              ? "text-red-400 hover:bg-red-500/[0.08] hover:text-red-300"
              : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
          }`}
        >
          <span className={danger ? "text-red-400" : "text-slate-500"}>
            {icon}
          </span>
          {label}
        </button>
      </div>
    ))}
  </div>
));
DropdownMenu.displayName = "DropdownMenu";

// ─────────────────────────────────────────────────────────────
// Call Modal (Voice & Video)
// ─────────────────────────────────────────────────────────────

const CallModal = memo(
  ({
    type,
    user,
    onEnd,
  }: {
    type: "voice" | "video";
    user: ChatUser;
    onEnd: () => void;
  }) => {
    const [muted, setMuted] = useState(false);
    const [cameraOff, setCameraOff] = useState(false);
    const [seconds, setSeconds] = useState(0);
    const [g0, g1] = getGradient(user.name);

    // Timer
    useEffect(() => {
      const t = setInterval(() => setSeconds((s) => s + 1), 1000);
      return () => clearInterval(t);
    }, []);

    const fmt = (s: number) =>
      `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

    return (
      <div
        className="fixed inset-0 z-[999] flex items-center justify-center p-4"
        style={{ background: "rgba(6,8,15,0.92)", backdropFilter: "blur(24px)" }}
      >
        <div
          className="relative w-full max-w-sm rounded-3xl border border-white/[0.08] overflow-hidden shadow-2xl"
          style={{ background: "linear-gradient(160deg, #0f1220 0%, #0b0e19 100%)" }}
        >
          {/* Top glow */}
          <div
            className="absolute top-0 inset-x-0 h-32 opacity-30 pointer-events-none"
            style={{
              background: `radial-gradient(ellipse at 50% 0%, ${g0}50 0%, transparent 70%)`,
            }}
          />

          <div className="relative flex flex-col items-center px-8 pt-12 pb-8 gap-6">
            {/* Avatar */}
            <div className="relative">
              <div
                className="w-24 h-24 rounded-full flex items-center justify-center text-3xl font-bold text-[#0a0a0f] select-none ring-4 ring-white/10"
                style={{ background: `linear-gradient(135deg, ${g0}, ${g1})` }}
              >
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  getInitials(user.name)
                )}
              </div>
              {/* Ping rings */}
              <span className="absolute inset-0 rounded-full ring-2 ring-white/10 animate-ping opacity-20" />
            </div>

            {/* Name + status */}
            <div className="text-center">
              <h2 className="text-xl font-bold text-white tracking-tight">
                {user.name}
              </h2>
              <p className="text-[13px] text-slate-400 mt-1 flex items-center justify-center gap-1.5">
                {type === "video" ? (
                  <Video className="w-3.5 h-3.5 text-indigo-400" />
                ) : (
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                )}
                {type === "video" ? "Video call" : "Voice call"} ·{" "}
                <span className="font-mono tabular-nums text-white/70">
                  {fmt(seconds)}
                </span>
              </p>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-4 mt-2">
              {/* Mute */}
              <button
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? "Unmute" : "Mute"}
                className={`flex flex-col items-center gap-1.5 group`}
              >
                <div
                  className={`w-13 h-13 w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 ${
                    muted
                      ? "bg-red-500/20 text-red-400 ring-1 ring-red-500/30"
                      : "bg-white/[0.07] text-white hover:bg-white/[0.12]"
                  }`}
                >
                  {muted ? (
                    <MicOff className="w-5 h-5" />
                  ) : (
                    <Mic className="w-5 h-5" />
                  )}
                </div>
                <span className="text-[10px] text-slate-500">
                  {muted ? "Unmute" : "Mute"}
                </span>
              </button>

              {/* End call — centre, bigger */}
              <button
                onClick={onEnd}
                aria-label="End call"
                className="flex flex-col items-center gap-1.5"
              >
                <div className="w-16 h-16 rounded-full flex items-center justify-center bg-red-500 hover:bg-red-400 transition-colors shadow-lg shadow-red-500/30 active:scale-95">
                  <PhoneOff className="w-6 h-6 text-white" />
                </div>
                <span className="text-[10px] text-slate-500">End</span>
              </button>

              {/* Camera (video only) / speaker (voice) */}
              {type === "video" ? (
                <button
                  onClick={() => setCameraOff((c) => !c)}
                  aria-label={cameraOff ? "Turn camera on" : "Turn camera off"}
                  className="flex flex-col items-center gap-1.5"
                >
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 ${
                      cameraOff
                        ? "bg-red-500/20 text-red-400 ring-1 ring-red-500/30"
                        : "bg-white/[0.07] text-white hover:bg-white/[0.12]"
                    }`}
                  >
                    {cameraOff ? (
                      <VideoOff className="w-5 h-5" />
                    ) : (
                      <Camera className="w-5 h-5" />
                    )}
                  </div>
                  <span className="text-[10px] text-slate-500">
                    {cameraOff ? "Camera off" : "Camera"}
                  </span>
                </button>
              ) : (
                <button
                  onClick={() => {}}
                  aria-label="Speaker"
                  className="flex flex-col items-center gap-1.5"
                >
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-white/[0.07] text-white hover:bg-white/[0.12] transition-colors">
                    <Phone className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] text-slate-500">Speaker</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
);
CallModal.displayName = "CallModal";

// ─────────────────────────────────────────────────────────────
// Empty state header
// ─────────────────────────────────────────────────────────────

const EmptyHeader = ({ setSidebarOpen }: { setSidebarOpen: (v: boolean) => void }) => (
  <header className="h-[62px] shrink-0 flex items-center justify-between px-4 border-b border-white/6 bg-[#0d1117]">
    <div className="flex items-center gap-3">
      <button
        onClick={() => setSidebarOpen(true)}
        className="flex md:hidden items-center justify-center w-8 h-8 rounded-xl text-slate-500 hover:bg-white/6 hover:text-white transition-colors"
      >
        <Menu className="w-4 h-4" />
      </button>
      <div className="w-9 h-9 rounded-full bg-white/5 animate-pulse" />
      <div className="flex flex-col gap-1.5">
        <div className="h-3 w-28 rounded-full bg-white/5 animate-pulse" />
        <div className="h-2.5 w-16 rounded-full bg-white/04 animate-pulse" />
      </div>
    </div>
  </header>
);

// ─────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────

const ChatHeader = ({
  user,
  setSidebarOpen,
  isTyping = false,
  onlineUsers = [],
}: ChatHeaderProps) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeCall, setActiveCall] = useState<"voice" | "video" | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const isOnline = user
    ? onlineUsers.includes(user._id ?? "") || user.isOnline === true
    : false;

  const statusLabel = isTyping
    ? null
    : isOnline
    ? "Online"
    : user?.lastSeen
    ? `Last seen ${user.lastSeen}`
    : "Offline";

  // Close dropdown on outside click
  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpen]);

  if (!user) return <EmptyHeader setSidebarOpen={setSidebarOpen} />;

  return (
    <>
      {/* ── Active call modal ── */}
      {activeCall && user && (
        <CallModal
          type={activeCall}
          user={user}
          onEnd={() => setActiveCall(null)}
        />
      )}

      <header
        aria-label="Chat header"
        className="relative h-[62px] shrink-0 flex items-center justify-between px-3 sm:px-4 border-b border-white/6 bg-[#0d1117]/95 backdrop-blur-xl z-20"
        style={{
          boxShadow:
            "0 1px 0 rgba(255,255,255,0.04), 0 4px 20px rgba(0,0,0,0.3)",
        }}
      >
        {/* ── LEFT: Back + Avatar + Info ── */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
            className="flex md:hidden items-center justify-center w-8 h-8 rounded-xl text-slate-500 hover:bg-white/6 hover:text-white transition-colors shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <Avatar user={user} isOnline={isOnline} />

          <div className="flex flex-col min-w-0">
            <h1 className="text-[14px] font-semibold text-white leading-tight tracking-[-0.01em] truncate">
              {user.name}
            </h1>
            <div className="flex items-center gap-1.5 h-4.5">
              {isTyping ? (
                <>
                  <TypingDots />
                  <span className="text-[11px] text-blue-400 font-medium leading-none">
                    typing…
                  </span>
                </>
              ) : (
                <span
                  className={`text-[11px] font-medium leading-none ${
                    isOnline ? "text-emerald-400" : "text-slate-500"
                  }`}
                >
                  {statusLabel}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ── CENTER: E2E badge ── */}
        <div
          className="hidden sm:flex absolute left-1/2 -translate-x-1/2 items-center gap-1.5 px-3 py-1 rounded-full select-none"
          style={{
            border: "1px solid rgba(110,231,247,0.15)",
            background: "rgba(110,231,247,0.06)",
          }}
        >
          <Shield className="w-3 h-3 text-[#6EE7F7]" />
          <span className="text-[10px] font-semibold uppercase tracking-widest text-[#6EE7F7]/80">
            End-to-end encrypted
          </span>
        </div>

        {/* ── RIGHT: Actions ── */}
        <div className="flex items-center gap-1 shrink-0">
          <IconBtn
            icon={<Phone className="w-4 h-4" />}
            label="Voice call"
            active={activeCall === "voice"}
            onClick={() => setActiveCall("voice")}
          />
          <IconBtn
            icon={<Video className="w-4 h-4" />}
            label="Video call"
            active={activeCall === "video"}
            onClick={() => setActiveCall("video")}
          />

          <div className="hidden sm:block w-px h-5 mx-0.5 bg-white/[0.07] rounded-full" />

          <div className="relative" ref={menuRef}>
            <IconBtn
              icon={<MoreVertical className="w-4 h-4" />}
              label="More options"
              active={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            />
            {menuOpen && <DropdownMenu onClose={() => setMenuOpen(false)} />}
          </div>
        </div>
      </header>
    </>
  );
};

export default memo(ChatHeader);