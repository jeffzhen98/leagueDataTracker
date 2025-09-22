"use client";
import { useState } from "react";

export default function Page() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const ping = async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/health", { cache: "no-store" });
      setData(await r.json());
    } catch (e: any) {
      setData({ ok: false, error: e?.message ?? "fetch failed" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ padding: 24 }}>
      <h1>API Health Check</h1>
      <button onClick={ping} disabled={loading}>
        {loading ? "Pinging..." : "Ping /api/health"}
      </button>
      <pre style={{ marginTop: 12 }}>{JSON.stringify(data, null, 2)}</pre>
      <p style={{ opacity: 0.6, marginTop: 12 }}>
        Tip: route is <code>/api/health</code>
      </p>
    </main>
  );
}
