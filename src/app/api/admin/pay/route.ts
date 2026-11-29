import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { sameSecret } from "@/lib/live";
import { COMMISSION, ensurePayTables, newCode, paystack } from "@/lib/pay";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const authed = (req: Request) => sameSecret(req.headers.get("x-admin-token"), process.env.ADMIN_TOKEN);

export async function GET(req: Request) {
  if (!authed(req)) return NextResponse.json({ ok: false }, { status: 401 });
  await ensurePayTables();
  const what = new URL(req.url).searchParams.get("what");
  if (what === "banks") {
    const r = await paystack<{ name: string; code: string }[]>("/bank?country=nigeria&perPage=200");
    return NextResponse.json({ ok: r.ok, error: r.message, banks: (r.data ?? []).map((x) => ({ name: x.name, code: x.code })) });
  }
  const biz = await db.execute(sql`SELECT code,name,account_name,account_last4,active,created_at FROM pay_businesses ORDER BY created_at DESC`);
  const sum = await db.execute(sql`SELECT COUNT(*)::int AS n, COALESCE(SUM(amount_kobo),0) AS vol, COALESCE(SUM(fee_kobo),0) AS fees FROM pay_orders WHERE status='paid'`);
  const s = sum.rows[0] as { n: number; vol: string; fees: string };
  const recent = await db.execute(sql`SELECT reference,status,amount_kobo,fee_kobo,created_at FROM pay_orders ORDER BY id DESC LIMIT 20`);
  return NextResponse.json({
    ok: true, configured: !!process.env.PAYSTACK_SECRET_KEY, commission: COMMISSION,
    businesses: biz.rows, paid: { count: s.n, volumeNaira: Number(s.vol) / 100, commissionNaira: Number(s.fees) / 100 }, recent: recent.rows,
  });
}

// Onboard a business: check the bank account name, create a Paystack subaccount, return the payment link code.
export async function POST(req: Request) {
  if (!authed(req)) return NextResponse.json({ ok: false }, { status: 401 });
  let b: { name?: unknown; bank_code?: unknown; account_number?: unknown };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Bad request" }, { status: 400 }); }
  const name = typeof b.name === "string" ? b.name.trim().slice(0, 80) : "";
  const bank = typeof b.bank_code === "string" ? b.bank_code.trim() : "";
  const acct = typeof b.account_number === "string" ? b.account_number.trim() : "";
  if (!name || !/^\d{2,6}$/.test(bank) || !/^\d{10}$/.test(acct)) return NextResponse.json({ ok: false, error: "Check the name, bank and 10-digit account number" }, { status: 400 });
  await ensurePayTables();
  const res = await paystack<{ account_name: string }>(`/bank/resolve?account_number=${acct}&bank_code=${bank}`);
  if (!res.ok || !res.data?.account_name) return NextResponse.json({ ok: false, error: res.message ?? "Could not verify that account" }, { status: 400 });
  const sub = await paystack<{ subaccount_code: string }>("/subaccount", { method: "POST", body: { business_name: name, settlement_bank: bank, account_number: acct, percentage_charge: 0 } });
  if (!sub.ok || !sub.data?.subaccount_code) return NextResponse.json({ ok: false, error: sub.message ?? "Paystack refused the subaccount" }, { status: 502 });
  const code = newCode();
  await db.execute(sql`INSERT INTO pay_businesses (code,name,subaccount_code,account_name,bank_code,account_last4) VALUES (${code},${name},${sub.data.subaccount_code},${res.data.account_name},${bank},${acct.slice(-4)})`);
  return NextResponse.json({ ok: true, code, accountName: res.data.account_name });
}
