import React from "react";

type RiotAccount = {
  puuid: string;
  gameName: string;
  tagLine: string;
};

async function getAccount(): Promise<{ data?: RiotAccount; error?: string }> {
  try {
    const region = process.env.RIOT_REGION ?? "americas"
    const key = process.env.RIOT_API_KEY;

    if (!key) {
      return { error: "RIOT_API_KEY is missing. Check your .env and restart dev server." };
    }

    const url = `https://${region}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(
      "drid"
    )}/${encodeURIComponent("yin")}`;

    const res = await fetch(url, {
      headers: { "X-Riot-Token": key },
      cache: "no-store",
    });

    if (!res.ok) {
      const text = await res.text();
      return { error: `Riot API error ${res.status}: ${text || res.statusText}` };
    }

    const data = (await res.json()) as RiotAccount;
    return { data };
  } catch (err: any) {
    return { error: err?.message || "Unknown error calling Riot API" };
  }
}

export default async function Page() {
  const { data, error } = await getAccount();

  return (
    <main className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-xl w-full rounded-2xl shadow p-6">
        <h1 className="text-2xl font-semibold mb-4">Riot Account Lookup</h1>
        <p className="text-sm mb-6 text-gray-400">drid#yin</p>

        {error ? (
          <div className="rounded-lg border border-red-400/40 bg-red-500/10 p-4">
            <p className="font-medium">Failed to fetch account</p>
            <pre className="mt-2 text-xs whitespace-pre-wrap">{error}</pre>
          </div>
        ) : data ? (
          <div className="space-y-2">
            <div>
              <span className="font-medium">Game Name:</span> {data.gameName}
            </div>
            <div>
              <span className="font-medium">Tag Line:</span> {data.tagLine}
            </div>
            <div className="break-words">
              <span className="font-medium">PUUID:</span> {data.puuid}
            </div>
          </div>
        ) : (
          <p>Loading…</p>
        )}
      </div>
    </main>
  );
}
