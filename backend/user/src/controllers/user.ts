import { generateToken } from "../config/generateToken.js";
import { publishToQueue } from "../config/rabbitmq.js";
import TryCatch from "../config/TryCatch.js";
import { redisClient } from "../index.js";
import { AuthenticatedRequest } from "../middleware/isAuth.js";
import { User } from "../model/User.js";

export const loginUser = TryCatch(async (req, res) => {
  const email = req.body.email?.toLowerCase();

  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  // Rate limiting
  const rateLimitKey = `otp:ratelimit:${email}`;
  const rateLimit = await redisClient.get(rateLimitKey);
  if (rateLimit) {
    return res.status(429).json({
      message: "Too many requests. Please wait before requesting new OTP",
    });
  }

  // Generate OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const otpKey = `otp:${email}`;

  try {
    await redisClient.set(otpKey, otp, { EX: 300 }); // 5 min
    await redisClient.set(rateLimitKey, "true", { EX: 60 }); // 1 min rate limit
  } catch (err) {
    console.error("Redis error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }

  const message = {
    to: email,
    subject: "Your OTP Code",
    body: `Your OTP is ${otp}. It is valid for 5 minutes.`,
  };

  try {
    await publishToQueue("send-otp", message);
  } catch (err) {
    console.error("RabbitMQ error:", err);
    return res.status(500).json({ message: "Failed to send OTP" });
  }

  res.status(200).json({ message: "OTP sent to your mail" });
});

export const verifyUser = TryCatch(async (req, res) => {
  const email = req.body.email?.toLowerCase();
  const enteredOtp = req.body.otp?.trim();

  if (!email || !enteredOtp) {
    return res.status(400).json({ message: "Email and OTP are required" });
  }

  const otpKey = `otp:${email}`;
  let storedOtp: string | null = null;

  try {
    storedOtp = await redisClient.get(otpKey);
  } catch (err) {
    console.error("Redis error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }

  if (!storedOtp || storedOtp.trim() !== enteredOtp) {
    return res.status(400).json({ message: "Invalid or expired OTP" });
  }

  try {
    await redisClient.del(otpKey);
  } catch (err) {
    console.error("Redis delete error:", err);
  }

  let user = await User.findOne({ email });
  if (!user) {
    const name = email.slice(0, 8);
    try {
      user = await User.create({ name, email });
    } catch (err) {
      console.error("MongoDB create user error:", err);
      return res.status(500).json({ message: "Failed to create user" });
    }
  }

  const token = generateToken(user);

  res.json({
    message: "User Verified",
    user,
    token,
  });
});

export const myProfile = TryCatch(async (req: AuthenticatedRequest, res) => {
  if (!req.user) return res.status(401).json({ message: "Not authenticated" });
  res.json(req.user);
});

export const updateName = TryCatch(async (req: AuthenticatedRequest, res) => {
  const user = await User.findById(req.user?._id);
  if (!user) return res.status(404).json({ message: "Please login" });

  user.name = req.body.name || user.name;
  await user.save();

  const token = generateToken(user);

  res.json({ message: "User Updated", user, token });
});

export const getAllUsers = TryCatch(async (req: AuthenticatedRequest, res) => {
  const users = await User.find();
  res.json(users);
});

export const getAUser = TryCatch(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
});
