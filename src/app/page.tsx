"use client";

import React, { useState } from "react";

type RiotAccount = {
  puuid: string;
  gameName: string;
  tagLine: string;
};

export default function Page() {
  const [gameName, setGameName] = useState("");
  const [tagLine, setTagLine] = useState("");
  const [account, setAccount] = useState<RiotAccount | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [debugPayload, setDebugPayload] = useState<any>(null); // shown in UI + console
  const [copied, setCopied] = useState(false);

  const fetchAccount = async () => {
    setLoading(true);
    setError(null);
    setAccount(null);
    setDebugPayload(null);
    setCopied(false);

    try {
      const url = `/api/riot?gameName=${encodeURIComponent(
        gameName.trim()
      )}&tagLine=${encodeURIComponent(tagLine.trim())}`;

      const res = await fetch(url);

      // Read as text first so we can log non-JSON cases (like HTML errors)
      const bodyText = await res.text();
      let data: any;
      try {
        data = JSON.parse(bodyText);
      } catch {
        data = { _nonJson: true, body: bodyText };
      }

      // Log for F12
      console.log("GET /api/riot response:", {
        status: res.status,
        ok: res.ok,
        data,
      });

      // Also show in-page for quick inspection
      setDebugPayload({ status: res.status, ok: res.ok, data });

      if (!res.ok) {
        throw new Error(
          (data && (data.error || data.message)) ||
            `API error ${res.status}`
        );
      }

      // Map expected fields explicitly
      const acct: RiotAccount = {
        puuid: data.puuid,
        gameName: data.gameName,
        tagLine: data.tagLine,
      };

      setAccount(acct);
    } catch (err: any) {
      setError(err?.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchAccount();
  };

  const copyPuuid = async () => {
    if (!account?.puuid) return;
    try {
      await navigator.clipboard.writeText(account.puuid);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Fallback for older browsers
      const ta = document.createElement("textarea");
      ta.value = account.puuid;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-md w-full rounded-2xl shadow p-6">
        <h1 className="text-2xl font-semibold mb-4">PUUID Lookup</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Username (e.g. drid)"
            value={gameName}
            onChange={(e) => setGameName(e.target.value)}
            className="w-full p-2 border rounded"
          />
          <input
            type="text"
            placeholder="Tagline (e.g. yin)"
            value={tagLine}
            onChange={(e) => setTagLine(e.target.value)}
            className="w-full p-2 border rounded"
          />
          <button
            type="submit"
            disabled={loading || !gameName.trim() || !tagLine.trim()}
            className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </form>

        <div className="mt-6 space-y-3">
          {error && (
            <div className="text-red-500">
              <p>Error: {error}</p>
            </div>
          )}

          {account && (
            <div className="space-y-2">
              <div>
                <span className="font-medium">Game Name:</span> {account.gameName}
              </div>
              <div>
                <span className="font-medium">Tag Line:</span> {account.tagLine}
              </div>
              <div className="break-words flex items-center gap-2">
                <span className="font-medium">PUUID:</span> {account.puuid}
                <button
                  type="button"
                  onClick={copyPuuid}
                  className="ml-2 px-2 py-1 text-sm border rounded hover:bg-gray-800"
                  title="Copy PUUID"
                >
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>
          )}
          {/* Debug payload visible in UI for now */}
          {debugPayload && (
            <details className="mt-2">
              <summary className="cursor-pointer">Show raw response (debug)</summary>
              <pre className="mt-2 text-xs whitespace-pre-wrap break-all border rounded p-2">
                {JSON.stringify(debugPayload, null, 2)}
              </pre>
            </details>
          )}
        </div>
      </div>
    </main>
  );
}
