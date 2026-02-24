import axios from "axios";
import TryCatch from "../config/TryCatch.js";
import { AuthenticatedRequest } from "../middlewares/isAuth.js";
import { Chat } from "../models/Chat.js";
import { Messages } from "../models/Messages.js";
import { getReceiverSocketId, getIO } from "../config/socket.js"; // ✅ replaced io with getIO

export const createNewChat = TryCatch(
  async (req: AuthenticatedRequest, res) => {
    const userId = req.user?._id;
    const { otherUserId } = req.body;

    if (!otherUserId) {
      res.status(400).json({
        message: "Other userid is required",
      });
      return;
    }

    const existingChat = await Chat.findOne({
      users: { $all: [userId, otherUserId], $size: 2 },
    });

    if (existingChat) {
      res.json({
        message: "Chat already exists",
        chatId: existingChat._id,
      });
      return;
    }

    const newChat = await Chat.create({
      users: [userId, otherUserId],
    });

    res.status(201).json({
      message: "New Chat created",
      chatId: newChat._id,
    });
  }
);

export const getAllChats = TryCatch(async (req: AuthenticatedRequest, res) => {
  const userId = req.user?._id;
  if (!userId) {
    res.status(400).json({
      message: "UserId missing",
    });
    return;
  }

  const chats = await Chat.find({ users: userId }).sort({ updatedAt: -1 });

  const chatWithUserData = await Promise.all(
    chats.map(async (chat) => {
      const otherUserId = chat.users.find((id) => id !== userId);

      const unseenCount = await Messages.countDocuments({
        chatId: chat._id,
        sender: { $ne: userId },
        seen: false,
      });

      try {
        const { data } = await axios.get(
          `${process.env.USER_SERVICE}/api/v1/user/${otherUserId}`
        );

        return {
          user: data,
          chat: {
            ...chat.toObject(),
            latestMessage: chat.latestMessage || null,
            unseenCount,
          },
        };
      } catch (error) {
        console.log(error);
        return {
          user: { _id: otherUserId, name: "Unknown User" },
          chat: {
            ...chat.toObject(),
            latestMessage: chat.latestMessage || null,
            unseenCount,
          },
        };
      }
    })
  );

  res.json({
    chats: chatWithUserData,
  });
});

