import { NextResponse } from "next/server";

type RiotAccount = {
  puuid: string;
  gameName: string;
  tagLine: string;
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const gameName = searchParams.get("gameName");
  const tagLine = searchParams.get("tagLine");

  if (!gameName || !tagLine) {
    return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
  }

  try {
    const region = process.env.RIOT_REGION ?? "americas";
    const key = process.env.RIOT_API_KEY;

    if (!key) {
      return NextResponse.json({ error: "API key missing" }, { status: 500 });
    }

    const url = `https://${region}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(
      gameName
    )}/${encodeURIComponent(tagLine)}`;

    const res = await fetch(url, {
      headers: { "X-Riot-Token": key },
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json({ error: text || res.statusText }, { status: res.status });
    }

    const data = (await res.json()) as RiotAccount;

    // Pass Riot’s payload straight back
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
