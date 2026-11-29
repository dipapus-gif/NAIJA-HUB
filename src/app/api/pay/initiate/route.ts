import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { calcFeeKobo, ensurePayTables, LIMITS, newReference, paystack, paystackConfigured } from "@/lib/pay";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Start a payment to a registered business. The payer pays amount + our commission; the business gets the amount.
export async function POST(req: Request) {
  if (!paystackConfigured()) return NextResponse.json({ ok: false, error: "Payments are not switched on yet." }, { status: 503 });
  let b: { code?: unknown; amount?: unknown; email?: unknown };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Bad request" }, { status: 400 }); }
  const code = typeof b.code === "string" ? b.code.trim() : "";
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  const nairaAmt = Number(b.amount);
  if (!/^[a-f0-9]{8}$/.test(code)) return NextResponse.json({ ok: false, error: "Unknown business" }, { status: 400 });
  if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ ok: false, error: "Enter a valid email" }, { status: 400 });
  if (!Number.isFinite(nairaAmt) || nairaAmt < LIMITS.minNaira || nairaAmt > LIMITS.maxNaira)
    return NextResponse.json({ ok: false, error: `Amount must be between ₦${LIMITS.minNaira.toLocaleString("en-NG")} and ₦${LIMITS.maxNaira.toLocaleString("en-NG")}` }, { status: 400 });

  await ensurePayTables();
  const biz = await db.execute(sql`SELECT name, subaccount_code FROM pay_businesses WHERE code=${code} AND active`);
  const row = biz.rows[0] as { name: string; subaccount_code: string } | undefined;
  if (!row) return NextResponse.json({ ok: false, error: "Unknown business" }, { status: 404 });

  const amountKobo = Math.round(nairaAmt * 100);
  const feeKobo = calcFeeKobo(amountKobo);
  const totalKobo = amountKobo + feeKobo;
  const reference = newReference();
  await db.execute(sql`INSERT INTO pay_orders (reference, kind, business_code, payer_email, amount_kobo, fee_kobo, total_kobo) VALUES (${reference}, 'business', ${code}, ${email}, ${amountKobo}, ${feeKobo}, ${totalKobo})`);

  const origin = new URL(req.url).origin;
  const r = await paystack<{ authorization_url: string }>("/transaction/initialize", {
    method: "POST",
    body: { email, amount: totalKobo, currency: "NGN", reference, callback_url: `${origin}/pay/done?ref=${reference}`, subaccount: row.subaccount_code, transaction_charge: feeKobo, bearer: "account", metadata: { business: code, kind: "business" } },
  });
  if (!r.ok || !r.data?.authorization_url) {
    await db.execute(sql`UPDATE pay_orders SET status='failed' WHERE reference=${reference}`);
    return NextResponse.json({ ok: false, error: "Could not start the payment. Try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, url: r.data.authorization_url, reference });
}
