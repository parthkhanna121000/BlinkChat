import { Router } from "express";
import { body } from "express-validator";
import rateLimit from "express-rate-limit";

import {
  getReplySuggestions,
  summarizeConversation,
  rewriteText,
  detectTasksFromMessage,
} from "../controllers/aiController";

import { authenticate } from "../middlewares/authMiddleware";

const router = Router();

// Rate limiters
const defaultLimiter = rateLimit({
  windowMs: 60_000,
  max: 30,
  message: { error: "Too many requests — please wait a moment." },
});

const heavyLimiter = rateLimit({
  windowMs: 60_000,
  max: 10,
  message: { error: "Too many summarize requests — please wait." },
});

// Validators
const replySuggestionsValidators = [
  body("conversationId").isString().notEmpty(),
  body("message").isString().notEmpty(),
];

const summarizeValidators = [
  body("conversationId").isString().notEmpty(),
  body("messages").isArray({ min: 1 }),
  body("messages.*.id").isString().notEmpty(),
  body("messages.*.senderId").isString().notEmpty(),
  body("messages.*.content").isString().notEmpty(),
  body("messages.*.timestamp").isISO8601(),
];

const rewriteValidators = [
  body("text").isString().notEmpty(),
  body("tone").isIn(["professional", "friendly", "polite", "confident"]),
];

const taskDetectionValidators = [
  body("message").isString().notEmpty(),
  body("conversationId").isString().notEmpty(),
];

// Routes
router.post("/reply-suggestions", authenticate, defaultLimiter, replySuggestionsValidators, getReplySuggestions);
router.post("/summarize",         authenticate, heavyLimiter,   summarizeValidators,         summarizeConversation);
router.post("/rewrite",           authenticate, defaultLimiter, rewriteValidators,           rewriteText);
router.post("/task-detection",    authenticate, defaultLimiter, taskDetectionValidators,     detectTasksFromMessage);

export default router;