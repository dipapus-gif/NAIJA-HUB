"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type ComponentType } from "react";
import { GROUPS6 } from "@/lib/siteMap";
import { tx } from "@/lib/tr";
import { useLang } from "@/lib/useLang";
import { ArrowLeft, BadgeDollarSign, ClipboardList, FileCheck2, HeartPulse, PiggyBank, ShieldAlert, Smartphone, Wrench } from "lucide-react";

const Loading = () => <div className="rounded-2xl bg-emerald-950/60 border border-emerald-800 p-8 text-center text-sm text-emerald-100/70">Loading…</div>;
const load = (f: () => Promise<{ default: ComponentType }>) => dynamic(f, { ssr: false, loading: Loading });

interface Tool { id: string; name: string; blurb: string; icon: React.ReactNode; C: ComponentType }

const COMMON: Tool[] = [
  { id: "data", name: "Data & airtime budget", blurb: "Log recharges, see your costliest month and network.", icon: <Smartphone className="w-5 h-5" />, C: load(() => import("./DataBudget")) },
  { id: "savings", name: "Savings & school fees", blurb: "Monthly target and a term-start countdown.", icon: <PiggyBank className="w-5 h-5" />, C: load(() => import("./SavingsPlanner")) },
  { id: "health", name: "Health basics", blurb: "Fever first-aid, child vaccines, clinics, medicine alarms.", icon: <HeartPulse className="w-5 h-5" />, C: load(() => import("./HealthBasics")) },
  { id: "docs", name: "Document checklists", blurb: "NIN, passport, licence, CAC and JAMB.", icon: <FileCheck2 className="w-5 h-5" />, C: load(() => import("./DocChecklists")) },
];
const TECH: Tool[] = [
  { id: "usd", name: "Dollar income tracker", blurb: "Earnings at your rate, minus fees.", icon: <BadgeDollarSign className="w-5 h-5" />, C: load(() => import("./DollarTracker")) },
  { id: "phish", name: "Phishing & URL checker", blurb: "Spot look-alike bank links with simple rules.", icon: <ShieldAlert className="w-5 h-5" />, C: load(() => import("./PhishingChecker")) },
];
const ALL = [...COMMON, ...TECH];

function Grid({ title, tools, onPick }: { title: string; tools: Tool[]; onPick: (id: string) => void }) {
  const [lang] = useLang();
  return (
    <section className="mb-8">
      <h2 className="font-display font-bold text-lg text-white mb-3">{tx(lang, title)}</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {tools.map((t) => (
          <button key={t.id} onClick={() => onPick(t.id)} className="text-left rounded-2xl border border-emerald-800 bg-emerald-950/50 hover:border-amber-400 p-4 transition cursor-pointer">
            <span className="w-9 h-9 rounded-xl bg-amber-400/15 text-amber-300 flex items-center justify-center mb-2">{t.icon}</span>
            <div className="font-display font-bold text-white text-sm">{tx(lang, t.name)}</div>
            <div className="text-xs text-emerald-100/70 mt-0.5">{tx(lang, t.blurb)}</div>
          </button>
        ))}
      </div>
    </section>
  );
}

export function ToolsHub() {
  const [lang] = useLang();
  const [id, setId] = useState("");
  useEffect(() => {
    const h = window.location.hash.slice(1);
    if (ALL.some((t) => t.id === h)) setId(h);
  }, []);
  const pick = (v: string) => {
    setId(v);
    history.replaceState(null, "", v ? `#${v}` : window.location.pathname);
    window.scrollTo({ top: 0 });
  };
  const tool = ALL.find((t) => t.id === id);

  if (tool) {
    const C = tool.C;
    return (
      <div>
        <button onClick={() => pick("")} className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-100 hover:text-amber-300 mb-4 cursor-pointer"><ArrowLeft className="w-3.5 h-3.5" /> {tx(lang, "All tools")}</button>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-white mb-5">{tx(lang, tool.name)}</h1>
        <C />
      </div>
    );
  }
  return (
    <div>
      <h1 className="font-display font-bold text-3xl text-white flex items-center gap-2"><Wrench className="w-7 h-7 text-amber-300" /> {tx(lang, "Toolkit")}</h1>
      <p className="text-sm text-emerald-100/80 mt-1 mb-6">{tx(lang, "Six everyday tools. They work without an account, keep your records on this device, and most work offline.")}</p>
      {GROUPS6.map((g) => {
        const ids = g.items.filter((i) => i.k === "t").map((i) => i.id);
        const tools = ids.map((x) => ALL.find((t) => t.id === x)).filter(Boolean) as Tool[];
        return tools.length ? <Grid key={g.name} title={g.name} tools={tools} onPick={pick} /> : null;
      })}
      <p className="text-[11px] text-emerald-100/50"><ClipboardList className="inline w-3 h-3 mr-1" />{tx(lang, "Your records are stored in this browser. Clearing site data deletes them; export where a tool offers it.")}</p>
    </div>
  );
}
