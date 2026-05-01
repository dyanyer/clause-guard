import { describe, expect, it } from "vitest";
import { getAnalysisStatusLabel, isTerminalAnalysisStatus, shouldPollAnalysis } from "@/lib/client/status";

describe("analysis status helpers", () => {
  it("identifies polling and terminal states", () => {
    expect(shouldPollAnalysis("not_started")).toBe(true);
    expect(shouldPollAnalysis("queued")).toBe(true);
    expect(shouldPollAnalysis("processing")).toBe(true);
    expect(shouldPollAnalysis("failed")).toBe(false);
    expect(shouldPollAnalysis("completed")).toBe(false);

    expect(isTerminalAnalysisStatus("completed")).toBe(true);
    expect(isTerminalAnalysisStatus("failed")).toBe(true);
  });

  it("provides readable labels", () => {
    expect(getAnalysisStatusLabel("not_started")).toBe("Not started");
    expect(getAnalysisStatusLabel("processing")).toBe("Processing");
  });
});
