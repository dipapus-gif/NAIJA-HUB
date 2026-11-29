"use client";

import { useState } from "react";
import { ExternalLink, ShieldCheck, Flag } from "lucide-react";
import { tx } from "@/lib/tr";
import { useLang } from "@/lib/useLang";

// Official NAFDAC verification sites (all run by NAFDAC; confirmed on NAFDAC's own pages on 28 Nov 2026).
const GREENBOOK = "https://greenbook.nafdac.gov.ng";
const NAPAMS = "https://registration.nafdac.gov.ng/#verify";
const IRIMS = "https://services.nafdac.gov.ng/public/#/public/app-home";
const TIS = "https://traceability.nafdac.gov.ng";
const REPORT = "https://nafdac.medsafety.io/";

// Two simple choices. Medicines, vaccines, devices, herbals, vet and disinfectants are in the Greenbook;
// food, drinks, cosmetics and water are checked on NAPAMS. (The old /Home/VerifyProduct link returns 405, so NAPAMS is opened at its #verify form.)
const KINDS = [
  { id: "med", name: "Medicine, vaccine, herbal, device", site: GREENBOOK, tip: "Greenbook covers drugs, vaccines, medical devices, veterinary, herbals and disinfectants. Check the name, strength and company match the pack." },
  { id: "food", name: "Food, drink, cosmetic, water", site: NAPAMS, tip: "NAPAMS checks food, drinks, water and general products. Check the product name and company match the pack." },
] as const;

// Loose format check only: NAFDAC numbers are letters/digits, a dash, then digits (for example A4-1234 or 04-1234).
// A passing format does NOT mean the product is registered.
function formatNote(v: string): { ok: boolean; msg: string } | null {
  const s = v.trim().toUpperCase();
  if (!s) return null;
  if (/^[A-Z0-9]{1,3}-?\d{3,6}$/.test(s)) return { ok: true, msg: "The format looks like a NAFDAC number. That only means it is shaped right. Confirm it in the official database below." };
  return { ok: false, msg: "This doesn't look like a typical NAFDAC number (for example A4-1234). Re-read the pack, or treat the missing number as a warning." };
}

