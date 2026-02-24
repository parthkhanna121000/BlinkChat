"use client";
import ChatSidebar from "@/src/components/ChatSidebar";
import Loading from "@/src/components/Loading";
import { chat_service, useAppData, User } from "@/src/context/AppContext";
import { useRouter } from "next/navigation";
import React, { useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import axios from "axios";
import ChatHeader from "@/src/components/ChatHeader";
import ChatMessages from "@/src/components/ChatMessages";
import MessageInput from "@/src/components/MessageInput";
import { SocketData } from "@/src/context/SocketContext";

export interface Message {
  _id: string;
  chatId: string;
  sender: string;
  text?: string;
  image?: {
    url: string;
    publicId: string;
  };
  messageType: "text" | "image";
  seen: boolean;
  seenAt?: string;
  createdAt: string;
}

const ChatApp = () => {
  const {
    loading,
    isAuth,
    logoutUser,
    chats,
    user: loggedInUser,
    users,
    fetchChats,
    setChats,
  } = useAppData();

  const { onlineUsers, socket } = SocketData();

  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [siderbarOpen, setSiderbarOpen] = useState(false);
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [showAllUser, setShowAllUser] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingTimeOut, setTypingTimeOut] = useState<NodeJS.Timeout | null>(null);
  const [isSending, setIsSending] = useState(false);

  const router = useRouter();

  // ✅ Auth guard — unauthenticated users sent to /login
  // replace() ensures back button goes to landing page, not back into /chat
  useEffect(() => {
    if (!isAuth && !loading) {
      router.replace("/login");
    }
  }, [isAuth, router, loading]);

  const handleLogout = () => logoutUser();

  const fetchChat = useCallback(async () => {
    if (!selectedUser) return;

    const token = Cookies.get("token");

    if (!token) {
      toast.error("Authentication required. Please log in again.");
      router.replace("/login");
      return;
    }

    try {
      const { data } = await axios.get(
        `${chat_service}/api/v1/message/${selectedUser}`,
        { headers: { Authorization: `Bearer ${token}` }, timeout: 10000 }
      );

      setMessages(data.messages);
      setUser(data.user);
      await fetchChats();
    } catch (error: any) {
      console.error("Fetch chat error:", error);

      if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        toast.error("Cannot connect to chat server. Please ensure the backend is running.");
      } else if (error.response?.status === 401) {
        toast.error("Session expired. Please log in again.");
        router.replace("/login");
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to load messages");
      }
    }
  }, [selectedUser, router, fetchChats]);

  const moveChatToTop = useCallback(
    (chatId: string, newMessage: any, updatedUnseenCount = true) => {
      setChats((prev) => {
        if (!prev) return null;

        const updatedChats = [...prev];
        const chatIndex = updatedChats.findIndex((chat) => chat.chat._id === chatId);

        if (chatIndex !== -1) {
          const [moveChat] = updatedChats.splice(chatIndex, 1);
          const updatedChat = {
            ...moveChat,
            chat: {
              ...moveChat.chat,
              latestMessage: { text: newMessage.text, sender: newMessage.sender },
              updatedAt: new Date().toString(),
              unseenCount:
                updatedUnseenCount && newMessage.sender !== loggedInUser?._id
                  ? (moveChat.chat.unseenCount || 0) + 1
                  : moveChat.chat.unseenCount || 0,
            },
          };
          updatedChats.unshift(updatedChat);
        }

        return updatedChats;
      });
    },
    [setChats, loggedInUser?._id]
  );

  const resetUnseenCount = useCallback((chatId: string) => {
    setChats((prev) => {
      if (!prev) return null;
      return prev.map((chat) => {
        if (chat.chat._id === chatId) {
          return { ...chat, chat: { ...chat.chat, unseenCount: 0 } };
        }
        return chat;
      });
    });
  }, [setChats]);

  const createChat = useCallback(
    async (u: User) => {
      const token = Cookies.get("token");

      if (!token) {
        toast.error("Authentication required. Please log in again.");
        router.replace("/login");
        return;
      }

      try {
        const { data } = await axios.post(
          `${chat_service}/api/v1/chat/new`,
          { userId: loggedInUser?._id, otherUserId: u._id },
          { headers: { Authorization: `Bearer ${token}` }, timeout: 10000 }
        );

        setSelectedUser(data.chatId);
        setShowAllUser(false);
        await fetchChats();
      } catch (error: any) {
        console.error("Create chat error:", error);

        if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
          toast.error("Cannot connect to chat server.");
        } else if (error.response?.status === 401) {
          toast.error("Session expired. Please log in again.");
          router.replace("/login");
        } else if (error.response?.data?.message) {
          toast.error(error.response.data.message);
        } else {
          toast.error("Failed to start chat");
        }
      }
    },
    [router, loggedInUser?._id, fetchChats]
  );

  const validateImage = (file: File): boolean => {
    const maxSize = 5 * 1024 * 1024;
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.error("📷 Invalid file type. Please upload an image (JPG, PNG, GIF, or WebP).");
      return false;
    }

    if (file.size > maxSize) {
      toast.error("📦 Image too large! Please select an image smaller than 5MB.");
      return false;
    }

    return true;
  };

  const handleMessageSend = useCallback(
    async (e: any, imageFile?: File | null) => {
      e.preventDefault();

      if (!message.trim() && !imageFile) return;
      if (!selectedUser) { toast.error("Please select a user to send a message"); return; }
      if (isSending) return;
      if (imageFile && !validateImage(imageFile)) return;

      if (typingTimeOut) {
        clearTimeout(typingTimeOut);
        setTypingTimeOut(null);
      }

      socket?.emit("stopTyping", { chatId: selectedUser, userId: loggedInUser?._id });

      const token = Cookies.get("token");

      if (!token) {
        toast.error("Authentication required. Please log in again.");
        router.replace("/login");
        return;
      }

      let loadingToast: string | undefined;
      if (imageFile) loadingToast = toast.loading("📤 Uploading image...");

      setIsSending(true);

      try {
        if (!chat_service) throw new Error("Chat service URL is not configured");

        const formData = new FormData();
        formData.append("chatId", selectedUser);
        if (message.trim()) formData.append("text", message);
        if (imageFile) formData.append("image", imageFile);

        const response = await axios.post(`${chat_service}/api/v1/message`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
          timeout: 30000,
        });

        if (loadingToast) toast.dismiss(loadingToast);

        const data = response.data;

        setMessages((prev) => {
          const currentMessages = prev || [];
          const messageExists = currentMessages.some((msg) => msg._id === data.message._id);
          if (!messageExists) return [...currentMessages, data.message];
          return currentMessages;
        });

        setMessage("");
        moveChatToTop(
          selectedUser,
          { text: imageFile ? "📷 image" : message, sender: data.sender },
          false
        );
        if (imageFile) toast.success("✅ Image sent!");
      } catch (error: any) {
        if (loadingToast) toast.dismiss(loadingToast);
        console.error("Message send error:", error);

        if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
          toast.error("⏱️ Upload timed out. Try a smaller image.");
        } else if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
          toast.error("❌ Cannot connect to server. Please check if the backend is running.");
        } else if (error.response?.status === 401) {
          toast.error("🔒 Session expired. Please log in again.");
          router.replace("/login");
        } else if (error.response?.status === 403) {
          toast.error("⛔ You don't have permission to send this message.");
        } else if (error.response?.status === 413) {
          toast.error("📦 File too large. Please select a smaller image (max 5MB).");
        } else if (error.response?.status === 500) {
          toast.error("🔧 Server error. Please try again later.");
        } else if (error.response?.data?.message) {
          toast.error(error.response.data.message);
        } else {
          toast.error("Failed to send message. Please try again.");
        }
      } finally {
        setIsSending(false);
      }
    },
    [message, selectedUser, isSending, typingTimeOut, socket, loggedInUser?._id, router, moveChatToTop]
  );

  const handleTyping = (value: string) => {
    setMessage(value);

    if (!selectedUser || !socket) return;

    if (value.trim()) {
      socket.emit("typing", { chatId: selectedUser, userId: loggedInUser?._id });
    }

    if (typingTimeOut) clearTimeout(typingTimeOut);

    const timeout = setTimeout(() => {
      socket.emit("stopTyping", { chatId: selectedUser, userId: loggedInUser?._id });
    }, 2000);

    setTypingTimeOut(timeout);
  };

  const handleNewMessage = useCallback(
    (message: Message) => {
      if (selectedUser === message.chatId) {
        setMessages((prev) => {
          const currentMessages = prev || [];
          const messageExists = currentMessages.some((msg) => msg._id === message._id);
          if (!messageExists) return [...currentMessages, message];
          return currentMessages;
        });
        moveChatToTop(message.chatId, message, false);
      } else {
        moveChatToTop(message.chatId, message, true);
      }
    },
    [selectedUser, moveChatToTop]
  );

  const handleMessagesSeen = useCallback(
    (data: any) => {
      if (selectedUser === data.chatId) {
        setMessages((prev) => {
          if (!prev) return null;
          return prev.map((msg) => {
            if (msg.sender === loggedInUser?._id && data.messageIds?.includes(msg._id)) {
              return { ...msg, seen: true, seenAt: new Date().toString() };
            } else if (msg.sender === loggedInUser?._id && !data.messageIds) {
              return { ...msg, seen: true, seenAt: new Date().toString() };
            }
            return msg;
          });
        });
      }
    },
    [selectedUser, loggedInUser?._id]
  );

  const handleUserTyping = useCallback(
    (data: any) => {
      if (data.chatId === selectedUser && data.userId !== loggedInUser?._id) {
        setIsTyping(true);
      }
    },
    [selectedUser, loggedInUser?._id]
  );

  const handleUserStoppedTyping = useCallback(
    (data: any) => {
      if (data.chatId === selectedUser && data.userId !== loggedInUser?._id) {
        setIsTyping(false);
      }
    },
    [selectedUser, loggedInUser?._id]
  );

  useEffect(() => {
    if (!socket) return;

    socket.off("newMessage");
    socket.off("messagesSeen");
    socket.off("userTyping");
    socket.off("userStoppedTyping");

    socket.on("newMessage", handleNewMessage);
    socket.on("messagesSeen", handleMessagesSeen);
    socket.on("userTyping", handleUserTyping);
    socket.on("userStoppedTyping", handleUserStoppedTyping);

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.off("messagesSeen", handleMessagesSeen);
      socket.off("userTyping", handleUserTyping);
      socket.off("userStoppedTyping", handleUserStoppedTyping);
    };
  }, [socket, handleNewMessage, handleMessagesSeen, handleUserTyping, handleUserStoppedTyping]);

  useEffect(() => {
    if (!selectedUser || !socket) return;

    fetchChat();
    setIsTyping(false);
    resetUnseenCount(selectedUser);
    socket.emit("joinChat", selectedUser);

    return () => {
      socket.emit("leaveChat", selectedUser);
      setMessages(null);
      setUser(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedUser, socket]);

  useEffect(() => {
    return () => {
      if (typingTimeOut) clearTimeout(typingTimeOut);
    };
  }, [typingTimeOut]);

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen flex bg-gray-900 text-white relative overflow-hidden">
      <ChatSidebar
        sidebarOpen={siderbarOpen}
        setSidebarOpen={setSiderbarOpen}
        showAllUsers={showAllUser}
        setShowAllUsers={setShowAllUser}
        users={users}
        loggedInUser={loggedInUser}
        chats={chats}
        selectedUser={selectedUser}
        setSelectedUser={setSelectedUser}
        handleLogout={handleLogout}
        createChat={createChat}
        onlineUsers={onlineUsers}
      />
      <div className="flex-1 flex flex-col justify-between p-4 backdrop-blur-xl bg-white/5 border-1 border-white/10">
        <ChatHeader
          user={user}
          setSidebarOpen={setSiderbarOpen}
          isTyping={isTyping}
          onlineUsers={onlineUsers}
        />
        <ChatMessages
          selectedUser={selectedUser}
          messages={messages}
          loggedInUser={loggedInUser}
        />
        <MessageInput
          selectedUser={selectedUser}
          message={message}
          setMessage={handleTyping}
          handleMessageSend={handleMessageSend}
          isSending={isSending}
        />
      </div>
    </div>
  );
};

export default ChatApp;