"use client";

import { useEffect, useState } from "react";
import { AIRTIME, DATA, DISCOS, EDU, INTERNET, TV, VERIFIABLE } from "@/lib/vtpass.names";

export type BillKind = "airtime" | "data" | "electricity" | "tv" | "internet" | "exams";
type Plan = { code: string; name: string; amount: number };
const f = (n: number) => "₦" + n.toLocaleString("en-NG", { maximumFractionDigits: 2 });
const LISTS: Record<BillKind, Record<string, string>> = { airtime: AIRTIME, data: DATA, electricity: DISCOS, tv: TV, internet: INTERNET, exams: EDU };
/** Provider site icons (loaded from Google's icon service). Only providers whose official domain is well known; others show no icon. */
const DOMAINS: Record<string, string> = { mtn: "mtn.ng", "mtn-data": "mtn.ng", airtel: "airtel.com.ng", "airtel-data": "airtel.com.ng", dstv: "dstv.com", gotv: "gotvafrica.com", startimes: "startimestv.com", glo: "gloworld.com", "glo-data": "gloworld.com", etisalat: "9mobile.com.ng", "etisalat-data": "9mobile.com.ng", spectranet: "spectranet.com.ng", "smile-direct": "smile.com.ng" };
const TITLE: Record<BillKind, string> = { airtime: "Airtime", data: "Data", electricity: "Electricity", tv: "TV subscription", internet: "Internet", exams: "School & exam fees" };

