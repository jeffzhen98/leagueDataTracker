// apps/web/src/app/test/test.tsx
"use client";
import { useEffect, useState } from "react";

export default function TestPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((json) => setData(json))
      .catch((err) => setData({ error: err.message }));
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h1>API Health Check</h1>
      {data ? (
        <pre>{JSON.stringify(data, null, 2)}</pre>
      ) : (
        <p>Loading...</p>
      )}
    </div>
  );
}
