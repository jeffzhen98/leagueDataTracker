import { NextResponse } from "next/server";
import { riotFetch } from "@/lib/riot";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const matchId = searchParams.get("matchId");
  if (!matchId) {
    return NextResponse.json({ error: "Missing matchId" }, { status: 400 });
  }

  try {
    const timeline = await riotFetch(
      `/lol/match/v5/matches/${encodeURIComponent(matchId)}/timeline`
    );
    return NextResponse.json(timeline);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
