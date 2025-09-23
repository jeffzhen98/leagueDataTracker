export async function riotFetch(path: string, init?: RequestInit) {
  const region = process.env.RIOT_REGION ?? "americas";
  const key = process.env.RIOT_API_KEY;
  if (!key) throw new Error("RIOT_API_KEY missing");

  const url = `https://${region}.api.riotgames.com${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      ...(init?.headers || {}),
      "X-Riot-Token": key,
    },
    // No caching; you can switch to 'force-cache' if desired
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Riot API error ${res.status}`);
  }
  return res.json();
}
