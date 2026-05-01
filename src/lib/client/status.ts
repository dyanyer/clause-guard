export type AnalysisStatus = "not_started" | "queued" | "processing" | "failed" | "completed";

export function isTerminalAnalysisStatus(status: AnalysisStatus) {
  return status === "completed" || status === "failed";
}

export function shouldPollAnalysis(status: AnalysisStatus) {
  return status === "queued" || status === "processing" || status === "not_started";
}

export function getAnalysisStatusLabel(status: AnalysisStatus) {
  const labels: Record<AnalysisStatus, string> = {
    not_started: "Not started",
    queued: "Queued",
    processing: "Processing",
    failed: "Failed",
    completed: "Completed"
  };

  return labels[status];
}

export function normalizeRiskBand(riskBand: string) {
  return riskBand.toLowerCase();
}
