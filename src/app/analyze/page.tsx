"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { AnalysisResults } from "@/components/AnalysisResults";
import { createContract, getAnalysis, triggerAnalysis, type AnalysisResponse } from "@/lib/client/api";
import { hasContractFormErrors, validateContractDraft, type ContractFormErrors } from "@/lib/client/contract-form";
import { shouldPollAnalysis, type AnalysisStatus } from "@/lib/client/status";
import { SAMPLE_CONTRACT_TEXT, SAMPLE_CONTRACT_TITLE } from "@/lib/demo/sample-contract";

export default function AnalyzePage() {
  const [title, setTitle] = useState("");
  const [plainText, setPlainText] = useState("");
  const [errors, setErrors] = useState<ContractFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [contractId, setContractId] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [status, setStatus] = useState<AnalysisStatus>("not_started");
  const pollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!contractId || !shouldPollAnalysis(status)) {
      return;
    }

    pollTimer.current = setTimeout(async () => {
      try {
        const nextAnalysis = await getAnalysis(contractId);
        setAnalysis(nextAnalysis);
        setStatus(nextAnalysis.status);
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : "Could not fetch analysis status.");
      }
    }, 1500);

    return () => {
      if (pollTimer.current) {
        clearTimeout(pollTimer.current);
      }
    };
  }, [contractId, status]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    const nextErrors = validateContractDraft({ title, plainText });
    setErrors(nextErrors);

    if (hasContractFormErrors(nextErrors)) {
      return;
    }

    setIsSubmitting(true);

    try {
      const contract = await createContract({ title, plainText });
      setPlainText("");
      setContractId(contract.id);
      setStatus("queued");
      const queued = await triggerAnalysis(contract.id);
      setStatus(queued.analysisJob.status);
      const initialAnalysis = await getAnalysis(contract.id);
      setAnalysis(initialAnalysis);
      setStatus(initialAnalysis.status);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not submit contract.");
      setStatus("failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  function loadSample() {
    setTitle(SAMPLE_CONTRACT_TITLE);
    setPlainText(SAMPLE_CONTRACT_TEXT);
    setErrors({});
    setErrorMessage("");
  }

  return (
    <main className="shell">
      <nav className="top-nav">
        <Link href="/">ClauseGuard</Link>
        <Link href="/contracts">Contracts</Link>
      </nav>

      <section className="page-heading">
        <p className="eyebrow">Analyze</p>
        <h1>Paste a plain-text contract.</h1>
        <p className="muted">The local deterministic worker will segment clauses, score risk, and persist findings.</p>
      </section>

      {!contractId ? (
        <form className="form-panel" onSubmit={onSubmit}>
          <label>
            Contract title
            <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Client Services Agreement" />
            {errors.title ? <span className="field-error">{errors.title}</span> : null}
          </label>

          <label>
            Plain-text contract
            <textarea
              value={plainText}
              onChange={(event) => setPlainText(event.target.value)}
              placeholder="Paste contract text here..."
              rows={14}
            />
            {errors.plainText ? <span className="field-error">{errors.plainText}</span> : null}
          </label>

          {errorMessage ? <p className="error-text">{errorMessage}</p> : null}

          <div className="actions">
            <button className="button secondary" type="button" onClick={loadSample}>
              Load sample contract
            </button>
            <button className="button primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit and analyze"}
            </button>
          </div>
        </form>
      ) : (
        <section className="panel">
          <div className="section-header">
            <div>
              <p className="eyebrow">Submitted</p>
              <h2>{title}</h2>
            </div>
            <Link className="button secondary" href={`/contracts/${contractId}`}>
              Open result page
            </Link>
          </div>
          <p className="muted">Contract text was submitted and cleared from this page.</p>
          {errorMessage ? <p className="error-text">{errorMessage}</p> : null}
        </section>
      )}

      <AnalysisResults analysis={analysis} status={status} />
    </main>
  );
}
