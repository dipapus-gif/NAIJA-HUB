import { createHash, timingSafeEqual } from "node:crypto";
import { sql } from "drizzle-orm";
import { db } from "@/db";

export type LiveRow = {
  key: string; label: string; value: number; unit: string;
  source_label: string; source_url: string | null;
  as_at: string; mode: "auto" | "manual"; updated_at: string;
};

const WN = "https://www.withinnigeria.com/2026/11/27/dollar-to-naira-today-november-27-2026-nfem-cbn-and-black-market-rates-as-gap-widens-to-%E2%82%A665/";
const LG = "https://www.legit.ng/business-economy/energy/1742312-again-dangote-slashes-petrol-price-nnpc-other-filling-stations-reduce-rates/";
const RICE = "https://www.legit.ng/business-economy/economy/1739140-rice-dealers-announce-prices-50kg-bag/";
const BAND = "https://www.billsguide.ng/electricity-rates/ikedc";

// Starting values from public sources, checked 28 Nov 2026. Kept up to date by hand on /admin/prices, except fx_mid which refreshes itself.
const SEED: [string, string, number, string, string, string | null, string][] = [
  ["fx_mid", "Dollar rate, mid-market (auto)", 0, "per dollar", "ExchangeRate-API (mid-market rate)", "https://www.exchangerate-api.com", "2026-11-26"],
  ["fx_nfem", "Dollar rate, official NFEM", 1387.89, "per dollar", "WithinNigeria, 27 Nov 2026", WN, "2026-11-26"],
  ["fx_street", "Dollar rate, street", 1452, "per dollar", "WithinNigeria, 27 Nov 2026", WN, "2026-11-26"],
  ["petrol_nnpc_abuja", "Petrol, NNPC Abuja pump", 1325, "per litre", "Legit.ng, 19 Nov 2026", LG, "2026-11-19"],
  ["petrol_dangote", "Petrol, Dangote ex-depot", 1105, "per litre", "Legit.ng, 19 Nov 2026", LG, "2026-11-19"],
  ["rice_local", "Rice 50 kg, Lagos, Nigerian-made", 51285.71, "per 50 kg bag", "Legit.ng, week 4 Oct 2026", RICE, "2026-10-30"],
  ["rice_imported", "Rice 50 kg, Lagos, imported long-grain", 53375, "per 50 kg bag", "Legit.ng, week 4 Oct 2026", RICE, "2026-10-30"],
  ["band_a_ikedc", "Electricity, Band A, Ikeja Electric", 209.5, "per kWh", "BillsGuide.ng (effective 7 Dec 2025)", BAND, "2025-12-07"],
];

let ready = false;
export async function ensureLive() {
  if (ready) return;
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS live_values (
      key TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      value NUMERIC,
      unit TEXT NOT NULL,
      source_label TEXT NOT NULL,
      source_url TEXT,
      as_at TIMESTAMPTZ NOT NULL,
      mode TEXT NOT NULL DEFAULT 'manual',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  for (const [k, label, v, unit, sl, su, at] of SEED) {
    await db.execute(sql`
      INSERT INTO live_values (key, label, value, unit, source_label, source_url, as_at, mode)
      VALUES (${k}, ${label}, ${v === 0 ? null : v}, ${unit}, ${sl}, ${su}, ${at}, ${k === "fx_mid" ? "auto" : "manual"})
      ON CONFLICT (key) DO NOTHING;
    `);
  }
  ready = true;
}

export async function listLive(): Promise<LiveRow[]> {
  await ensureLive();
  const r = await db.execute(sql`SELECT key,label,value,unit,source_label,source_url,as_at,mode,updated_at FROM live_values WHERE value IS NOT NULL ORDER BY key`);
  const order = SEED.map((s) => s[0]);
  return (r.rows as Record<string, unknown>[])
    .map((x) => ({
      key: String(x.key), label: String(x.label), value: Number(x.value), unit: String(x.unit),
      source_label: String(x.source_label), source_url: x.source_url ? String(x.source_url) : null,
      as_at: new Date(x.as_at as string).toISOString(), mode: (x.mode === "auto" ? "auto" : "manual") as "auto" | "manual",
      updated_at: new Date(x.updated_at as string).toISOString(),
    }))
    .sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
}

/** Pull the mid-market naira rate. Returns true if a fresh value was stored. */
export async function refreshFx(): Promise<boolean> {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", { cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (!res.ok) return false;
    const j = (await res.json()) as { result?: string; rates?: Record<string, number>; time_last_update_unix?: number };
    const ngn = j.rates?.NGN;
    if (j.result !== "success" || typeof ngn !== "number" || ngn < 300 || ngn > 10000) return false; // sanity range
    const at = new Date((j.time_last_update_unix ?? Date.now() / 1000) * 1000).toISOString();
    await ensureLive();
    await db.execute(sql`UPDATE live_values SET value=${ngn}, as_at=${at}, updated_at=NOW() WHERE key='fx_mid'`);
    return true;
  } catch {
    return false;
  }
}

/** Refresh the automatic value if it is empty or older than maxAgeMs. */
export async function refreshIfStale(maxAgeMs = 3 * 3600_000) {
  await ensureLive();
  const r = await db.execute(sql`SELECT value, updated_at FROM live_values WHERE key='fx_mid'`);
  const row = r.rows[0] as { value: unknown; updated_at: string } | undefined;
  const stale = !row || row.value == null || Date.now() - new Date(row.updated_at).getTime() > maxAgeMs;
  if (stale) await refreshFx();
}

export async function updateManual(key: string, value: number, asAt: string, sourceLabel?: string, sourceUrl?: string) {
  await ensureLive();
  const r = await db.execute(sql`
    UPDATE live_values SET value=${value}, as_at=${asAt}, updated_at=NOW(),
      source_label=COALESCE(${sourceLabel ?? null}, source_label), source_url=COALESCE(${sourceUrl ?? null}, source_url)
    WHERE key=${key} AND mode='manual' RETURNING key`);
  return r.rows.length > 0;
}

function digest(s: string) { return createHash("sha256").update(s).digest(); }
export function sameSecret(given: string | null, expected: string | undefined) {
  if (!given || !expected) return false;
  return timingSafeEqual(digest(given), digest(expected));
}
