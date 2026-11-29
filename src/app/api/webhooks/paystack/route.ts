import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { ensurePaymentTables } from "@/lib/payments";
import { markPaid, verifyPaystack } from "@/lib/pay";
import { fulfil } from "@/lib/vtpass";
import { settleAjo } from "@/lib/ajoPay";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({ ok: true, endpoint: "paystack-webhook", secretKeyConfigured: !!process.env.PAYSTACK_SECRET_KEY });
}

export async function POST(req: Request) {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) return NextResponse.json({ ok: false, error: "Not configured" }, { status: 503 });
  const raw = await req.text();
  if (raw.length > 200_000) return NextResponse.json({ ok: false }, { status: 413 });
  if (!verifyPaystack(raw, req.headers.get("x-paystack-signature"), key)) return NextResponse.json({ ok: false, error: "Bad signature" }, { status: 401 });

  let ev: { event?: string; data?: { id?: number; reference?: string; amount?: number; currency?: string; status?: string } };
  try { ev = JSON.parse(raw); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const d = ev.data ?? {};
  try {
    await ensurePaymentTables();
    await db.execute(sql`
      INSERT INTO payment_events (provider, event_key, event, reference, amount, currency, status, payload)
      VALUES ('paystack', ${`paystack:${ev.event}:${d.id ?? d.reference}`}, ${String(ev.event ?? "")}, ${d.reference ?? null}, ${d.amount != null ? String(d.amount) : null}, ${d.currency ?? null}, ${d.status ?? null}, ${raw}::jsonb)
      ON CONFLICT (event_key) DO NOTHING`);
    if (ev.event === "charge.success" && d.reference && typeof d.amount === "number") {
      await markPaid(d.reference, d.amount, d.currency ?? "", d.id != null ? String(d.id) : null);
      await fulfil(d.reference);
      await settleAjo(d.reference);
    }
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 }); // Paystack will retry
  }
  return NextResponse.json({ ok: true });
}
