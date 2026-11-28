"use client";

import { useState } from "react";
import { ArrowLeftRight, ExternalLink, Plane } from "lucide-react";
import { tx } from "@/lib/tr";
import { useLang } from "@/lib/useLang";

const AIRPORTS = [
  ["LOS", "Lagos"], ["ABV", "Abuja"], ["PHC", "Port Harcourt"], ["KAN", "Kano"], ["ENU", "Enugu"], ["QOW", "Owerri"], ["ABB", "Asaba"],
  ["BNI", "Benin City"], ["CBQ", "Calabar"], ["QUO", "Uyo"], ["KAD", "Kaduna"], ["JOS", "Jos"], ["MIU", "Maiduguri"], ["ILR", "Ilorin"],
] as const;

const today = () => new Date().toISOString().slice(0, 10);
const label = (c: string) => `${AIRPORTS.find((a) => a[0] === c)?.[1] ?? c} (${c})`;

export function FlightSearch() {
  const [lang] = useLang();
  const T = (k: string) => tx(lang, k);
  const [from, setFrom] = useState("LOS");
  const [to, setTo] = useState("ABV");
  const [date, setDate] = useState("");
  const [back, setBack] = useState("");
  const same = from === to;
  const q = `Flights from ${from} to ${to}${date ? ` on ${date}` : ""}${back ? ` returning ${back}` : ""}`;
  const google = `https://www.google.com/travel/flights?q=${encodeURIComponent(q)}`;
  const field = "mt-1 w-full rounded-xl bg-[#08201a] border border-emerald-800 px-3 py-2.5 text-white outline-none focus:border-amber-400";
  const btn = "inline-flex items-center gap-2 rounded-full font-bold text-sm px-5 py-2.5";

  return (
    <div className="max-w-2xl">
      <p className="text-[11px] tracking-[0.2em] text-amber-300 font-semibold">{T("LOCAL FLIGHTS")}</p>
      <h1 className="font-display font-bold text-3xl sm:text-4xl text-white mt-1">{T("Fly within Nigeria")}</h1>
      <p className="text-sm text-emerald-100/80 mt-2">{T("Choose your airports and dates, compare fares, then book on the airline\'s own site. Naija Hub does not sell tickets and never sees your payment details.")}</p>

      <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-end gap-2">
        <label className="text-xs font-bold text-emerald-200">{T("From")}
          <select value={from} onChange={(e) => setFrom(e.target.value)} className={field}>{AIRPORTS.map((a) => <option key={a[0]} value={a[0]}>{a[1]} ({a[0]})</option>)}</select>
        </label>
        <button type="button" aria-label="Swap airports" onClick={() => { setFrom(to); setTo(from); }} className="mb-1 p-2.5 rounded-full border border-emerald-800 text-emerald-100 hover:border-amber-400 cursor-pointer"><ArrowLeftRight className="w-4 h-4" /></button>
        <label className="text-xs font-bold text-emerald-200">{T("To")}
          <select value={to} onChange={(e) => setTo(e.target.value)} className={field}>{AIRPORTS.map((a) => <option key={a[0]} value={a[0]}>{a[1]} ({a[0]})</option>)}</select>
        </label>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <label className="text-xs font-bold text-emerald-200">{T("Leaving")}
          <input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} className={field} />
        </label>
        <label className="text-xs font-bold text-emerald-200">{T("Returning (optional)")}
          <input type="date" min={date || today()} value={back} onChange={(e) => setBack(e.target.value)} className={field} />
        </label>
      </div>
      {same && <p className="mt-3 text-sm text-amber-300">{T("Pick two different airports.")}</p>}

      <div className="mt-5 flex flex-wrap gap-2">
        <a href={same ? undefined : google} target="_blank" rel="noopener noreferrer" aria-disabled={same} className={`${btn} bg-amber-400 text-stone-950 ${same ? "opacity-40 pointer-events-none" : ""}`}>
          <Plane className="w-4 h-4" /> {T("Compare fares")}: {label(from).split(" (")[0]} → {label(to).split(" (")[0]} <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="mt-3">
        <a href="https://www.wakanow.com/flights" target="_blank" rel="noopener noreferrer" className={`${btn} bg-emerald-500 text-stone-950`}>{T("Book on Wakanow")} <ExternalLink className="w-3.5 h-3.5" /></a>
        <p className="text-xs text-emerald-200/60 mt-2">{T("Wakanow is a separate company. You choose and pay on its site, and Naija Hub is not affiliated with it.")}</p>
      </div>
      {from === "LOS" && to === "ABV" || from === "ABV" && to === "LOS" ? <p className="mt-4 text-sm text-emerald-100/90 rounded-xl border border-amber-400/40 bg-amber-400/10 p-3">{T("Recent fares found for Lagos to Abuja: one-way from about ₦105,500, return usually ₦222,100 to ₦266,500 (Momondo, 24 Nov 2026, converted from dollars at ₦1,387.89). Fares change daily.")}</p> : null}

      <h2 className="font-display font-bold text-lg text-white mt-8">{T("Book direct with the airline")}</h2>
      <div className="mt-2 flex flex-wrap gap-2">
        <a href="https://www.airpeace.com" target="_blank" rel="noopener noreferrer" className={`${btn} border border-emerald-700 text-emerald-100 hover:border-amber-400`}>Air Peace <ExternalLink className="w-3.5 h-3.5" /></a>
        <a href="https://www.ibomair.com" target="_blank" rel="noopener noreferrer" className={`${btn} border border-emerald-700 text-emerald-100 hover:border-amber-400`}>Ibom Air <ExternalLink className="w-3.5 h-3.5" /></a>
        <a href="https://www.kiwi.com/en/domestic-flights/nigeria/" target="_blank" rel="noopener noreferrer" className={`${btn} border border-emerald-700 text-emerald-100 hover:border-amber-400`}>{T("More airlines (Kiwi.com)")} <ExternalLink className="w-3.5 h-3.5" /></a>
      </div>

      <h2 className="font-display font-bold text-lg text-white mt-8">{T("Before you pay")}</h2>
      <ul className="mt-2 space-y-1.5 text-sm text-emerald-100/90 list-disc pl-5">
        <li>{T("Book on the airline's own website or app, or a travel site you trust. Avoid “agents” who only message you on social media.")}</li>
        <li>{T("The name on the ticket must match your ID exactly.")}</li>
        <li>{T("Check the baggage allowance and the total price with taxes before paying.")}</li>
        <li>{T("Arrive early. Airlines set their own check-in times, so read them on your booking.")}</li>
      </ul>
      <p className="text-xs text-emerald-200/60 mt-6">{T("Fares, schedules and airlines change often. Always confirm them on the booking site. Naija Hub is not affiliated with any airline.")}</p>
    </div>
  );
}
