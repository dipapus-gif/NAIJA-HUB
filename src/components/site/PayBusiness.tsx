"use client";

import { useState } from "react";
import { ForeignEstimate } from "@/components/site/ForeignEstimate";

type Props = { code: string; name: string; percent: number; minNaira: number; maxNaira: number; limits: { minNaira: number; maxNaira: number }; enabled: boolean };
const f = (n: number) => "₦" + n.toLocaleString("en-NG", { maximumFractionDigits: 2 });

export function PayBusiness({ code, name, percent, minNaira, maxNaira, limits, enabled }: Props) {
  const [amount, setAmount] = useState("");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const amt = Number(amount);
  const valid = Number.isFinite(amt) && amt >= limits.minNaira && amt <= limits.maxNaira;
  const fee = valid ? Math.min(maxNaira, Math.max(minNaira, Math.round(amt * percent) / 100)) : 0;

  async function pay() {
    setBusy(true); setMsg("");
    try {
      const r = await fetch("/api/pay/initiate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code, amount: amt, email }) });
      const j = (await r.json()) as { ok: boolean; url?: string; error?: string };
      if (j.ok && j.url) { window.location.href = j.url; return; }
      setMsg(j.error ?? "Could not start the payment.");
    } catch { setMsg("Network problem. Try again."); }
    setBusy(false);
  }
  const inp = "w-full rounded-lg border border-emerald-800/60 bg-transparent px-3 py-2 text-sm";
  return (
    <div className="max-w-md mx-auto">
      <p className="text-xs uppercase tracking-wide opacity-60">Pay</p>
      <h1 className="font-display font-bold text-3xl">{name}</h1>
      {!enabled && <p className="mt-3 text-sm text-amber-400">Payments are not switched on yet.</p>}
      <div className="mt-5 space-y-3">
        <label className="block text-sm">Amount (₦)<input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className={inp} /></label>
        <label className="block text-sm">Your email (for the receipt)<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inp} autoComplete="email" /></label>
      </div>
      {valid && (
        <dl className="mt-4 rounded-xl border border-emerald-900/40 p-3 text-sm space-y-1">
          <div className="flex justify-between"><dt>{name} receives</dt><dd>{f(amt)}</dd></div>
          <div className="flex justify-between"><dt>Naija Hub fee ({percent}%, min {f(minNaira)}, max {f(maxNaira)})</dt><dd>{f(fee)}</dd></div>
          <div className="flex justify-between font-bold border-t border-emerald-900/40 pt-1"><dt>You pay</dt><dd>{f(amt + fee)}</dd></div>
        </dl>
      )}
      {valid && <ForeignEstimate naira={amt + fee} />}
      {msg && <p className="mt-3 text-sm text-red-400">{msg}</p>}
      <button type="button" disabled={!enabled || !valid || !email || busy} onClick={pay} className="mt-4 w-full rounded-lg bg-amber-400 text-stone-950 font-bold py-3 disabled:opacity-40 cursor-pointer">{busy ? "Starting…" : "Pay with Paystack"}</button>
      <p className="mt-3 text-[11px] opacity-60">Card details are entered on Paystack and never reach Naija Hub. Limit {f(limits.minNaira)} to {f(limits.maxNaira)}.</p>
    </div>
  );
}
