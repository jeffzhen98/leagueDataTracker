import { NextResponse } from "next/server";
import { riotFetch } from "@/lib/riot";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const puuid = searchParams.get("puuid");
  const start = Number(searchParams.get("start") ?? 0);
  const count = Number(searchParams.get("count") ?? 10);

  if (!puuid) {
    return NextResponse.json({ error: "Missing puuid" }, { status: 400 });
  }

  try {
    const data = (await riotFetch(
      `/lol/match/v5/matches/by-puuid/${encodeURIComponent(
        puuid
      )}/ids?start=${start}&count=${count}`
    )) as string[];

    return NextResponse.json({ matchIds: data });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
