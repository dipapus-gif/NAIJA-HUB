import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const revalidate = 3600;

const WANT = ["USD", "GBP", "EUR", "CAD"] as const;

// Mid-market rates for showing foreign-currency estimates. Payments are still taken in naira.
export async function GET() {
  try {
    const r = await fetch("https://open.er-api.com/v6/latest/NGN", { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
    const j = (await r.json()) as { result?: string; rates?: Record<string, number>; time_last_update_utc?: string };
    if (j.result !== "success" || !j.rates) throw new Error("bad");
    const rates: Record<string, number> = {};
    for (const c of WANT) { const v = j.rates[c]; if (typeof v === "number" && v > 0 && v < 1) rates[c] = v; }
    if (!Object.keys(rates).length) throw new Error("none");
    return NextResponse.json({ ok: true, rates, asOf: j.time_last_update_utc ?? null }, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
  } catch {
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
