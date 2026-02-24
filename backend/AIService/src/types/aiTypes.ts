// ============================================================
// All request/response interfaces for AIService
// ============================================================

// Shared Types
export interface Message {
  id: string;
  senderId: string;
  content: string;
  timestamp: string; // ISO 8601
}

export type Tone = "professional" | "friendly" | "polite" | "confident";

// ----------------------------
// POST /api/ai/reply-suggestions
// ----------------------------
// Request:  { conversationId: "conv_001", message: "Are you free tomorrow?" }
// Response: ["Sure!", "Let me check.", "Sounds good."]

export interface ReplySuggestionsRequest {
  conversationId: string;
  message: string;
}
export type ReplySuggestionsResponse = string[];

// ----------------------------
// POST /api/ai/summarize
// ----------------------------
// Request:  { conversationId: "conv_002", messages: [...] }
// Response: { summary: "Alice and Bob agreed to ship v2 by Friday." }

export interface SummarizeRequest {
  conversationId: string;
  messages: Message[];
}
export interface SummarizeResponse {
  summary: string;
}

// ----------------------------
// POST /api/ai/rewrite
// ----------------------------
// Request:  { text: "fix this bug now", tone: "professional" }
// Response: { rewrittenText: "Could you please prioritize resolving this issue?" }

export interface RewriteRequest {
  text: string;
  tone: Tone;
}
export interface RewriteResponse {
  rewrittenText: string;
}

// ----------------------------
// POST /api/ai/task-detection
// ----------------------------
// Request:  { conversationId: "conv_003", message: "Alice send the report. Bob handle slides." }
// Response: [{ task: "Send the report", assignedTo: "Alice" }, ...]

export interface TaskDetectionRequest {
  message: string;
  conversationId: string;
}
export interface DetectedTask {
  task: string;
  assignedTo?: string;
}
export type TaskDetectionResponse = DetectedTask[];

// ----------------------------
// OpenAI Adapter
// ----------------------------

export interface AICompletionRequest {
  prompt: string;
  maxTokens?: number;
  temperature?: number;
}
export interface AICompletionResponse {
  text: string;
  model: string;
  tokensUsed: number;
}

// ----------------------------
// Auth
// ----------------------------

export interface JwtPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}

// Extend Express Request
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}