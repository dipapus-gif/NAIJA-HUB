"use client";

import Link from "next/link";
import { useState } from "react";
import { PayBills } from "@/components/site/PayBills";

export function PayHome({ percent, minNaira, maxNaira, billsEnabled }: { percent: number; minNaira: number; maxNaira: number; billsEnabled: boolean }) {
  const [code, setCode] = useState("");
  const clean = code.trim().split("/").pop() ?? "";
  const ok = /^[a-f0-9]{8}$/.test(clean);
  return (
    <div className="max-w-xl mx-auto">
      <h1 className="font-display font-bold text-3xl">Pay in the app</h1>
      <p className="mt-2 text-sm opacity-80">Pay a business through Naija Hub with your card, bank transfer or USSD, via Paystack. The fee is shown before you pay.</p>
      <div className="mt-6 rounded-2xl border border-emerald-900/40 p-4">
        <h2 className="font-bold">Pay a business</h2>
        <p className="text-sm opacity-80 mt-1">Open the payment link the business gave you, or paste its code or link here.</p>
        <div className="mt-3 flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Business code or link" className="flex-1 rounded-lg border border-emerald-800/60 bg-transparent px-3 py-2 text-sm" aria-label="Business code or link" />
          {ok ? <Link href={`/pay/b/${clean}`} className="rounded-lg bg-amber-400 text-stone-950 font-bold text-sm px-4 py-2">Go</Link> : <span className="rounded-lg bg-amber-400/40 text-stone-950 font-bold text-sm px-4 py-2">Go</span>}
        </div>
      </div>
      <PayBills percent={percent} minNaira={minNaira} maxNaira={maxNaira} enabled={billsEnabled} />
      <p className="mt-4 text-xs opacity-60">Ajo contributions are paid from inside your Ajo circle, straight to that round’s collector. Naija Hub never holds the pot.</p>
    </div>
  );
}
