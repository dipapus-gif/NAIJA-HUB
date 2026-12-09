"use client";

import Link from "next/link";
import { useState } from "react";
import { Bus, CreditCard, ShoppingBag, Utensils, Tag, Package, Zap, Smartphone, Wifi, Tv, Globe, Store, Users, Plane, Home, GraduationCap, Landmark, Send, type LucideIcon } from "lucide-react";
import { PayBills, type BillKind } from "@/components/site/PayBills";

type Tile = { logo?: string; id: string; label: string; Icon: LucideIcon; kind?: BillKind; href?: string; ext?: string; soon?: boolean; note?: string };
const SECTIONS: { title: string; tiles: Tile[] }[] = [
  { title: "Bills payment", tiles: [
    { id: "airtime", label: "Airtime", Icon: Smartphone, kind: "airtime" },
    { id: "data", label: "Data", Icon: Wifi, kind: "data" },
    { id: "electricity", label: "Electricity", Icon: Zap, kind: "electricity" },
    { id: "tv", label: "TV", Icon: Tv, kind: "tv" },
    { id: "internet", label: "Internet", Icon: Globe, kind: "internet" },
    { id: "school", label: "School & exam fees", Icon: GraduationCap, kind: "exams" },
    { id: "gov", label: "Government", Icon: Landmark, soon: true },
  ] },
  { title: "Transport", tiles: [
    { id: "gigm", label: "GIG Mobility", Icon: Bus, ext: "https://gigm.com", logo: "gigm.com", note: "Opens their booking site" },
    { id: "lcc", label: "Lekki toll (LCC)", Icon: Bus, ext: "https://www.lcc.com.ng", logo: "lcc.com.ng", note: "Opens their top-up page" },
    { id: "chisco", label: "Chisco", Icon: Bus, soon: true },
    { id: "abc", label: "ABC Transport", Icon: Bus, soon: true },
    { id: "otherbus", label: "Other bus lines", Icon: Bus, soon: true },
  ] },
  { title: "Shopping & food", tiles: [
    { id: "temu", label: "Temu", Icon: ShoppingBag, ext: "https://www.temu.com", logo: "temu.com", note: "Opens the store" },
    { id: "ali", label: "AliExpress", Icon: Package, ext: "https://www.aliexpress.com", logo: "aliexpress.com", note: "Opens the store" },
    { id: "jumia", label: "Jumia", Icon: ShoppingBag, ext: "https://www.jumia.com.ng", logo: "jumia.com.ng", note: "Opens the store" },
    { id: "konga", label: "Konga", Icon: ShoppingBag, ext: "https://www.konga.com", logo: "konga.com", note: "Opens the store" },
    { id: "jiji", label: "Jiji", Icon: Tag, ext: "https://jiji.ng", logo: "jiji.ng", note: "Opens the site" },
    { id: "chow", label: "Chowdeck", Icon: Utensils, ext: "https://chowdeck.com", logo: "chowdeck.com", note: "Opens the site" },
    { id: "gift", label: "Gift cards", Icon: Tag, soon: true },
  ] },
  { title: "Cards", tiles: [
    { id: "vcard", label: "Virtual card", Icon: CreditCard, soon: true },
    { id: "pcard", label: "Physical card", Icon: CreditCard, soon: true },
  ] },
  { title: "Pay people & businesses", tiles: [
    { id: "biz", label: "Pay a business", Icon: Store, href: "#biz" },
    { id: "ajo", label: "Ajo circle", Icon: Users, href: "/ajo" },
    { id: "remit", label: "Send money abroad", Icon: Send, soon: true },
  ] },
  { title: "Travel & home", tiles: [
    { id: "flights", label: "Flights", Icon: Plane, href: "/flights", note: "Opens Wakanow and airlines" },
    { id: "apts", label: "Apartment finder", Icon: Home, href: "/apartments" },
  ] },
];

