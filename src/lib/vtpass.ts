import { sql } from "drizzle-orm";
import { db } from "@/db";
import { ensurePayTables } from "@/lib/pay";

/**
 * Bills fulfilment through VTpass. Paystack collects the money; VTpass delivers airtime, data and electricity from our VTpass wallet.
 * VTpass allow-lists server IPs (code 027), so VTPASS_PROXY_URL may be needed on Vercel. See the notes in the admin page.
 */
export const vtConfigured = () => !!(process.env.VTPASS_API_KEY && process.env.VTPASS_PUBLIC_KEY && process.env.VTPASS_SECRET_KEY);
const base = () => (process.env.VTPASS_BASE_URL ?? "https://sandbox.vtpass.com/api").replace(/\/$/, "");

import { AIRTIME, DATA, DISCOS, EDU, INTERNET, PLANS, TV, VERIFIABLE } from "@/lib/vtpass.names";
export { AIRTIME, DATA, DISCOS, EDU, INTERNET, PLANS, TV, VERIFIABLE };

type VtRes = { code?: string; response_description?: string; content?: { transactions?: { status?: string; transactionId?: string }; Customer_Name?: string; error?: string; varations?: unknown; variations?: unknown }; purchased_code?: string; token?: string; Token?: string };

async function vt(path: string, method: "GET" | "POST", body?: Record<string, string | number>): Promise<VtRes | null> {
  const h: Record<string, string> = { "api-key": process.env.VTPASS_API_KEY ?? "", "content-type": "application/json" };
  if (method === "GET") h["public-key"] = process.env.VTPASS_PUBLIC_KEY ?? ""; else h["secret-key"] = process.env.VTPASS_SECRET_KEY ?? "";
  try {
    const r = await fetch(base() + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined, cache: "no-store", signal: AbortSignal.timeout(25000) });
    return (await r.json()) as VtRes;
  } catch { return null; }
}

export async function getVariations(serviceID: string) {
  if (!(serviceID in PLANS)) return null;
  const r = await vt(`/service-variations?serviceID=${serviceID}`, "GET");
  const list = ((r?.content?.variations ?? r?.content?.varations) as { variation_code: string; name: string; variation_amount: string }[] | undefined) ?? [];
  return list.map((v) => ({ code: v.variation_code, name: v.name, amount: Number(v.variation_amount) })).filter((v) => v.code && Number.isFinite(v.amount) && v.amount > 0);
}

export async function verifyMeter(serviceID: string, meter: string, type: string) {
  const isDisco = serviceID in DISCOS;
  if (!isDisco && !VERIFIABLE.has(serviceID)) return null;
  if (!/^\d{6,20}$/.test(meter)) return null;
  if (isDisco && !["prepaid", "postpaid"].includes(type)) return null;
  const r = await vt("/merchant-verify", "POST", isDisco ? { serviceID, billersCode: meter, type } : { serviceID, billersCode: meter });
  if (r?.code !== "000" || r.content?.error || !r.content?.Customer_Name) return { ok: false as const };
  return { ok: true as const, name: r.content.Customer_Name };
}

function lagosStamp() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return `${p.year}${p.month}${p.day}${p.hour}${p.minute}`;
}

function readToken(r: VtRes) { return r.purchased_code ?? r.token ?? r.Token ?? null; }

/** Decide an order's fulfilment state from a VTpass reply. Anything unclear stays "processing" and is requeried, never refunded blindly. */
function classify(r: VtRes | null): "delivered" | "failed" | "processing" {
  if (!r) return "processing";
  const st = r.content?.transactions?.status;
  if (r.code === "000" && st === "delivered") return "delivered";
  if (r.code === "000" && (st === "failed" || st === "reversed")) return "failed";
  if (["091", "016", "018", "010", "011", "012", "013", "017", "034", "035", "040"].includes(r.code ?? "")) return "failed";
  return "processing";
}

async function save(reference: string, state: string, r: VtRes | null) {
  const token = r ? readToken(r) : null;
  await db.execute(sql`UPDATE pay_orders SET fulfil_status=${state}, token=COALESCE(${token}, token) WHERE reference=${reference}`);
}

/** Deliver a paid bills order exactly once. Safe to call from the webhook and the status page at the same time. */
export async function fulfil(reference: string) {
  await ensurePayTables();
  if (!vtConfigured()) return;
  const claimed = await db.execute(sql`
    UPDATE pay_orders SET fulfil_status='vending', request_id=${lagosStamp() + reference}
    WHERE reference=${reference} AND status='paid' AND kind='bills' AND fulfil_status='none'
    RETURNING service, target, variation, amount_kobo, request_id, contact_phone`);
  const o = claimed.rows[0] as { service: string; target: string; variation: string | null; amount_kobo: string; request_id: string; contact_phone: string | null } | undefined;
  if (!o) return;
  const amount = Number(o.amount_kobo) / 100;
  const body: Record<string, string | number> = { request_id: o.request_id, serviceID: o.service, amount, phone: o.contact_phone ?? (process.env.VTPASS_CONTACT_PHONE && !(o.service in AIRTIME || o.service in DATA || o.service in EDU) ? process.env.VTPASS_CONTACT_PHONE : o.target), billersCode: o.target };
  if (o.service in PLANS) body.variation_code = o.variation ?? "";
  if (o.service === "dstv" || o.service === "gotv") body.subscription_type = "change";
  if (o.service in DISCOS) body.variation_code = o.variation ?? "prepaid";
  const r = await vt("/pay", "POST", body);
  await save(reference, classify(r), r);
}

/** For orders stuck in processing: ask VTpass what happened. */
export async function requery(reference: string) {
  const q = await db.execute(sql`SELECT request_id FROM pay_orders WHERE reference=${reference} AND kind='bills' AND fulfil_status IN ('processing','vending')`);
  const id = (q.rows[0] as { request_id?: string } | undefined)?.request_id;
  if (!id || !vtConfigured()) return;
  const r = await vt("/requery", "POST", { request_id: id });
  const c = classify(r);
  if (c !== "processing") await save(reference, c, r);
}
