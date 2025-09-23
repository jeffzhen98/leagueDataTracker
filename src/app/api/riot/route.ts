import { NextResponse } from "next/server";
import { riotFetch } from "@/lib/riot";
import { cacheSet } from "@/lib/cache";

type RiotAccount = { puuid: string; gameName: string; tagLine: string };

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const gameName = searchParams.get("gameName");
  const tagLine = searchParams.get("tagLine");

  if (!gameName || !tagLine) {
    return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
  }

  try {
    const data = (await riotFetch(
      `/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(
        gameName
      )}/${encodeURIComponent(tagLine)}`
    )) as RiotAccount;

    // cache puuid for quick reuse (keyed by riotId)
    const riotIdKey = `riotid:${gameName.toLowerCase()}#${tagLine.toLowerCase()}`;
    cacheSet(riotIdKey, data.puuid, 10 * 60 * 1000); // 10 min TTL

    return NextResponse.json(data);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
