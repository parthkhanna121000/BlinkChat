import type { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";

import {
  ReplySuggestionsRequest,
  SummarizeRequest,
  RewriteRequest,
  TaskDetectionRequest,
} from "../types/aiTypes";

import {
  processReplySuggestions,
  processSummarize,
  processRewrite,
  processTaskDetection,
} from "../services/aiProcessor";

import logger from "../src/utils/logger";

function handleValidationErrors(req: Request, res: Response): boolean {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ error: "Validation failed", details: errors.array() });
    return true;
  }
  return false;
}

// ---------------------------------------------------------------
// POST /api/ai/reply-suggestions
// ---------------------------------------------------------------

/**
 * @example
 * Request:  POST /api/ai/reply-suggestions
 *           { "conversationId": "conv_001", "message": "Are you free tomorrow?" }
 * Response: ["Yes, tomorrow works!", "I'll check my calendar.", "Sure, what time?"]
 */
export async function getReplySuggestions(
  req: Request<{}, {}, ReplySuggestionsRequest>,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (handleValidationErrors(req, res)) return;
  try {
    const result = await processReplySuggestions(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

// ---------------------------------------------------------------
// POST /api/ai/summarize
// ---------------------------------------------------------------

/**
 * @example
 * Request:  POST /api/ai/summarize
 *           { "conversationId": "conv_002", "messages": [...] }
 * Response: { "summary": "Alice and Bob agreed to ship v2 by Friday." }
 */
export async function summarizeConversation(
  req: Request<{}, {}, SummarizeRequest>,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (handleValidationErrors(req, res)) return;
  try {
    const result = await processSummarize(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

// ---------------------------------------------------------------
// POST /api/ai/rewrite
// ---------------------------------------------------------------

/**
 * @example
 * Request:  POST /api/ai/rewrite
 *           { "text": "fix this bug now", "tone": "professional" }
 * Response: { "rewrittenText": "Could you please prioritize resolving this issue?" }
 */
export async function rewriteText(
  req: Request<{}, {}, RewriteRequest>,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (handleValidationErrors(req, res)) return;
  try {
    const result = await processRewrite(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

// ---------------------------------------------------------------
// POST /api/ai/task-detection
// ---------------------------------------------------------------

/**
 * @example
 * Request:  POST /api/ai/task-detection
 *           { "conversationId": "conv_003", "message": "Alice send the report. Bob handle slides." }
 * Response: [{ "task": "Send the report", "assignedTo": "Alice" }]
 */
export async function detectTasksFromMessage(
  req: Request<{}, {}, TaskDetectionRequest>,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (handleValidationErrors(req, res)) return;
  try {
    const result = await processTaskDetection(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}