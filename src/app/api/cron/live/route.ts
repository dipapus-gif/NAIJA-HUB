import { NextResponse } from "next/server";
import { refreshFx, sameSecret } from "@/lib/live";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Called by the Vercel cron (daily). Vercel sends "Authorization: Bearer <CRON_SECRET>".
export async function GET(req: Request) {
  const auth = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? null;
  if (!sameSecret(auth, process.env.CRON_SECRET)) return NextResponse.json({ ok: false }, { status: 401 });
  const fx = await refreshFx();
  return NextResponse.json({ ok: true, fxUpdated: fx });
}