function BrandIcon({ domain }: { domain: string }) {
  const [bad, setBad] = useState(false);
  if (bad) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`} alt="" width={28} height={28} referrerPolicy="no-referrer" onError={() => setBad(true)} className="w-7 h-7 rounded-md bg-white p-0.5 shrink-0" />;
}

export function PayBills({ kind, percent, minNaira, maxNaira, enabled }: { kind: BillKind; percent: number; minNaira: number; maxNaira: number; enabled: boolean }) {
  const list = LISTS[kind];
  const [service, setService] = useState(Object.keys(list)[0]);
  const [target, setTarget] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("prepaid");
  const [plans, setPlans] = useState<Plan[]>([]);
  const [plan, setPlan] = useState("");
  const [holder, setHolder] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const picksPlan = kind === "data" || kind === "tv" || kind === "internet" || kind === "exams";
  const needsCheck = kind === "electricity" || VERIFIABLE.has(service);
  useEffect(() => { setService(Object.keys(LISTS[kind])[0]); setTarget(""); setAmount(""); setHolder(""); setMsg(""); }, [kind]);
  useEffect(() => {
    setPlans([]); setPlan(""); setHolder("");
    if (!picksPlan || !enabled) return;
    fetch(`/api/pay/bills?service=${service}`).then((r) => r.json()).then((j: { ok: boolean; plans?: Plan[] }) => j.ok && setPlans(j.plans ?? [])).catch(() => {});
  }, [picksPlan, service, enabled]);

  const base = picksPlan ? plans.find((p) => p.code === plan)?.amount ?? 0 : Number(amount);
  const valid = Number.isFinite(base) && base > 0;
  const fee = valid ? Math.min(maxNaira, Math.max(minNaira, Math.round(base * percent) / 100)) : 0;
  const targetLabel = kind === "electricity" ? "Meter number" : kind === "tv" ? "Smartcard / IUC number" : service === "smile-direct" ? "Smile account number" : service === "jamb" ? "JAMB profile ID" : "Phone number";

  async function verify() {
    setHolder(""); setMsg("Checking…");
    const r = await fetch(`/api/pay/bills?service=${service}&meter=${encodeURIComponent(target)}&type=${type}`);
    const j = (await r.json()) as { ok: boolean; name?: string; error?: string };
    if (j.ok) { setHolder(j.name ?? ""); setMsg(""); } else setMsg(j.error ?? "Could not verify");
  }
  async function pay() {
    setBusy(true); setMsg("");
    try {
      const r = await fetch("/api/pay/bills", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ service, target, phone, email, amount: Number(amount), variation: picksPlan ? plan : kind === "electricity" ? type : "" }) });
      const j = (await r.json()) as { ok: boolean; url?: string; error?: string };
      if (j.ok && j.url) { window.location.href = j.url; return; }
      setMsg(j.error ?? "Could not start the payment.");
    } catch { setMsg("Network problem. Try again."); }
    setBusy(false);
  }
  const inp = "w-full rounded-lg border border-emerald-800/60 bg-transparent px-3 py-2 text-sm";

  return (
    <div id="pay-form" className="rounded-2xl border border-emerald-900/40 p-4">
      <h2 className="font-bold">{TITLE[kind]}</h2>
      {!enabled && <p className="mt-2 text-sm text-amber-400">Not switched on yet.</p>}
      <div className="mt-3 space-y-3">
        <label className="block text-sm">{kind === "electricity" ? "Distribution company" : kind === "tv" || kind === "internet" || kind === "exams" ? (kind === "exams" ? "Exam" : "Provider") : "Network"}
          <span className="flex items-center gap-2">
            {DOMAINS[service] && <BrandIcon key={service} domain={DOMAINS[service]} />}
            <select className={inp} value={service} onChange={(e) => setService(e.target.value)}>{Object.entries(list).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </span>
        </label>
        {kind === "electricity" && (
          <label className="block text-sm">Meter type
            <select className={inp} value={type} onChange={(e) => { setType(e.target.value); setHolder(""); }}><option value="prepaid">Prepaid</option><option value="postpaid">Postpaid</option></select>
          </label>
        )}
        <label className="block text-sm">{targetLabel}
          <input className={inp} inputMode="numeric" value={target} onChange={(e) => { setTarget(e.target.value); setHolder(""); }} />
        </label>
        {service === "jamb" && <label className="block text-sm">Candidate's phone number<input className={inp} inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value)} /></label>}
        {needsCheck && (
          <div className="text-sm">
            <button type="button" onClick={verify} disabled={!enabled || target.length < 6} className="rounded-lg border border-emerald-600 px-3 py-1.5 font-bold disabled:opacity-40 cursor-pointer">Check name on account</button>
            {holder && <span className="ml-2">Account holder: <b>{holder}</b></span>}
          </div>
        )}
        {picksPlan ? (
          <label className="block text-sm">Plan
            <select className={inp} value={plan} onChange={(e) => setPlan(e.target.value)}><option value="">{plans.length ? "Choose a plan" : "Loading plans…"}</option>{plans.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}</select>
          </label>
        ) : (
          <label className="block text-sm">Amount (₦)<input className={inp} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
        )}
        <label className="block text-sm">Your email (for the receipt)<input type="email" className={inp} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
      </div>
      {valid && (
        <dl className="mt-4 rounded-xl border border-emerald-900/40 p-3 text-sm space-y-1">
          <div className="flex justify-between"><dt>{TITLE[kind]}</dt><dd>{f(base)}</dd></div>
          <div className="flex justify-between"><dt>Naija Hub fee ({percent}%, min {f(minNaira)}, max {f(maxNaira)})</dt><dd>{f(fee)}</dd></div>
          <div className="flex justify-between font-bold border-t border-emerald-900/40 pt-1"><dt>You pay</dt><dd>{f(base + fee)}</dd></div>
        </dl>
      )}
      {msg && <p className="mt-3 text-sm text-red-400">{msg}</p>}
      <button type="button" disabled={!enabled || !valid || !email || !target || (service === "jamb" && !phone) || busy || (needsCheck && !holder)} onClick={pay} className="mt-4 w-full rounded-lg bg-amber-400 text-stone-950 font-bold py-3 disabled:opacity-40 cursor-pointer">{busy ? "Starting…" : "Pay with Paystack"}</button>
    </div>
  );
}