/** The store's own site icon, loaded when the page opens (via Google's favicon service). Falls back to a plain icon if it cannot load. */
function Mark({ domain, Icon }: { domain?: string; Icon: LucideIcon }) {
  const [bad, setBad] = useState(false);
  if (!domain || bad) return <Icon className="w-6 h-6" aria-hidden />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`} alt="" width={28} height={28} loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(true)} className="w-7 h-7 rounded-md bg-white p-0.5" />;
}

export function PayHome({ percent, minNaira, maxNaira, billsEnabled }: { percent: number; minNaira: number; maxNaira: number; billsEnabled: boolean }) {
  const [kind, setKind] = useState<BillKind>("airtime");
  const [code, setCode] = useState("");
  const clean = code.trim().split("/").pop() ?? "";
  const ok = /^[a-f0-9]{8}$/.test(clean);
  const tileCls = "flex flex-col items-center text-center gap-1.5 rounded-2xl border p-3 text-xs font-bold";

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="font-display font-bold text-3xl">All services</h1>
      <p className="mt-2 text-sm opacity-80">Pay with your card, bank transfer or USSD, through Paystack. The fee is shown before you pay.</p>

      {SECTIONS.map((sec) => (
        <section key={sec.title} className="mt-6">
          <h2 className="font-bold text-sm uppercase tracking-wide opacity-70">{sec.title}</h2>
          <div className="mt-2 grid grid-cols-3 sm:grid-cols-4 gap-2">
            {sec.tiles.map(({ id, label, Icon, kind: k, href, ext, logo, soon, note }) => {
              const inner = <><Mark domain={logo} Icon={Icon} /><span>{label}</span>{soon && <span className="text-[10px] font-normal opacity-70">Coming soon</span>}{note && <span className="text-[10px] font-normal opacity-70">{note}</span>}</>;
              if (soon) return <div key={id} className={`${tileCls} border-emerald-900/30 opacity-50`} aria-disabled>{inner}</div>;
              if (k) return <button key={id} type="button" onClick={() => { setKind(k); document.getElementById("pay-form")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} className={`${tileCls} cursor-pointer ${kind === k ? "border-amber-400 bg-amber-400/10" : "border-emerald-800/60 hover:border-amber-400"}`}>{inner}</button>;
              if (ext) return <a key={id} href={ext} target="_blank" rel="noopener noreferrer" className={`${tileCls} border-emerald-800/60 hover:border-amber-400`}>{inner}</a>;
              return <Link key={id} href={href!} className={`${tileCls} border-emerald-800/60 hover:border-amber-400`}>{inner}</Link>;
            })}
          </div>
        </section>
      ))}

      <div className="mt-6"><PayBills kind={kind} percent={percent} minNaira={minNaira} maxNaira={maxNaira} enabled={billsEnabled} /></div>

      <div id="biz" className="mt-4 rounded-2xl border border-emerald-900/40 p-4">
        <h2 className="font-bold">Pay a business</h2>
        <p className="text-sm opacity-80 mt-1">Open the payment link the business gave you, or paste its code or link here.</p>
        <div className="mt-3 flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Business code or link" className="flex-1 rounded-lg border border-emerald-800/60 bg-transparent px-3 py-2 text-sm" aria-label="Business code or link" />
          {ok ? <Link href={`/pay/b/${clean}`} className="rounded-lg bg-amber-400 text-stone-950 font-bold text-sm px-4 py-2">Go</Link> : <span className="rounded-lg bg-amber-400/40 text-stone-950 font-bold text-sm px-4 py-2">Go</span>}
        </div>
      </div>
      <p className="mt-4 text-xs opacity-60">Shopping and food tiles open the store’s own site, where you shop and pay there; Naija Hub is not part of that sale. Cards (virtual and physical), savings accounts, gift cards and sending money abroad need a licensed bank or card issuer, so they are listed as coming soon and are not available yet. Ajo contributions go straight to that round’s collector; Naija Hub never holds the pot.</p>
    </div>
  );
}
