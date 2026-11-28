"use client";

import { useEffect, useState } from "react";
import { tx } from "@/lib/tr";
import { useLang } from "@/lib/useLang";
import type { LiveRow } from "@/lib/live";

const fmtDate = (iso: string, time: boolean) =>
  new Date(iso).toLocaleString("en-GB", time ? { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short", year: "numeric" });

export function LivePrices() {
  const [lang] = useLang();
  const T = (k: string, v?: Record<string, string | number>) => tx(lang, k, v);
  const [rows, setRows] = useState<LiveRow[] | null>(null);
  useEffect(() => {
    let off = false;
    fetch("/api/live").then((r) => r.json()).then((j: { rows: LiveRow[] }) => { if (!off) setRows(j.rows ?? []); }).catch(() => { if (!off) setRows([]); });
    return () => { off = true; };
  }, []);
  if (!rows || rows.length === 0) return null;

  return (
    <section className="mt-6 rounded-2xl border border-emerald-900/70 bg-[#08201a] p-4 sm:p-5" aria-label={T("Live prices")}>
      <p className="text-[11px] tracking-[0.2em] text-amber-300 font-semibold">{T("Live prices")}</p>
      <ul className="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-3">
        {rows.map((r) => (
          <li key={r.key} className="text-sm">
            <p className="text-emerald-100/80">{T(r.label)}</p>
            <p className="font-display font-bold text-white text-lg">₦{r.value.toLocaleString("en-NG", { maximumFractionDigits: 2 })} <span className="text-xs font-normal text-emerald-200/60">{T(r.unit)}</span></p>
            <p className="text-[11px] text-emerald-200/60">
              {r.mode === "auto" ? `${T("Updated automatically")}: ${fmtDate(r.updated_at, true)}` : `${T("Checked by hand")}, ${T("as at {date}", { date: fmtDate(r.as_at, false) })}`}
              {" · "}
              {r.source_url ? <a href={r.source_url} target="_blank" rel="noopener noreferrer" className="underline">{r.source_label}</a> : r.source_label}
            </p>
          </li>
        ))}
      </ul>
      <p className="text-[11px] text-emerald-200/60 mt-4">{T("Figures come from public sources. They change often and differ by place. Always confirm before you pay.")}</p>
    </section>
  );
}
