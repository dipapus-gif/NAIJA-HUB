import { NextResponse } from "next/server";
import { listLive, sameSecret, updateManual } from "@/lib/live";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const ok = (req: Request) => sameSecret(req.headers.get("x-admin-token"), process.env.ADMIN_TOKEN);

export async function GET(req: Request) {
  if (!ok(req)) return NextResponse.json({ ok: false }, { status: 401 });
  return NextResponse.json({ ok: true, rows: await listLive() });
}

export async function POST(req: Request) {
  if (!ok(req)) return NextResponse.json({ ok: false }, { status: 401 });
  let b: { key?: unknown; value?: unknown; as_at?: unknown; source_label?: unknown; source_url?: unknown };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Bad JSON" }, { status: 400 }); }
  const value = Number(b.value);
  const asAt = typeof b.as_at === "string" ? b.as_at : "";
  if (typeof b.key !== "string" || !Number.isFinite(value) || value <= 0 || value > 1e9 || !/^\d{4}-\d{2}-\d{2}/.test(asAt) || isNaN(Date.parse(asAt)))
    return NextResponse.json({ ok: false, error: "Check the value and date" }, { status: 400 });
  const sl = typeof b.source_label === "string" && b.source_label.trim() ? b.source_label.trim().slice(0, 120) : undefined;
  const su = typeof b.source_url === "string" && /^https:\/\//.test(b.source_url) ? b.source_url.slice(0, 500) : undefined;
  const done = await updateManual(b.key, value, asAt, sl, su);
  return NextResponse.json({ ok: done, error: done ? undefined : "Unknown or automatic item" }, { status: done ? 200 : 404 });
}
