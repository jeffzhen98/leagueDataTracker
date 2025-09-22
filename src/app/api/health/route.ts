import { NextResponse } from "next/server";
import { prisma } from "../../lib/db";
export async function GET() {
  const now = await prisma.$queryRaw`SELECT NOW()`;
  return NextResponse.json({ ok: true, now });
}
