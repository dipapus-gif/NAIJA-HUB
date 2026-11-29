import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { ensurePayTables, markPaid, naira, paystack } from "@/lib/pay";
import { fulfil, requery } from "@/lib/vtpass";
import { settleAjo } from "@/lib/ajoPay";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: Request) {
  const ref = new URL(req.url).searchParams.get("ref") ?? "";
  if (!/^NH[A-F0-9]{20}$/.test(ref)) return NextResponse.json({ ok: false }, { status: 400 });
  await ensurePayTables();
  const q = () => db.execute(sql`SELECT o.status, o.amount_kobo, o.fee_kobo, o.total_kobo, o.kind, o.service, o.fulfil_status, o.token, b.name FROM pay_orders o LEFT JOIN pay_businesses b ON b.code=o.business_code WHERE o.reference=${ref}`);
  let r = await q();
  let o = r.rows[0] as { status: string; amount_kobo: string; fee_kobo: string; total_kobo: string; kind: string; service: string | null; fulfil_status: string; token: string | null; name: string | null } | undefined;
  if (!o) return NextResponse.json({ ok: false }, { status: 404 });
  if (o.status === "pending") {
    // The webhook may be a few seconds late: ask Paystack directly.
    const v = await paystack<{ status: string; amount: number; currency: string; id: number }>(`/transaction/verify/${ref}`);
    if (v.ok && v.data?.status === "success") {
      await markPaid(ref, v.data.amount, v.data.currency, String(v.data.id));
      r = await q();
      o = r.rows[0] as typeof o;
    }
  }
  if (o!.status === "paid" && o!.kind === "ajo") await settleAjo(ref);
  if (o!.status === "paid" && o!.kind === "bills") {
    if (o!.fulfil_status === "none") await fulfil(ref); else if (o!.fulfil_status === "processing") await requery(ref);
    r = await q();
    o = r.rows[0] as typeof o;
  }
  return NextResponse.json({ ok: true, kind: o!.kind, service: o!.service, delivery: o!.fulfil_status, token: o!.token, status: o!.status, business: o!.name, amount: naira(Number(o!.amount_kobo)), fee: naira(Number(o!.fee_kobo)), total: naira(Number(o!.total_kobo)) });
}