export const sendMessage = TryCatch(async (req: AuthenticatedRequest, res) => {
  const senderId = req.user?._id;
  const { chatId, text } = req.body;
  const imageFile = req.file;

  if (!senderId) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  if (!chatId) {
    res.status(400).json({ message: "ChatId Required" });
    return;
  }

  if (!text && !imageFile) {
    res.status(400).json({ message: "Either text or image is required" });
    return;
  }

  const chat = await Chat.findById(chatId);

  if (!chat) {
    res.status(404).json({ message: "Chat not found" });
    return;
  }

  const isUserInChat = chat.users.some(
    (userId) => userId.toString() === senderId.toString()
  );

  if (!isUserInChat) {
    res.status(403).json({ message: "You are not a participant of this chat" });
    return;
  }

  const otherUserId = chat.users.find(
    (userId) => userId.toString() !== senderId.toString()
  );

  if (!otherUserId) {
    res.status(400).json({ message: "No other user found in chat" });
    return;
  }

  // ── Socket check ─────────────────────────────────────────────────
  const io = getIO(); // ✅ safe getter instead of direct import
  let isReceiverInChatRoom = false;
  let receiverSocketId: string | undefined;
  let senderSocketId: string | undefined;

  try {
    receiverSocketId = getReceiverSocketId(otherUserId.toString());
    senderSocketId = getReceiverSocketId(senderId.toString());

    if (receiverSocketId) {
      const receiverSocket = io.sockets.sockets.get(receiverSocketId);
      if (receiverSocket && receiverSocket.rooms.has(chatId)) {
        isReceiverInChatRoom = true;
      }
    }
  } catch (socketError) {
    console.error("⚠️ Socket check error (non-fatal):", socketError);
  }

  // ── Build message ─────────────────────────────────────────────────
  let messageData: any = {
    chatId,
    sender: senderId,
    seen: isReceiverInChatRoom,
    seenAt: isReceiverInChatRoom ? new Date() : undefined,
  };

  if (imageFile) {
    if (!imageFile.path) {
      res.status(400).json({ message: "Image upload failed — file path missing" });
      return;
    }
    messageData.image = {
      url: imageFile.path,
      publicId: imageFile.filename || imageFile.originalname,
    };
    messageData.messageType = "image";
    messageData.text = text || "";
  } else {
    messageData.text = text;
    messageData.messageType = "text";
  }

  // ── Save to DB ────────────────────────────────────────────────────
  const message = new Messages(messageData);
  const savedMessage = await message.save();

  await Chat.findByIdAndUpdate(
    chatId,
    {
      latestMessage: {
        text: imageFile ? "📷 Image" : text,
        sender: senderId,
      },
      updatedAt: new Date(),
    },
    { new: true }
  );

  // ── Emit socket events (never crash HTTP on socket failure) ───────
  try {
    io.to(chatId).emit("newMessage", savedMessage);

    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", savedMessage);
    }

    if (senderSocketId) {
      io.to(senderSocketId).emit("newMessage", savedMessage);
    }

    if (isReceiverInChatRoom && senderSocketId) {
      io.to(senderSocketId).emit("messagesSeen", {
        chatId,
        seenBy: otherUserId,
        messageIds: [savedMessage._id],
      });
    }
  } catch (socketError) {
    console.error("⚠️ Socket emit error (non-fatal):", socketError);
  }

  res.status(201).json({
    message: savedMessage,
    sender: senderId,
  });
});

export const getMessagesByChat = TryCatch(
  async (req: AuthenticatedRequest, res) => {
    const userId = req.user?._id;
    const { chatId } = req.params;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    if (!chatId) {
      res.status(400).json({ message: "ChatId Required" });
      return;
    }

    const chat = await Chat.findById(chatId);

    if (!chat) {
      res.status(404).json({ message: "Chat not found" });
      return;
    }

    const isUserInChat = chat.users.some(
      (id) => id.toString() === userId.toString()
    );

    if (!isUserInChat) {
      res.status(403).json({ message: "You are not a participant of this chat" });
      return;
    }

    const messagesToMarkSeen = await Messages.find({
      chatId,
      sender: { $ne: userId },
      seen: false,
    });

    await Messages.updateMany(
      { chatId, sender: { $ne: userId }, seen: false },
      { seen: true, seenAt: new Date() }
    );

    const messages = await Messages.find({ chatId }).sort({ createdAt: 1 });

    const otherUserId = chat.users.find(
      (id) => id.toString() !== userId.toString()
    );

    if (!otherUserId) {
      res.status(400).json({ message: "No other user" });
      return;
    }

    // ── Emit seen events ──────────────────────────────────────────────
    if (messagesToMarkSeen.length > 0) {
      try {
        const io = getIO(); // ✅ safe getter
        const otherUserSocketId = getReceiverSocketId(otherUserId.toString());
        if (otherUserSocketId) {
          io.to(otherUserSocketId).emit("messagesSeen", {
            chatId,
            seenBy: userId,
            messageIds: messagesToMarkSeen.map((msg) => msg._id),
          });
        }
      } catch (socketError) {
        console.error("⚠️ Socket emit error (non-fatal):", socketError);
      }
    }

    // ── Get other user info ───────────────────────────────────────────
    try {
      const { data } = await axios.get(
        `${process.env.USER_SERVICE}/api/v1/user/${otherUserId}`
      );
      res.json({ messages, user: data });
    } catch (error) {
      console.log(error);
      res.json({
        messages,
        user: { _id: otherUserId, name: "Unknown User" },
      });
    }
  }
);