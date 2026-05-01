import { Worker } from "bullmq";
import IORedis from "ioredis";
import { loadEnvConfig } from "@next/env";
import { processAnalysisJob } from "@/lib/analysis/process-analysis-job";
import { ANALYSIS_QUEUE_NAME, type AnalysisQueuePayload } from "@/lib/jobs/analysis-queue";
import { validateEnv } from "@/lib/env/validate-env";

loadEnvConfig(process.cwd());

validateEnv();

const redisUrl = process.env.REDIS_URL!;

const connection = new IORedis(redisUrl, {
  maxRetriesPerRequest: null
});

const worker = new Worker<AnalysisQueuePayload>(
  ANALYSIS_QUEUE_NAME,
  async (job) => {
    const result = await processAnalysisJob(job.data);

    console.info("Analysis job processed", {
      analysisJobId: job.data.analysisJobId,
      contractId: job.data.contractId,
      status: result.status,
      findingsCreated: result.findingsCreated
    });
  },
  { connection }
);

worker.on("failed", (job, error) => {
  // Log job identity and error type only — never log job data which may reference contract content
  console.error("Analysis job failed in worker", {
    analysisJobId: job?.data.analysisJobId ?? "unknown",
    contractId: job?.data.contractId ?? "unknown",
    errorName: error instanceof Error ? error.name : "UnknownError",
    attempt: job?.attemptsMade ?? 0
  });
});

worker.on("error", (error) => {
  console.error("Analysis worker connection error", {
    errorName: error instanceof Error ? error.name : "UnknownError"
  });
});
