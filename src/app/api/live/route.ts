import { NextResponse } from "next/server";
import { listLive, refreshIfStale } from "@/lib/live";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Public: current prices and rates with their source and the date they refer to.
export async function GET() {
  try {
    await refreshIfStale();
    const rows = await listLive();
    return NextResponse.json({ ok: true, rows }, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" } });
  } catch {
    return NextResponse.json({ ok: false, rows: [] }, { status: 200 });
  }
}
