"use client";

import {
  Check,
  CheckCheck,
  Download,
  FileText,
  X,
  ZoomIn,
  MessageSquare,
  Zap,
} from "lucide-react";
import { User } from "@/src/context/AppContext";
import moment from "moment";
import { useEffect, useRef, useMemo, useState, memo } from "react";

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

interface Message {
  _id: string;
  sender: string;
  text?: string;
  messageType?: "text" | "image" | "file";
  image?: { url: string; name?: string };
  file?: { url: string; name: string; size?: string };
  createdAt: string | Date;
  seen?: boolean;
}

interface ChatMessagesProps {
  selectedUser: string | null;
  messages: Message[] | null;
  loggedInUser: User | null;
  isTyping?: boolean;
}

interface MessageGroup {
  senderId: string;
  messages: Message[];
  isMine: boolean;
}

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

const formatTime = (date: string | Date) => moment(date).format("hh:mm A");

const groupMessages = (messages: Message[], myId: string): MessageGroup[] => {
  const groups: MessageGroup[] = [];
  messages.forEach((msg) => {
    const last = groups[groups.length - 1];
    if (last && last.senderId === msg.sender) {
      last.messages.push(msg);
    } else {
      groups.push({
        senderId: msg.sender,
        messages: [msg],
        isMine: msg.sender === myId,
      });
    }
  });
  return groups;
};

// ─────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────

const DayDivider = memo(({ date }: { date: string | Date }) => (
  <div className="flex items-center gap-3 my-6">
    <div className="flex-1 h-px bg-white/6" />
    <span className="text-[10px] font-semibold uppercase tracking-widest text-white/25 whitespace-nowrap px-3 py-1 rounded-full border border-white/[0.07] bg-white/3">
      {moment(date).calendar(null, {
        sameDay: "[Today]",
        lastDay: "[Yesterday]",
        lastWeek: "dddd",
        sameElse: "MMMM D, YYYY",
      })}
    </span>
    <div className="flex-1 h-px bg-white/6" />
  </div>
));
DayDivider.displayName = "DayDivider";

const TypingIndicator = memo(() => (
  <div className="flex items-end gap-2 mb-2">
    <div className="flex gap-1 px-4 py-3 rounded-2xl rounded-bl-sm bg-[#1a1f2e] border border-white/[0.07]">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-blue-400/70 animate-bounce"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  </div>
));
TypingIndicator.displayName = "TypingIndicator";

const MessageStatus = memo(({ seen }: { seen?: boolean }) => (
  <span className="inline-flex items-center ml-1 shrink-0">
    {seen ? (
      <CheckCheck className="w-3 h-3 text-blue-300" />
    ) : (
      <Check className="w-3 h-3 text-white/30" />
    )}
  </span>
));
MessageStatus.displayName = "MessageStatus";

const FileMessage = memo(({ file, isMine }: { file: any; isMine: boolean }) => (
  <a
    href={file.url}
    download={file.name}
    onClick={(e) => e.stopPropagation()}
    className={`flex items-center gap-3 p-3 rounded-xl transition-all border ${
      isMine
        ? "bg-black/20 border-white/10 hover:bg-black/30"
        : "bg-white/5 border-white/[0.07] hover:bg-white/10"
    }`}
  >
    <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400 shrink-0">
      <FileText size={18} />
    </div>
    <div className="flex flex-col min-w-0 flex-1">
      <span className="text-sm font-medium truncate">{file.name}</span>
      {file.size && <span className="text-[10px] opacity-50 mt-0.5">{file.size}</span>}
    </div>
    <Download size={15} className="opacity-40 shrink-0" />
  </a>
));
FileMessage.displayName = "FileMessage";

const MessageBubble = memo(
  ({
    msg,
    isMine,
    isFirst,
    isLast,
    onExpand,
  }: {
    msg: Message;
    isMine: boolean;
    isFirst: boolean;
    isLast: boolean;
    onExpand: (src: string) => void;
  }) => {
    const isImageOnly = msg.messageType === "image" && !msg.text;

    // Rounded corners: flat on the side that connects to other bubbles in the group
    const borderRadius = isMine
      ? `${isFirst ? "18px" : "6px"} 18px 18px ${isLast ? "18px" : "6px"}`
      : `18px ${isFirst ? "18px" : "6px"} ${isLast ? "18px" : "6px"} 18px`;

    return (
      <div className={`flex ${isMine ? "justify-end" : "justify-start"} mb-0.5`}>
        <div
          className={`relative max-w-[72%] sm:max-w-[60%] transition-all duration-150 ${
            isImageOnly ? "" : "px-4 py-2.5"
          } ${
            isMine
              ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20"
              : "bg-[#1a1f2e] text-slate-100 border border-white/6"
          }`}
          style={{ borderRadius }}
        >
          {/* Image */}
          {msg.messageType === "image" && msg.image?.url && (
            <div
              className="relative overflow-hidden cursor-zoom-in group/img"
              style={{ borderRadius: isImageOnly ? borderRadius : "10px 10px 6px 6px" }}
              onClick={() => onExpand(msg.image!.url)}
            >
              <img
                src={msg.image.url}
                alt="Shared image"
                className="block max-w-full h-auto object-cover max-h-72 w-full"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                <div className="p-2 rounded-full bg-black/50 backdrop-blur-sm">
                  <ZoomIn size={18} className="text-white" />
                </div>
              </div>
              {/* Timestamp overlaid on image-only messages */}
              {isImageOnly && (
                <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-black/60 backdrop-blur-sm rounded-full px-2 py-0.5">
                  <span className="text-[10px] text-white/80">{formatTime(msg.createdAt)}</span>
                  {isMine && <MessageStatus seen={msg.seen} />}
                </div>
              )}
            </div>
          )}

          {/* File */}
          {msg.messageType === "file" && msg.file && (
            <FileMessage file={msg.file} isMine={isMine} />
          )}

          {/* Text */}
          {msg.text && (
            <p className="text-[14px] leading-relaxed whitespace-pre-wrap wrap-break-word">
              {msg.text}
            </p>
          )}

          {/* Timestamp row — only if not image-only */}
          {!isImageOnly && (
            <div
              className={`flex items-center gap-0.5 mt-1 ${
                isMine ? "justify-end" : "justify-start"
              }`}
            >
              <span className={`text-[10px] ${isMine ? "text-blue-200/60" : "text-white/30"}`}>
                {formatTime(msg.createdAt)}
              </span>
              {isMine && <MessageStatus seen={msg.seen} />}
            </div>
          )}
        </div>
      </div>
    );
  }
);
MessageBubble.displayName = "MessageBubble";

