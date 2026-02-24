import { Queue, Worker } from "bullmq";
import summarizeMessages from "../services/openAIService.js"; // fixed
import logger from "./logger.js";

const connection = process.env.REDIS_URL ? { url: process.env.REDIS_URL } : null;

export let summarizeQueue: Queue | null = null;
let summarizeWorker: Worker | null = null;

if (connection) {
  summarizeQueue = new Queue("summarize", { connection });

  summarizeWorker = new Worker(
    "summarize",
    async (job) => {
      const { conversationId, transcript } = job.data as {
        conversationId: string;
        transcript: string;
      };

      logger.info("Processing queued summarize job", { jobId: job.id, conversationId });

      const summary = await summarizeMessages(transcript);

      // In production: push result via WebSocket or save to DB
      logger.info("Summarize job complete", { jobId: job.id, summary });
      return { summary };
    },
    { connection, concurrency: 5 }
  );

  summarizeWorker.on("completed", (job) => logger.info(`Job ${job.id} completed`));
  summarizeWorker.on("failed", (job, err) =>
    logger.error(`Job ${job?.id} failed`, { err: err.message })
  );

  logger.info("BullMQ queues initialized");
} else {
  logger.warn("REDIS_URL not set — BullMQ queues disabled");
}

export async function closeQueues(): Promise<void> {
  if (summarizeWorker) await summarizeWorker.close();
  if (summarizeQueue) await summarizeQueue.close();
}