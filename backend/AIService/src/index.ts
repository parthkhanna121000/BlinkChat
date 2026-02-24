import "dotenv/config";
import express from "express";
import type { Request, Response, NextFunction } from "express";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import { v4 as uuidv4 } from "uuid";

import aiRoutes from "./routes/aiRoutes.js";
import logger from "./utils/logger.js";
import { closeCacheClient } from "./utils/cacheClient.js";
import { closeQueues } from "./utils/queue.js";

const app = express();
const PORT = Number(process.env.PORT || 3003);

// ── Middleware ──────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(compression());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// ── Request ID + Access Logging ─────────────────────────────────
app.use((req: Request, res: Response, next: NextFunction) => {
  const requestId = uuidv4();
  res.setHeader("X-Request-Id", requestId);

  (req as Request & { requestId?: string }).requestId = requestId;

  const start = Date.now();
  res.on("finish", () => {
    logger.info("HTTP", {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      ms: Date.now() - start,
      requestId,
    });
  });

  next();
});

// ── Routes ──────────────────────────────────────────────────────
app.get("/health", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    service: "AIService",
    timestamp: new Date().toISOString(),
    uptime: Math.round(process.uptime()),
  });
});

app.use("/api/ai", aiRoutes);

app.use((_req: Request, res: Response) =>
  res.status(404).json({ error: "Route not found" })
);

// ── Global Error Handler ────────────────────────────────────────
app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
  const requestId = (req as Request & { requestId?: string }).requestId;

  logger.error("Unhandled error", {
    message: err.message,
    stack: err.stack,
    requestId,
  });

  res.status(500).json({
    error: "Internal server error",
    requestId,
    ...(process.env.NODE_ENV !== "production" && { details: err.message }),
  });
});

// ── Start ───────────────────────────────────────────────────────
const server = app.listen(PORT, () => {
  logger.info(`🚀 BlinkChat AIService running on port ${PORT}`, {
    env: process.env.NODE_ENV || "development",
    openAI: process.env.OPENAI_API_KEY ? "configured" : "⚠️ mock mode",
    redis: process.env.REDIS_URL ? "configured" : "disabled",
  });
});

// ── Graceful Shutdown ───────────────────────────────────────────
const shutdown = async (signal: string) => {
  logger.info(`${signal} — shutting down`);

  server.close(async () => {
    await closeCacheClient();
    await closeQueues();
    process.exit(0);
  });

  setTimeout(() => process.exit(1), 15000);
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

export default app;