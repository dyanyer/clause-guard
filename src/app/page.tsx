import Link from "next/link";
import { LEGAL_DISCLAIMER } from "@/lib/constants";

export default function HomePage() {
  return (
    <main className="shell">
      <section className="intro">
        <p className="eyebrow">ClauseGuard local demo</p>
        <h1>Review plain-text contract clauses with deterministic MVP analysis.</h1>
        <p>
          ClauseGuard highlights potentially risky clauses, shows confidence and risk levels, and explains each
          finding in plain English for local demo use.
        </p>
        <p className="disclaimer">{LEGAL_DISCLAIMER}</p>
        <div className="actions">
          <Link className="button primary" href="/analyze">
            Analyze a Contract
          </Link>
          <Link className="button secondary" href="/contracts">
            View Contracts
          </Link>
        </div>
      </section>
    </main>
  );
}
