"use client";

import { useState } from "react";
import { ExternalLink, LocateFixed, Search } from "lucide-react";
import { tx } from "@/lib/tr";
import { useLang } from "@/lib/useLang";

const KINDS = [
  { id: "rent", name: "Apartments to rent", q: "apartments for rent" },
  { id: "short", name: "Short-lets & guest houses", q: "short let apartments guest house" },
  { id: "agents", name: "Estate agents", q: "estate agent" },
] as const;

export function ApartmentFinder() {
  const [lang] = useLang();
  const T = (k: string) => tx(lang, k);
  const [kind, setKind] = useState<(typeof KINDS)[number]["id"]>("rent");
  const [area, setArea] = useState("");
  const [pos, setPos] = useState<{ lat: number; lng: number } | null>(null);
  const [msg, setMsg] = useState("");
  const [query, setQuery] = useState("");

  const k = KINDS.find((x) => x.id === kind)!;
  const where = pos ? `${pos.lat.toFixed(5)},${pos.lng.toFixed(5)}` : area.trim();
  const full = where ? `${k.q} near ${where}` : "";

  function locate() {
    setMsg("");
    if (!navigator.geolocation) return setMsg(tx(lang, "This device can't share its location. Type an area instead."));
    navigator.geolocation.getCurrentPosition(
      (p) => { setPos({ lat: p.coords.latitude, lng: p.coords.longitude }); setArea(""); setQuery(`${k.q} near ${p.coords.latitude.toFixed(5)},${p.coords.longitude.toFixed(5)}`); },
      () => setMsg(tx(lang, "Location was not shared. Type an area instead, for example Wuse 2, Abuja.")),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  }
  function search() { if (full) setQuery(full); }
  const chip = (on: boolean) => `shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition ${on ? "bg-amber-400 text-stone-950 border-amber-400" : "border-emerald-800 text-emerald-100 hover:border-amber-400"}`;

  return (
    <div>
      <p className="text-[11px] tracking-[0.2em] text-amber-300 font-semibold">{T("APARTMENT FINDER")}</p>
      <h1 className="font-display font-bold text-3xl sm:text-4xl text-white mt-1">{T("Closest places to live")}</h1>
      <p className="text-sm text-emerald-100/80 mt-2 max-w-2xl">{T("See apartments, short-lets and estate agents nearest to you, or near any area you type, on Google Maps.")}</p>

      <div className="flex gap-2 overflow-x-auto py-4" role="group" aria-label="What to find">
        {KINDS.map((x) => <button key={x.id} type="button" className={chip(kind === x.id)} onClick={() => { setKind(x.id); if (query) setQuery(`${x.q} near ${where}`); }}>{T(x.name)}</button>)}
      </div>

      <div className="flex flex-col sm:flex-row gap-2 max-w-2xl">
        <button type="button" onClick={locate} className="inline-flex items-center justify-center gap-2 rounded-full bg-amber-400 text-stone-950 font-bold text-sm px-5 py-2.5 cursor-pointer"><LocateFixed className="w-4 h-4" /> {T("Use my location")}</button>
        <form className="flex-1 flex gap-2" onSubmit={(e) => { e.preventDefault(); setPos(null); if (area.trim()) setQuery(`${k.q} near ${area.trim()}`); }}>
          <input value={area} onChange={(e) => { setArea(e.target.value); setPos(null); }} placeholder={T("Or type an area, e.g. Lekki, Lagos")} className="flex-1 rounded-full bg-[#08201a] border border-emerald-800 px-4 py-2.5 text-white text-sm outline-none focus:border-amber-400" />
          <button type="submit" aria-label={T("Search")} className="rounded-full border border-emerald-700 text-emerald-100 hover:border-amber-400 px-4 cursor-pointer"><Search className="w-4 h-4" /></button>
        </form>
      </div>
      {msg && <p className="mt-2 text-sm text-amber-300">{msg}</p>}
      {pos && <p className="mt-2 text-xs text-emerald-200/70">{T("Using your current location.")}</p>}

      {query ? (
        <div className="mt-4">
          <iframe key={query} title="Google Maps results" src={`https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
            className="w-full h-[60vh] min-h-[320px] rounded-2xl border border-emerald-800 bg-[#08201a]" />
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-100 hover:text-amber-300">
            {T("Open in the Google Maps app")} <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      ) : (
        <p className="mt-6 text-sm text-emerald-200/70">{T("Choose what to find, then share your location or type an area.")}</p>
      )}

      <h2 className="font-display font-bold text-lg text-white mt-8">{T("Before you pay anything")}</h2>
      <ul className="mt-2 space-y-1.5 text-sm text-emerald-100/90 list-disc pl-5 max-w-2xl">
        <li>{T("Inspect the place in person, or send someone you trust, before you pay.")}</li>
        <li>{T("Ask for the agent's office address and check it on the map. Be careful with anyone who only wants a transfer.")}</li>
        <li>{T("Get the rent, agent and legal fees and the agreement in writing.")}</li>
      </ul>
      <p className="text-xs text-emerald-200/60 mt-6 max-w-2xl">{T("Results and photos come from Google Maps and show what is listed there, not current vacancies or prices. Your location is used only to build the map search. It is sent to Google when the map loads and we do not receive or store it.")}</p>
    </div>
  );
}
