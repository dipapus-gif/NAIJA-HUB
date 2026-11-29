"use client";

import { useEffect, useState } from "react";

type S = { ok: boolean; kind?: string; delivery?: string; token?: string | null; status?: string; business?: string | null; amount?: number; fee?: number; total?: number };
const f = (n?: number) => "₦" + (n ?? 0).toLocaleString("en-NG", { maximumFractionDigits: 2 });

export function PayDone() {
  const [s, setS] = useState<S | null>(null);
  const [tries, setTries] = useState(0);
  const [ref, setRef] = useState("");
  useEffect(() => { setRef(new URLSearchParams(window.location.search).get("ref") ?? ""); }, []);
  useEffect(() => {
    if (!ref) return;
    let dead = false;
    fetch(`/api/pay/status?ref=${encodeURIComponent(ref)}`).then((r) => r.json()).then((j: S) => {
      if (dead) return;
      setS(j);
      if ((j.status === "pending" || (j.status === "paid" && j.kind === "bills" && j.delivery !== "delivered" && j.delivery !== "failed")) && tries < 10) setTimeout(() => setTries((t) => t + 1), 3000);
    }).catch(() => {});
    return () => { dead = true; };
  }, [ref, tries]);

  const st = s?.status;
  return (
    <div className="max-w-md mx-auto text-center">
      <h1 className="font-display font-bold text-3xl">{st === "paid" ? "Payment received" : st === "pending" ? "Checking your payment…" : st ? "Payment not completed" : "Payment status"}</h1>
      {st === "paid" && s?.kind === "bills" && s.delivery === "delivered" && <p className="mt-3 text-sm">Delivered. You paid {f(s?.total)} (fee {f(s?.fee)}).{s.token ? <> Your token: <b className="break-all">{s.token}</b></> : null}</p>}
      {st === "paid" && s?.kind === "bills" && s.delivery === "failed" && <p className="mt-3 text-sm text-amber-400">We took your payment but could not deliver. You will be refunded; keep your reference below.</p>}
      {st === "paid" && s?.kind === "bills" && s.delivery !== "delivered" && s.delivery !== "failed" && <p className="mt-3 text-sm opacity-80">Payment received. Delivering now, this can take a minute…</p>}
      {st === "paid" && s?.kind === "ajo" && <p className="mt-3 text-sm">Contribution received: {f(s?.total)} (fee {f(s?.fee)}). It went straight to this round’s collector. Open your Ajo circle to see it marked as paid.</p>}
      {st === "paid" && s?.kind === "business" && <p className="mt-3 text-sm">You paid {f(s?.total)} to {s?.business}. Fee included: {f(s?.fee)}. Paystack also emails you a receipt.</p>}
      {st === "pending" && <p className="mt-3 text-sm opacity-80">This can take a few seconds. If you were charged, it will show here shortly.</p>}
      {st && st !== "paid" && st !== "pending" && <p className="mt-3 text-sm opacity-80">Status: {st}. If money left your account, keep your reference and contact support.</p>}
      {ref && <p className="mt-4 text-[11px] opacity-60">Reference {ref}</p>}
    </div>
  );
}