// ─────────────────────────────────────────────────────────────
// Empty States
// ─────────────────────────────────────────────────────────────

const NoConversationState = () => (
  <div className="flex flex-col items-center justify-center h-full gap-4 select-none">
    <div className="w-16 h-16 rounded-2xl bg-white/3 border border-white/[0.07] flex items-center justify-center">
      <MessageSquare size={28} className="text-white/20" />
    </div>
    <div className="text-center">
      <h3 className="text-sm font-semibold text-white/40 mb-1">No conversation selected</h3>
      <p className="text-xs text-white/20">Pick a contact from the sidebar to start chatting</p>
    </div>
  </div>
);

const EmptyConversationState = () => (
  <div className="flex flex-col items-center justify-center h-full gap-3 select-none">
    <div className="w-14 h-14 rounded-full border border-dashed border-white/10 flex items-center justify-center">
      <Zap size={22} className="text-white/20" />
    </div>
    <p className="text-xs text-white/25">End-to-end encrypted · Say hello 👋</p>
  </div>
);

// ─────────────────────────────────────────────────────────────
// Lightbox
// ─────────────────────────────────────────────────────────────

const Lightbox = memo(({ src, onClose }: { src: string; onClose: () => void }) => (
  <div
    className="fixed inset-0 z-999 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-200"
    onClick={onClose}
  >
    <button
      className="absolute top-5 right-5 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
      onClick={onClose}
    >
      <X size={20} />
    </button>
    <img
      src={src}
      className="max-w-full max-h-full rounded-xl shadow-2xl object-contain"
      alt="Full preview"
      onClick={(e) => e.stopPropagation()}
    />
  </div>
));
Lightbox.displayName = "Lightbox";

// ─────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────

const ChatMessages = ({
  selectedUser,
  messages,
  loggedInUser,
  isTyping,
}: ChatMessagesProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const myId = loggedInUser?._id ?? "";

  // Deduplicate messages
  const uniqueMessages = useMemo(() => {
    if (!messages) return [];
    const ids = new Set<string>();
    return messages.filter((m) => !ids.has(m._id) && ids.add(m._id) as unknown as boolean);
  }, [messages]);

  const grouped = useMemo(
    () => groupMessages(uniqueMessages, myId),
    [uniqueMessages, myId]
  );

  // Auto-scroll to bottom on new messages or typing
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    // Only auto-scroll if user is near the bottom (within 150px)
    const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 150;
    if (isNearBottom || isTyping) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [uniqueMessages, isTyping]);

  // ── Layout: THIS is the fix for messages being cut off ──
  // The container must be `flex flex-col` with `min-h-0` so it can
  // shrink inside its flex parent. The scroll div takes `flex-1 overflow-y-auto`.
  return (
    // ✅ KEY FIX: overflow-hidden + flex flex-col + min-h-0
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden bg-[#0d1117]">
      {!selectedUser ? (
        <NoConversationState />
      ) : (
        // ✅ KEY FIX: flex-1 + overflow-y-auto — this is the actual scroll container
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-4 py-5 space-y-1
            scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent
            hover:scrollbar-thumb-white/20"
        >
          {grouped.length === 0 ? (
            <EmptyConversationState />
          ) : (
            grouped.map((group, gIdx) => {
              const showDivider =
                gIdx === 0 ||
                !moment(group.messages[0].createdAt).isSame(
                  grouped[gIdx - 1].messages[0].createdAt,
                  "day"
                );

              return (
                <div key={`group-${gIdx}`}>
                  {showDivider && <DayDivider date={group.messages[0].createdAt} />}
                  <div className="flex flex-col gap-0.5 mb-3">
                    {group.messages.map((msg, mIdx) => (
                      <MessageBubble
                        key={msg._id}
                        msg={msg}
                        isMine={group.isMine}
                        isFirst={mIdx === 0}
                        isLast={mIdx === group.messages.length - 1}
                        onExpand={setLightboxSrc}
                      />
                    ))}
                  </div>
                </div>
              );
            })
          )}

          {isTyping && (
            <div className={`flex justify-start`}>
              <TypingIndicator />
            </div>
          )}

          {/* Scroll anchor */}
          <div className="h-1" />
        </div>
      )}

      {lightboxSrc && (
        <Lightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />
      )}
    </div>
  );
};

export default memo(ChatMessages);