export function NafdacChecker() {
  const [lang] = useLang();
  const T = (k: string) => tx(lang, k);
  const [kind, setKind] = useState<(typeof KINDS)[number]["id"]>("med");
  const [nrn, setNrn] = useState("");
  const k = KINDS.find((x) => x.id === kind)!;
  const other = KINDS.find((x) => x.id !== kind)!;
  const note = formatNote(nrn);

  async function go(url: string) {
    try { if (nrn.trim()) await navigator.clipboard.writeText(nrn.trim()); } catch {}
    window.open(url, "_blank", "noopener,noreferrer");
  }
  const big = (on: boolean) =>
    `flex-1 rounded-2xl border px-4 py-3 text-sm font-bold text-left cursor-pointer transition ${on ? "bg-amber-400 text-stone-950 border-amber-400" : "border-emerald-800 text-emerald-100 hover:border-amber-400"}`;

  return (
    <div className="max-w-2xl">
      <p className="text-[11px] tracking-[0.2em] text-amber-300 font-semibold">{T("NAFDAC CHECKER")}</p>
      <h1 className="font-display font-bold text-3xl sm:text-4xl text-white mt-1">{T("Is this product registered?")}</h1>

      <p className="text-xs font-bold text-emerald-200 mt-5">1. {T("What is it?")}</p>
      <div className="mt-2 flex flex-col sm:flex-row gap-2" role="group" aria-label="Product kind">
        {KINDS.map((x) => <button key={x.id} type="button" className={big(kind === x.id)} onClick={() => setKind(x.id)}>{T(x.name)}</button>)}
      </div>

      <label className="block text-xs font-bold text-emerald-200 mt-5" htmlFor="nrn">2. {T("NAFDAC number on the pack")}</label>
      <input id="nrn" value={nrn} onChange={(e) => setNrn(e.target.value)} placeholder="e.g. A4-1234" autoCapitalize="characters" autoComplete="off"
        className="mt-1 w-full rounded-xl bg-[#08201a] border border-emerald-800 px-4 py-3 text-white outline-none focus:border-amber-400" />
      {note && <p className={`mt-2 text-sm ${note.ok ? "text-emerald-200" : "text-amber-300"}`}>{T(note.msg)}</p>}

      <div className="mt-5 rounded-2xl border border-emerald-900/70 bg-[#08201a] p-4">
        <p className="text-xs font-bold text-emerald-200">3. {T("Check it on NAFDAC's own site")}</p>
        <button type="button" onClick={() => go(k.site)} className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-full bg-amber-400 text-stone-950 font-bold text-base px-5 py-3 cursor-pointer">
          <ShieldCheck className="w-5 h-5" /> {T("Check now")} <ExternalLink className="w-4 h-4" />
        </button>
        <p className="text-[11px] text-emerald-200/70 mt-2">{nrn.trim() ? T("Your number is copied. Paste it into the search box.") : T("Type the number above first. It is copied for you.")}</p>
        <p className="text-sm text-emerald-100/90 mt-3">{T(k.tip)}</p>
        <p className="text-xs text-emerald-200/70 mt-3">
          {T("Site not opening or shows nothing?")}{" "}
          <button type="button" onClick={() => go(other.site)} className="underline font-bold text-amber-300 cursor-pointer">{T(other.id === "med" ? "Try the Greenbook" : "Try NAPAMS")}</button>
          {" · "}
          <button type="button" onClick={() => go(IRIMS)} className="underline font-bold text-amber-300 cursor-pointer">{T("Try iRIMS")}</button>
        </p>
      </div>

      <details className="mt-4">
        <summary className="text-xs font-bold text-emerald-200 cursor-pointer">{T("More ways to check")}</summary>
        <div className="mt-2 flex flex-wrap gap-2">
          {[{ l: T("Scan2Verify app (Android)"), h: TIS }, { l: T("Report a fake product"), h: REPORT }].map((x) => (
            <a key={x.h} href={x.h} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700 text-emerald-100 hover:border-amber-400 text-xs font-bold px-3.5 py-2">{x.l} <ExternalLink className="w-3 h-3" /></a>
          ))}
          <a href="tel:07001623322" className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700 text-emerald-100 hover:border-amber-400 text-xs font-bold px-3.5 py-2">{T("Call NAFDAC: 0700-1-623322")}</a>
        </div>
      </details>

      <h2 className="font-display font-bold text-lg text-white mt-8">{T("On the pack, look for")}</h2>
      <ul className="mt-2 space-y-1.5 text-sm text-emerald-100/90 list-disc pl-5">
        <li>{T("A NAFDAC number that is printed clearly, not stuck on or smudged.")}</li>
        <li>{T("The product name, strength and company in the database matching what you hold.")}</li>
        <li>{T("A status that is still registered, and an expiry date that has not passed.")}</li>
        <li>{T("A seal that is intact, clean printing and spelling, and a licensed seller.")}</li>
      </ul>

      <div className="mt-6 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4 text-sm">
        <p className="flex items-center gap-2 font-bold text-amber-300"><Flag className="w-4 h-4" /> {T("Think it is fake or harmful?")}</p>
        <p className="text-emerald-50/90 mt-1">{T("Stop using it. The Greenbook has “Report SF” (substandard and falsified products) and “Report ADR” (bad reactions) forms. For a medicine problem, speak to a pharmacist or doctor.")}</p>
      </div>

      <p className="text-xs text-emerald-200/60 mt-6">
        {T("This tool does not say a product is genuine or safe. Only NAFDAC's own records can. Not affiliated with NAFDAC.")} Sources: <a className="underline" href={GREENBOOK} target="_blank" rel="noopener noreferrer">NAFDAC Greenbook</a>
      </p>
    </div>
  );
}
