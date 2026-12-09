import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { calcFeeKobo, ensurePayTables, newReference, paystack, paystackConfigured } from "@/lib/pay";
import { AIRTIME, DATA, DISCOS, getVariations, EDU, PLANS, VERIFIABLE, verifyMeter, vtConfigured } from "@/lib/vtpass";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const RANGE = { airtime: [50, 50000], electricity: [500, 200000] } as const;

// GET ?service=mtn-data  -> plans;  GET ?service=ikeja-electric&meter=...&type=prepaid -> meter holder name
export async function GET(req: Request) {
  if (!vtConfigured()) return NextResponse.json({ ok: false, error: "Bills are not switched on yet." }, { status: 503 });
  const u = new URL(req.url);
  const service = u.searchParams.get("service") ?? "";
  if (service in PLANS && !u.searchParams.get("meter")) {
    const plans = await getVariations(service);
    return plans?.length ? NextResponse.json({ ok: true, plans }) : NextResponse.json({ ok: false, error: "Could not load plans." }, { status: 502 });
  }
  const v = await verifyMeter(service, u.searchParams.get("meter") ?? "", u.searchParams.get("type") ?? "");
  if (!v) return NextResponse.json({ ok: false, error: "Check the details." }, { status: 400 });
  return v.ok ? NextResponse.json({ ok: true, name: v.name }) : NextResponse.json({ ok: false, error: "Meter not found." }, { status: 404 });
}

export async function POST(req: Request) {
  if (!paystackConfigured() || !vtConfigured()) return NextResponse.json({ ok: false, error: "Bills are not switched on yet." }, { status: 503 });
  let b: { phone?: unknown; service?: unknown; target?: unknown; variation?: unknown; amount?: unknown; email?: unknown };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Bad request" }, { status: 400 }); }
  const service = typeof b.service === "string" ? b.service : "";
  const target = typeof b.target === "string" ? b.target.replace(/\s/g, "") : "";
  const phone = typeof b.phone === "string" ? b.phone.replace(/\s/g, "") : "";
  const variation = typeof b.variation === "string" ? b.variation : "";
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ ok: false, error: "Enter a valid email" }, { status: 400 });

  let amountNaira: number;
  let variationCode: string | null = null;
  const PHONE_RE = /^0[789][01]\d{8}$/;
  if ((service in AIRTIME || service in DATA || service === "waec" || service === "waec-registration") && !PHONE_RE.test(target)) return NextResponse.json({ ok: false, error: "Enter an 11-digit Nigerian phone number" }, { status: 400 });
  if (service in AIRTIME) {
    amountNaira = Number(b.amount);
    if (!Number.isFinite(amountNaira) || amountNaira < RANGE.airtime[0] || amountNaira > RANGE.airtime[1]) return NextResponse.json({ ok: false, error: `Airtime is ₦${RANGE.airtime[0]} to ₦${RANGE.airtime[1].toLocaleString("en-NG")}` }, { status: 400 });
  } else if (service in PLANS) {
    // Price comes from VTpass, never from the browser.
    if (service === "jamb" && !PHONE_RE.test(phone)) return NextResponse.json({ ok: false, error: "Enter the candidate's 11-digit phone number" }, { status: 400 });
    if (!(service in DATA) && !(service in EDU && service !== "jamb") && !/^\d{6,20}$/.test(target) && !(service === "spectranet" && /^0[789][01]\d{8}$/.test(target))) return NextResponse.json({ ok: false, error: "Check the smartcard, account or phone number" }, { status: 400 });
    const plan = (await getVariations(service))?.find((p) => p.code === variation);
    if (!plan) return NextResponse.json({ ok: false, error: "Pick a plan" }, { status: 400 });
    if (VERIFIABLE.has(service) && !(await verifyMeter(service, target, ""))?.ok) return NextResponse.json({ ok: false, error: "Could not verify that smartcard or account number" }, { status: 400 });
    amountNaira = plan.amount; variationCode = plan.code;
  } else if (service in DISCOS) {
    if (!["prepaid", "postpaid"].includes(variation)) return NextResponse.json({ ok: false, error: "Choose prepaid or postpaid" }, { status: 400 });
    amountNaira = Number(b.amount);
    if (!Number.isFinite(amountNaira) || amountNaira < RANGE.electricity[0] || amountNaira > RANGE.electricity[1]) return NextResponse.json({ ok: false, error: `Electricity is ₦${RANGE.electricity[0]} to ₦${RANGE.electricity[1].toLocaleString("en-NG")}` }, { status: 400 });
    const v = await verifyMeter(service, target, variation);
    if (!v?.ok) return NextResponse.json({ ok: false, error: "Could not verify that meter number" }, { status: 400 });
    variationCode = variation;
  } else return NextResponse.json({ ok: false, error: "Unknown service" }, { status: 400 });

  await ensurePayTables();
  const amountKobo = Math.round(amountNaira * 100);
  const feeKobo = calcFeeKobo(amountKobo);
  const totalKobo = amountKobo + feeKobo;
  const reference = newReference();
  await db.execute(sql`INSERT INTO pay_orders (reference, kind, service, target, contact_phone, variation, payer_email, amount_kobo, fee_kobo, total_kobo) VALUES (${reference}, 'bills', ${service}, ${target}, ${service === "jamb" ? phone : null}, ${variationCode}, ${email}, ${amountKobo}, ${feeKobo}, ${totalKobo})`);
  const origin = new URL(req.url).origin;
  const r = await paystack<{ authorization_url: string }>("/transaction/initialize", {
    method: "POST",
    body: { email, amount: totalKobo, currency: "NGN", reference, callback_url: `${origin}/pay/done?ref=${reference}`, metadata: { kind: "bills", service } },
  });
  if (!r.ok || !r.data?.authorization_url) {
    await db.execute(sql`UPDATE pay_orders SET status='failed' WHERE reference=${reference}`);
    return NextResponse.json({ ok: false, error: "Could not start the payment. Try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, url: r.data.authorization_url, reference });
}
