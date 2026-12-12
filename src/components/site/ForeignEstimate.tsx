"use client";

import { useEffect, useState } from "react";

const SYMBOL: Record<string, string> = { USD: "$", GBP: "£", EUR: "€", CAD: "CA$" };

/** For people paying from abroad: the naira total in their own currency, at today's mid-market rate. The charge itself is in naira. */
export function ForeignEstimate({ naira }: { naira: number }) {
  const [rates, setRates] = useState<Record<string, number> | null>(null);
  const [cur, setCur] = useState("USD");
  useEffect(() => {
    try { const c = localStorage.getItem("nh-fx"); if (c && SYMBOL[c]) setCur(c); } catch {}
    fetch("/api/fx").then((r) => r.json()).then((j: { ok: boolean; rates?: Record<string, number> }) => j.ok && j.rates && setRates(j.rates)).catch(() => {});
  }, []);
  if (!rates || !(naira > 0) || !rates[cur]) return null;
  const v = naira * rates[cur];
  return (
    <p className="mt-2 text-xs opacity-80">
      Paying from abroad? About <b>{SYMBOL[cur]}{v.toLocaleString("en-US", { maximumFractionDigits: 2 })}</b> in{" "}
      <select value={cur} onChange={(e) => { setCur(e.target.value); try { localStorage.setItem("nh-fx", e.target.value); } catch {} }} className="bg-transparent border border-emerald-800/60 rounded px-1" aria-label="Currency">
        {Object.keys(rates).map((c) => <option key={c} value={c}>{c}</option>)}
      </select>{" "}
      at today’s rate. Foreign Visa and Mastercard cards work; you are charged in naira and your bank converts it at its own rate, so the exact amount can differ a little.
    </p>
  );
}
