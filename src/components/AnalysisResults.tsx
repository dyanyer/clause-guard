"use client";

import { getVisibleFindingCards } from "@/lib/client/results";
import { getAnalysisStatusLabel, type AnalysisStatus } from "@/lib/client/status";
import type { AnalysisResponse } from "@/lib/client/api";

type AnalysisResultsProps = {
  analysis: AnalysisResponse | null;
  status: AnalysisStatus;
};

export function AnalysisResults({ analysis, status }: AnalysisResultsProps) {
  const findings = analysis ? getVisibleFindingCards(analysis) : [];

  return (
    <section className="results" aria-live="polite">
      <div className="section-header">
        <div>
          <p className="eyebrow">Analysis status</p>
          <h2>{getAnalysisStatusLabel(status)}</h2>
        </div>
        <span className={`status-pill ${status}`}>{getAnalysisStatusLabel(status)}</span>
      </div>

      {analysis?.disclaimer ? <p className="disclaimer compact">{analysis.disclaimer}</p> : null}

      {status === "failed" ? <p className="error-text">Analysis failed. You can try running analysis again.</p> : null}
      {status !== "completed" && status !== "failed" ? (
        <p className="muted">Waiting for the local worker to finish deterministic analysis.</p>
      ) : null}

      {status === "completed" && findings.length === 0 ? <p className="muted">No findings were generated.</p> : null}

      <div className="finding-list">
        {findings.map((finding) => (
          <article className={`finding ${finding.riskLevel}`} key={finding.id}>
            <div className="finding-topline">
              <div>
                <p className="eyebrow">Clause type</p>
                <h3>{finding.clauseType}</h3>
              </div>
              <div className="risk-block">
                <span className={`risk ${finding.riskLevel}`}>{finding.riskLevel}</span>
                <span className="confidence">{Math.round(finding.confidence * 100)}% confidence</span>
              </div>
            </div>
            <p>{finding.explanation}</p>
            {finding.attorneyReviewNotice ? <p className="notice">{finding.attorneyReviewNotice}</p> : null}
            <blockquote>{finding.quotedEvidence}</blockquote>
          </article>
        ))}
      </div>
    </section>
  );
}
