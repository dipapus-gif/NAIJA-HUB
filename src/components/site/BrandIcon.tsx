"use client";

import { useState, type ReactNode } from "react";

/**
 * A company's own site icon, loaded when the page opens. Tries Google's icon service, then DuckDuckGo's, for each candidate domain in turn.
 * A 16px result is Google's generic placeholder, so it is skipped. If nothing works, `fallback` is shown.
 */
export function BrandIcon({ domains, fallback, size = 28 }: { domains: string[]; fallback: ReactNode; size?: number }) {
  const sources = domains.flatMap((d) => [`https://www.google.com/s2/favicons?domain=${d}&sz=64`, `https://icons.duckduckgo.com/ip3/${d}.ico`]);
  const [i, setI] = useState(0);
  if (i >= sources.length) return <>{fallback}</>;
  const next = () => setI((n) => n + 1);
  // eslint-disable-next-line @next/next/no-img-element
  return <img key={i} src={sources[i]} alt="" width={size} height={size} referrerPolicy="no-referrer" onError={next}
    onLoad={(e) => { if (e.currentTarget.naturalWidth < 24) next(); }}
    className="rounded-md bg-white p-0.5 shrink-0 object-contain" style={{ width: size, height: size }} />;
}

/** Neutral initials badge for when no icon can be loaded. */
export function Initials({ text, size = 28 }: { text: string; size?: number }) {
  return <span className="inline-flex items-center justify-center rounded-md bg-emerald-800 text-emerald-50 font-bold shrink-0" style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden>{text.slice(0, 3).toUpperCase()}</span>;
}
