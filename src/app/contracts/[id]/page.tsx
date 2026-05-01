"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnalysisResults } from "@/components/AnalysisResults";
import { getAnalysis, triggerAnalysis, type AnalysisResponse } from "@/lib/client/api";
import { shouldPollAnalysis, type AnalysisStatus } from "@/lib/client/status";

export default function ContractAnalysisPage() {
  const params = useParams<{ id: string }>();
  const contractId = params.id;
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [status, setStatus] = useState<AnalysisStatus>("not_started");
  const [isLoading, setIsLoading] = useState(true);
  const [isTriggering, setIsTriggering] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const pollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    void loadAnalysis();
  }, [contractId]);

  useEffect(() => {
    if (!shouldPollAnalysis(status)) {
      return;
    }

    pollTimer.current = setTimeout(() => {
      void loadAnalysis(false);
    }, 1500);

    return () => {
      if (pollTimer.current) {
        clearTimeout(pollTimer.current);
      }
    };
  }, [status, contractId]);

  async function loadAnalysis(showLoading = true) {
    if (showLoading) {
      setIsLoading(true);
    }

    setErrorMessage("");

    try {
      const response = await getAnalysis(contractId);
      setAnalysis(response);
      setStatus(response.status);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not load analysis.");
    } finally {
      setIsLoading(false);
    }
  }

  async function runAnalysis() {
    setIsTriggering(true);
    setErrorMessage("");

    try {
      const response = await triggerAnalysis(contractId);
      setStatus(response.analysisJob.status);
      await loadAnalysis(false);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not trigger analysis.");
    } finally {
      setIsTriggering(false);
    }
  }

  return (
    <main className="shell">
      <nav className="top-nav">
        <Link href="/">ClauseGuard</Link>
        <Link href="/contracts">Contracts</Link>
        <Link href="/analyze">Analyze</Link>
      </nav>

      <section className="page-heading">
        <p className="eyebrow">Results</p>
        <h1>Contract analysis</h1>
      </section>

      {errorMessage ? <p className="error-text">{errorMessage}</p> : null}
      {isLoading ? <p className="muted">Loading analysis...</p> : null}

      {status === "not_started" ? (
        <section className="panel">
          <p className="muted">No analysis has been started for this contract.</p>
          <button className="button primary" type="button" onClick={() => void runAnalysis()} disabled={isTriggering}>
            {isTriggering ? "Starting..." : "Start analysis"}
          </button>
        </section>
      ) : null}

      <AnalysisResults analysis={analysis} status={status} />
    </main>
  );
}
