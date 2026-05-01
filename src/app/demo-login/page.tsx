"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";

function DemoLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/";

  const [token, setToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch(`/api/demo-auth?next=${encodeURIComponent(next)}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token })
      });

      if (response.ok) {
        router.push(next);
      } else {
        const body = (await response.json()) as { error?: { message?: string } };
        setError(body.error?.message ?? "Invalid token");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 360, margin: "120px auto", fontFamily: "system-ui, sans-serif", padding: "0 16px" }}>
      <h1 style={{ fontSize: 22, marginBottom: 8 }}>ClauseGuard — Private Demo</h1>
      <p style={{ color: "#555", marginBottom: 24, fontSize: 14 }}>Enter the demo access token to continue.</p>
      <form onSubmit={handleSubmit}>
        <input
          type="password"
          placeholder="Access token"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          required
          style={{
            display: "block",
            width: "100%",
            padding: "10px 12px",
            marginBottom: 12,
            fontSize: 14,
            border: "1px solid #ccc",
            borderRadius: 6,
            boxSizing: "border-box"
          }}
        />
        {error && <p style={{ color: "#c00", fontSize: 13, marginBottom: 12 }}>{error}</p>}
        <button
          type="submit"
          disabled={loading}
          style={{
            display: "block",
            width: "100%",
            padding: "10px 12px",
            fontSize: 14,
            background: "#1a1a1a",
            color: "#fff",
            border: "none",
            borderRadius: 6,
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.7 : 1
          }}
        >
          {loading ? "Checking…" : "Enter"}
        </button>
      </form>
    </main>
  );
}

export default function DemoLoginPage() {
  return (
    <Suspense>
      <DemoLoginForm />
    </Suspense>
  );
}
