"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { deleteContract, listContracts, type ContractSummary } from "@/lib/client/api";

export default function ContractsPage() {
  const [contracts, setContracts] = useState<ContractSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    void refreshContracts();
  }, []);

  async function refreshContracts() {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await listContracts();
      setContracts(response.contracts);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not load contracts.");
    } finally {
      setIsLoading(false);
    }
  }

  async function onDelete(contractId: string) {
    setErrorMessage("");

    try {
      await deleteContract(contractId);
      setContracts((current) => current.filter((contract) => contract.id !== contractId));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not delete contract.");
    }
  }

  return (
    <main className="shell">
      <nav className="top-nav">
        <Link href="/">ClauseGuard</Link>
        <Link href="/analyze">Analyze</Link>
      </nav>

      <section className="page-heading">
        <p className="eyebrow">Contracts</p>
        <h1>Demo contract history.</h1>
      </section>

      {errorMessage ? <p className="error-text">{errorMessage}</p> : null}
      {isLoading ? <p className="muted">Loading contracts...</p> : null}

      {!isLoading && contracts.length === 0 ? (
        <section className="panel">
          <p className="muted">No contracts yet.</p>
          <Link className="button primary" href="/analyze">
            Analyze a Contract
          </Link>
        </section>
      ) : null}

      <div className="contract-list">
        {contracts.map((contract) => (
          <article className="contract-row" key={contract.id}>
            <div>
              <h2>{contract.title}</h2>
              <p className="muted">
                {contract.status.toLowerCase()} · {new Date(contract.createdAt).toLocaleString()}
              </p>
            </div>
            <div className="row-actions">
              <Link className="button secondary" href={`/contracts/${contract.id}`}>
                View analysis
              </Link>
              <button className="button danger" type="button" onClick={() => void onDelete(contract.id)}>
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
