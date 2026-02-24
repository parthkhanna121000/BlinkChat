// ============================================================
// Business logic layer — sits between controllers and OpenAI.
// Handles: caching, input shaping, response sanitization, queuing.
// ============================================================

import {
  ReplySuggestionsRequest,
  ReplySuggestionsResponse,
  SummarizeRequest,
  SummarizeResponse,
  RewriteRequest,
  RewriteResponse,
  TaskDetectionRequest,
  TaskDetectionResponse,
  DetectedTask,
} from "../types/aiTypes";

import {
  generateReplySuggestions,
  summarizeMessages,
  rewriteInTone,
  detectTasks,
} from "./openAIService";

import logger from "../utils/logger";
import { getCacheClient, buildCacheKey } from "../utils/cacheClient";
import { summarizeQueue } from "../utils/queue";

const CACHE_TTL = 300; // 5 minutes

// ---------------------------------------------------------------
// Cache wrapper — transparent Redis read/write with fallback
// ---------------------------------------------------------------

async function withCache<T>(key: string, ttl: number, fn: () => Promise<T>): Promise<T> {
  const redis = getCacheClient();

  if (redis) {
    try {
      const cached = await redis.get(key);
      if (cached) {
        logger.info("Cache HIT", { key });
        return JSON.parse(cached) as T;
      }
    } catch (err) {
      logger.warn("Redis GET failed — bypassing cache", { key });
    }
  }

  const result = await fn();

  if (redis) {
    try {
      await redis.setex(key, ttl, JSON.stringify(result));
    } catch (err) {
      logger.warn("Redis SET failed", { key });
    }
  }

  return result;
}

// ---------------------------------------------------------------
// 1. Reply Suggestions
// ---------------------------------------------------------------

/**
 * POST /api/ai/reply-suggestions
 * Request:  { conversationId: "conv_001", message: "Can we push the deadline?" }
 * Response: ["Sure!", "Let me check.", "No problem, I'll adjust."]
 */
export async function processReplySuggestions(
  data: ReplySuggestionsRequest
): Promise<ReplySuggestionsResponse> {
  logger.info("processReplySuggestions", { conversationId: data.conversationId });

  const cacheKey = buildCacheKey("reply", data.conversationId, data.message);

  return withCache<string[]>(cacheKey, CACHE_TTL, async () => {
    const suggestions = await generateReplySuggestions(data.message);

    // Guarantee exactly 3 suggestions
    while (suggestions.length < 3) suggestions.push("Got it, thanks!");
    return suggestions.slice(0, 3);
  });
}

// ---------------------------------------------------------------
// 2. Summarize
// ---------------------------------------------------------------

/**
 * POST /api/ai/summarize
 * Request:  { conversationId: "conv_002", messages: [...Message[]] }
 * Response: { summary: "Alice and Bob agreed to ship v2 by Friday." }
 */
export async function processSummarize(
  data: SummarizeRequest
): Promise<SummarizeResponse> {
  logger.info("processSummarize", {
    conversationId: data.conversationId,
    messageCount: data.messages.length,
  });

  if (data.messages.length === 0) return { summary: "No messages to summarize." };

  const transcript = data.messages
    .map((m) => `[${m.timestamp}] ${m.senderId}: ${m.content}`)
    .join("\n");

  // Offload large conversations to BullMQ
  if (data.messages.length > 50 && summarizeQueue) {
    logger.info("Large conversation — queuing summarize job", {
      conversationId: data.conversationId,
    });
    const job = await summarizeQueue.add("summarize", {
      conversationId: data.conversationId,
      transcript,
    });
    return {
      summary: `Summarization queued. Job ID: ${job.id}. Results delivered asynchronously.`,
    };
  }

  const cacheKey = buildCacheKey("summary", data.conversationId);
  const summary = await withCache<string>(cacheKey, CACHE_TTL, () =>
    summarizeMessages(transcript)
  );

  return { summary };
}

// ---------------------------------------------------------------
// 3. Rewrite
// ---------------------------------------------------------------

/**
 * POST /api/ai/rewrite
 * Request:  { text: "fix this now", tone: "professional" }
 * Response: { rewrittenText: "Could you please prioritize resolving this issue?" }
 */
export async function processRewrite(data: RewriteRequest): Promise<RewriteResponse> {
  logger.info("processRewrite", { tone: data.tone });

  const cacheKey = buildCacheKey("rewrite", data.tone, data.text);
  const rewrittenText = await withCache<string>(cacheKey, CACHE_TTL, () =>
    rewriteInTone(data.text, data.tone)
  );

  return { rewrittenText };
}

// ---------------------------------------------------------------
// 4. Task Detection
// ---------------------------------------------------------------

/**
 * POST /api/ai/task-detection
 * Request:  { conversationId: "conv_003", message: "Alice send the report. Bob handle slides." }
 * Response: [{ task: "Send the report", assignedTo: "Alice" }, { task: "Handle slides", assignedTo: "Bob" }]
 */
export async function processTaskDetection(
  data: TaskDetectionRequest
): Promise<TaskDetectionResponse> {
  logger.info("processTaskDetection", { conversationId: data.conversationId });

  const cacheKey = buildCacheKey("tasks", data.conversationId, data.message);

  return withCache<DetectedTask[]>(cacheKey, CACHE_TTL, async () => {
    const rawJson = await detectTasks(data.message);

    try {
      const parsed = JSON.parse(rawJson) as DetectedTask[];
      if (!Array.isArray(parsed)) throw new Error("Expected array");

      return parsed.map((item) => ({
        task: String(item.task || "").trim(),
        ...(item.assignedTo ? { assignedTo: String(item.assignedTo).trim() } : {}),
      }));
    } catch (err) {
      logger.error("Task detection JSON parse failed", { rawJson, err });
      return [];
    }
  });
}