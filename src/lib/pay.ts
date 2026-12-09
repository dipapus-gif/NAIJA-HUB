import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { sql } from "drizzle-orm";
import { db } from "@/db";

/** Commission model: a percentage of the amount, with a minimum and a cap. Change with env vars, no code edit. */
export const COMMISSION = {
  percent: Number(process.env.COMMISSION_PERCENT ?? 2),
  minKobo: Number(process.env.COMMISSION_MIN_NAIRA ?? 100) * 100,
  maxKobo: Number(process.env.COMMISSION_MAX_NAIRA ?? 2000) * 100,
};
export const LIMITS = { minNaira: 100, maxNaira: Number(process.env.PAY_MAX_NAIRA ?? 500000) };

export function calcFeeKobo(amountKobo: number) {
  const raw = Math.round((amountKobo * COMMISSION.percent) / 100);
  return Math.min(COMMISSION.maxKobo, Math.max(COMMISSION.minKobo, raw));
}

let ready = false;
export async function ensurePayTables() {
  if (ready) return;
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS pay_businesses (
      code TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      subaccount_code TEXT NOT NULL,
      account_name TEXT,
      bank_code TEXT,
      account_last4 TEXT,
      active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS pay_orders (
      id SERIAL PRIMARY KEY,
      reference TEXT NOT NULL UNIQUE,
      kind TEXT NOT NULL,
      business_code TEXT,
      payer_email TEXT NOT NULL,
      amount_kobo BIGINT NOT NULL,
      fee_kobo BIGINT NOT NULL,
      total_kobo BIGINT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      paystack_id TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      paid_at TIMESTAMPTZ
    );
  `);
  await db.execute(sql`ALTER TABLE pay_orders ADD COLUMN IF NOT EXISTS service TEXT`);
  await db.execute(sql`ALTER TABLE pay_orders ADD COLUMN IF NOT EXISTS fulfil_status TEXT NOT NULL DEFAULT 'none'`);
  await db.execute(sql`ALTER TABLE pay_orders ADD COLUMN IF NOT EXISTS request_id TEXT`);
  await db.execute(sql`ALTER TABLE pay_orders ADD COLUMN IF NOT EXISTS target TEXT`);
  await db.execute(sql`ALTER TABLE pay_orders ADD COLUMN IF NOT EXISTS variation TEXT`);
  await db.execute(sql`ALTER TABLE pay_orders ADD COLUMN IF NOT EXISTS token TEXT`);
  await db.execute(sql`ALTER TABLE pay_orders ADD COLUMN IF NOT EXISTS contact_phone TEXT`);
  ready = true;
}

export const paystackConfigured = () => !!process.env.PAYSTACK_SECRET_KEY;

export async function paystack<T = unknown>(path: string, init?: { method?: string; body?: unknown }): Promise<{ ok: boolean; status: number; data?: T; message?: string }> {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) return { ok: false, status: 503, message: "Payments are not configured" };
  try {
    const r = await fetch(`https://api.paystack.co${path}`, {
      method: init?.method ?? "GET",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: init?.body ? JSON.stringify(init.body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const j = (await r.json().catch(() => ({}))) as { status?: boolean; message?: string; data?: T };
    return { ok: r.ok && j.status !== false, status: r.status, data: j.data, message: j.message };
  } catch {
    return { ok: false, status: 502, message: "Could not reach Paystack" };
  }
}

export const newReference = () => "NH" + randomBytes(10).toString("hex").toUpperCase();
export const newCode = () => randomBytes(4).toString("hex");

/** Paystack signs the raw body with HMAC-SHA512 (hex) using your secret key. */
export function verifyPaystack(raw: string, header: string | null, key: string) {
  if (!header) return false;
  const expected = createHmac("sha512", key).update(raw).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(header.trim().toLowerCase());
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Mark an order paid only if it is still pending and the amount matches exactly. */
export async function markPaid(reference: string, paidKobo: number, currency: string, paystackId: string | null) {
  await ensurePayTables();
  if (currency !== "NGN") return "bad_currency";
  const ok = await db.execute(sql`
    UPDATE pay_orders SET status='paid', paid_at=NOW(), paystack_id=${paystackId}
    WHERE reference=${reference} AND status='pending' AND total_kobo=${paidKobo} RETURNING id`);
  if (ok.rows.length) return "paid";
  const bad = await db.execute(sql`
    UPDATE pay_orders SET status='amount_mismatch', paystack_id=${paystackId}
    WHERE reference=${reference} AND status='pending' AND total_kobo<>${paidKobo} RETURNING id`);
  return bad.rows.length ? "amount_mismatch" : "ignored";
}

export const naira = (kobo: number) => kobo / 100;
