import { sql } from "drizzle-orm";
import { db } from "@/db";
import { ensureAjoTables } from "@/lib/ajo";
import { ensurePayTables } from "@/lib/pay";

/**
 * Direct (non-custodial) Ajo payments. A member pays through Paystack and the money is split straight to the
 * current collector's own verified bank account. Naija Hub never holds the pot; it only takes its fee.
 */
let ready = false;
export async function ensureAjoPayColumns() {
  if (ready) return;
  await ensureAjoTables();
  await ensurePayTables();
  await db.execute(sql`ALTER TABLE ajo_members ADD COLUMN IF NOT EXISTS subaccount_code TEXT`);
  await db.execute(sql`ALTER TABLE ajo_members ADD COLUMN IF NOT EXISTS verified_name TEXT`);
  await db.execute(sql`ALTER TABLE ajo_members ADD COLUMN IF NOT EXISTS bank_code TEXT`);
  await db.execute(sql`ALTER TABLE pay_orders ADD COLUMN IF NOT EXISTS ajo_circle INTEGER`);
  await db.execute(sql`ALTER TABLE pay_orders ADD COLUMN IF NOT EXISTS ajo_round INTEGER`);
  await db.execute(sql`ALTER TABLE pay_orders ADD COLUMN IF NOT EXISTS ajo_member INTEGER`);
  await db.execute(sql`ALTER TABLE pay_orders ADD COLUMN IF NOT EXISTS ajo_collector INTEGER`);
  ready = true;
}

type Row = Record<string, unknown>;

/** Record a verified Paystack payment against the circle, and move to the next round once everyone has paid directly. Idempotent. */
export async function settleAjo(reference: string) {
  await ensureAjoPayColumns();
  const o = (await db.execute(sql`SELECT ajo_circle, ajo_round, ajo_member, ajo_collector FROM pay_orders WHERE reference=${reference} AND kind='ajo' AND status='paid'`)).rows[0] as Row | undefined;
  if (!o) return;
  const circle = Number(o.ajo_circle);
  await db.transaction(async (tx) => {
    const c = (await tx.execute(sql`SELECT round, amount_ngn FROM ajo_circles WHERE id=${circle} FOR UPDATE`)).rows[0] as Row | undefined;
    if (!c) return;
    const rnd = Number(c.round);
    const members = (await tx.execute(sql`SELECT id FROM ajo_members WHERE circle_id=${circle} ORDER BY position`)).rows as Row[];
    if (members.length < 2 || Number(o.ajo_round) !== rnd) return;
    const collector = Number(members[rnd % members.length].id);
    if (Number(o.ajo_collector) !== collector) return; // the order of turns changed after payment: needs a human to review
    await tx.execute(sql`
      INSERT INTO ajo_payments (circle_id, round, member_id, amount_ngn, reference, status, confirmed_at)
      VALUES (${circle}, ${rnd}, ${Number(o.ajo_member)}, ${Number(c.amount_ngn)}, ${reference}, 'CONFIRMED', NOW())
      ON CONFLICT (circle_id, round, member_id) DO UPDATE SET reference=EXCLUDED.reference, status='CONFIRMED', confirmed_at=NOW()`);
    const pays = (await tx.execute(sql`SELECT member_id, reference, status FROM ajo_payments WHERE circle_id=${circle} AND round=${rnd}`)).rows as Row[];
    const allDirect = members.filter((m) => Number(m.id) !== collector).every((m) => pays.some((p) => Number(p.member_id) === Number(m.id) && p.status === "CONFIRMED" && /^NH[A-F0-9]{20}$/.test(String(p.reference))));
    if (!allDirect) return; // someone paid by manual transfer: the organiser finishes the round as before
    await tx.execute(sql`
      INSERT INTO ajo_payments (circle_id, round, member_id, amount_ngn, reference, status, confirmed_at)
      VALUES (${circle}, ${rnd}, ${collector}, ${Number(c.amount_ngn)}, 'collector', 'CONFIRMED', NOW())
      ON CONFLICT (circle_id, round, member_id) DO NOTHING`);
    const ins = await tx.execute(sql`
      INSERT INTO ajo_payouts (circle_id, round, member_id, amount_ngn, reference)
      VALUES (${circle}, ${rnd}, ${collector}, ${Number(c.amount_ngn) * members.length}, 'Paid directly to collector via Paystack')
      ON CONFLICT (circle_id, round) DO NOTHING RETURNING id`);
    if (ins.rows.length) {
      const next = rnd + 1;
      await tx.execute(sql`UPDATE ajo_circles SET round=${next}, status=${next >= members.length ? "COMPLETED" : "ACTIVE"} WHERE id=${circle}`);
    }
  });
}
