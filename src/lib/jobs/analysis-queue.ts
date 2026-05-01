import { Queue } from "bullmq";
import IORedis from "ioredis";
import { ConfigurationError } from "@/lib/api/errors";

export const ANALYSIS_QUEUE_NAME = "contract-analysis";

export type AnalysisQueuePayload = {
  contractId: string;
  analysisJobId: string;
  userId: string;
};

let queue: Queue<AnalysisQueuePayload> | undefined;

export function getAnalysisQueue() {
  if (queue) {
    return queue;
  }

  const redisUrl = process.env.REDIS_URL;

  if (!redisUrl) {
    throw new ConfigurationError("REDIS_URL is required");
  }

  const connection = new IORedis(redisUrl, {
    maxRetriesPerRequest: null
  });

  queue = new Queue<AnalysisQueuePayload>(ANALYSIS_QUEUE_NAME, { connection });
  return queue;
}

export async function enqueueAnalysisJob(payload: AnalysisQueuePayload) {
  const analysisQueue = getAnalysisQueue();

  return analysisQueue.add("analyze-contract", payload, {
    attempts: 2,
    backoff: {
      type: "exponential",
      delay: 10_000
    },
    removeOnComplete: true,
    removeOnFail: 100
  });
}
