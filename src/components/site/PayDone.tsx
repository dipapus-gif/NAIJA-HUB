"use client";

import { useEffect, useState } from "react";

type S = { ok: boolean; status?: string; business?: string | null; amount?: number; fee?: number; total?: number };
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
      if (j.status === "pending" && tries < 5) setTimeout(() => setTries((t) => t + 1), 3000);
    }).catch(() => {});
    return () => { dead = true; };
  }, [ref, tries]);

  const st = s?.status;
  return (
    <div className="max-w-md mx-auto text-center">
      <h1 className="font-display font-bold text-3xl">{st === "paid" ? "Payment received" : st === "pending" ? "Checking your payment…" : st ? "Payment not completed" : "Payment status"}</h1>
      {st === "paid" && <p className="mt-3 text-sm">You paid {f(s?.total)} to {s?.business}. Fee included: {f(s?.fee)}. Paystack also emails you a receipt.</p>}
      {st === "pending" && <p className="mt-3 text-sm opacity-80">This can take a few seconds. If you were charged, it will show here shortly.</p>}
      {st && st !== "paid" && st !== "pending" && <p className="mt-3 text-sm opacity-80">Status: {st}. If money left your account, keep your reference and contact support.</p>}
      {ref && <p className="mt-4 text-[11px] opacity-60">Reference {ref}</p>}
    </div>
  );
}
