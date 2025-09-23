"use client";

import React, { useMemo, useState } from "react";

type Account = { puuid: string; gameName: string; tagLine: string };
type MatchRow = {
  id: string;
  expanded: boolean;
  loadingTimeline?: boolean;
  timeline?: any;
  loadingMatch?: boolean;
  match?: any;
  error?: string | null;
};

export default function Page() {
  const [gameName, setGameName] = useState("");
  const [tagLine, setTagLine] = useState("");
  const [acct, setAcct] = useState<Account | null>(null);
  const [loadingAcct, setLoadingAcct] = useState(false);
  const [acctErr, setAcctErr] = useState<string | null>(null);

  const [matches, setMatches] = useState<MatchRow[]>([]);
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [matchesErr, setMatchesErr] = useState<string | null>(null);

  const riotId = useMemo(
    () => (gameName && tagLine ? `${gameName}#${tagLine}` : ""),
    [gameName, tagLine]
  );

  async function lookupAccount() {
    setLoadingAcct(true);
    setAcctErr(null);
    setAcct(null);
    setMatches([]);
    try {
      const res = await fetch(
        `/api/riot?gameName=${encodeURIComponent(
          gameName.trim()
        )}&tagLine=${encodeURIComponent(tagLine.trim())}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || `Error ${res.status}`);
      setAcct({ puuid: data.puuid, gameName: data.gameName, tagLine: data.tagLine });
    } catch (e: any) {
      setAcctErr(e.message);
    } finally {
      setLoadingAcct(false);
    }
  }

  async function loadMatches() {
    if (!acct?.puuid) return;
    setLoadingMatches(true);
    setMatchesErr(null);
    setMatches([]);
    try {
      const res = await fetch(
        `/api/riot/matches?puuid=${encodeURIComponent(acct.puuid)}&start=0&count=10`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || `Error ${res.status}`);
      const rows: MatchRow[] = (data.matchIds as string[]).map((id) => ({
        id,
        expanded: false,
        error: null,
      }));
      setMatches(rows);
    } catch (e: any) {
      setMatchesErr(e.message);
    } finally {
      setLoadingMatches(false);
    }
  }

  async function toggleRow(id: string) {
    setMatches((prev) =>
      prev.map((r) => (r.id === id ? { ...r, expanded: !r.expanded } : r))
    );

    // If expanding and no timeline loaded yet, fetch it
    const row = matches.find((m) => m.id === id);
    const goingToExpand = !(row?.expanded ?? false);
    if (goingToExpand && !row?.timeline) {
      setMatches((prev) =>
        prev.map((r) => (r.id === id ? { ...r, loadingTimeline: true, error: null } : r))
      );
      try {
        const res = await fetch(`/api/riot/timeline?matchId=${encodeURIComponent(id)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || `Error ${res.status}`);
        setMatches((prev) =>
          prev.map((r) =>
            r.id === id ? { ...r, loadingTimeline: false, timeline: data } : r
          )
        );
      } catch (e: any) {
        setMatches((prev) =>
          prev.map((r) =>
            r.id === id ? { ...r, loadingTimeline: false, error: e.message } : r
          )
        );
      }
    }
  }

  async function loadMatchDetails(id: string) {
    setMatches((prev) =>
      prev.map((r) => (r.id === id ? { ...r, loadingMatch: true, error: null } : r))
    );
    try {
      const res = await fetch(`/api/riot/match?matchId=${encodeURIComponent(id)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || `Error ${res.status}`);
      setMatches((prev) =>
        prev.map((r) => (r.id === id ? { ...r, loadingMatch: false, match: data } : r))
      );
    } catch (e: any) {
      setMatches((prev) =>
        prev.map((r) => (r.id === id ? { ...r, loadingMatch: false, error: e.message } : r))
      );
    }
  }

  async function copyPuuid() {
    if (!acct?.puuid) return;
    await navigator.clipboard.writeText(acct.puuid);
    alert("PUUID copied");
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookupAccount();
  };

  return (
    <main className="min-h-screen flex flex-col items-center p-6">
      <div className="w-full max-w-2xl space-y-6">
        <h1 className="text-2xl font-semibold">ME.GG</h1>

        <form onSubmit={handleSubmit} className="space-y-3">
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
            disabled={loadingAcct || !gameName.trim() || !tagLine.trim()}
            className="w-full bg-blue-600 text-white p-2 rounded disabled:opacity-50"
          >
            {loadingAcct ? "Searching..." : "Search"}
          </button>
        </form>

        {acctErr && <p className="text-red-500">Error: {acctErr}</p>}

        {acct && (
          <div className="space-y-2 border rounded p-3">
            <div><span className="font-medium">Game Name:</span> {acct.gameName}</div>
            <div><span className="font-medium">Tag Line:</span> {acct.tagLine}</div>
            <div className="break-words">
              <span className="font-medium">PUUID:</span> {acct.puuid}{" "}
              <button
                type="button"
                onClick={copyPuuid}
                className="ml-2 border px-2 py-1 text-sm rounded"
              >
                Copy
              </button>
            </div>

            <button
              type="button"
              onClick={loadMatches}
              disabled={loadingMatches}
              className="mt-3 bg-indigo-600 text-white px-3 py-2 rounded disabled:opacity-50"
            >
              {loadingMatches ? "Loading matches..." : "Load recent matches"}
            </button>
          </div>
        )}

        {matchesErr && <p className="text-red-500">Error: {matchesErr}</p>}

        {matches.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-xl font-semibold">Matches</h2>
            <ul className="space-y-2">
              {matches.map((m) => (
                <li key={m.id} className="border rounded p-3">
                  <div className="flex items-center justify-between">
                    <button
                      className="text-left font-mono underline"
                      onClick={() => toggleRow(m.id)}
                      title="Expand/Collapse timeline"
                    >
                      {m.expanded ? "▼" : "▶"} {m.id}
                    </button>
                    <button
                      className="border px-2 py-1 rounded text-sm"
                      onClick={() => loadMatchDetails(m.id)}
                      disabled={m.loadingMatch}
                    >
                      {m.loadingMatch ? "Loading match…" : "Load match"}
                    </button>
                  </div>

                  {m.error && <p className="text-red-500 mt-2">Error: {m.error}</p>}

                  {m.expanded && (
                    <div className="mt-3">
                      {m.loadingTimeline && <p>Loading timeline…</p>}
                      {m.timeline && (
                        <>
                          <p className="text-sm opacity-70">
                            Frames: {m.timeline?.info?.frames?.length ?? 0}
                          </p>
                          <details className="mt-2">
                            <summary className="cursor-pointer text-sm underline">
                              Show raw timeline
                            </summary>
                            <pre className="text-xs whitespace-pre-wrap break-all mt-2 border rounded p-2">
                              {JSON.stringify(m.timeline, null, 2)}
                            </pre>
                          </details>
                        </>
                      )}
                    </div>
                  )}

                  {m.match && (
                    <details className="mt-3" open>
                      <summary className="cursor-pointer font-medium">Match details</summary>
                      <pre className="text-xs whitespace-pre-wrap break-all mt-2 border rounded p-2">
                        {JSON.stringify(m.match, null, 2)}
                      </pre>
                    </details>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </main>
  );
}
