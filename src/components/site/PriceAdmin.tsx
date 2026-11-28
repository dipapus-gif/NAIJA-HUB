"use client";

import { useState } from "react";
import type { LiveRow } from "@/lib/live";

export function PriceAdmin() {
  const [token, setToken] = useState("");
  const [rows, setRows] = useState<LiveRow[] | null>(null);
  const [msg, setMsg] = useState("");
  const [edit, setEdit] = useState<Record<string, { value: string; as_at: string }>>({});

  async function load() {
    setMsg("");
    const r = await fetch("/api/admin/live", { headers: { "x-admin-token": token } });
    if (!r.ok) { setRows(null); return setMsg("Wrong token."); }
    const j = (await r.json()) as { rows: LiveRow[] };
    setRows(j.rows);
    setEdit(Object.fromEntries(j.rows.map((x) => [x.key, { value: String(x.value), as_at: x.as_at.slice(0, 10) }])));
  }
  async function save(x: LiveRow) {
    const e = edit[x.key];
    const r = await fetch("/api/admin/live", { method: "POST", headers: { "content-type": "application/json", "x-admin-token": token }, body: JSON.stringify({ key: x.key, value: Number(e.value), as_at: e.as_at }) });
    const j = (await r.json()) as { ok: boolean; error?: string };
    setMsg(j.ok ? `Saved: ${x.label}` : j.error ?? "Could not save");
    if (j.ok) void load();
  }
  const inp = "rounded-lg bg-[#08201a] border border-emerald-800 px-3 py-2 text-sm text-white outline-none focus:border-amber-400";

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="font-display font-bold text-2xl">Update prices</h1>
      <p className="text-sm text-emerald-100/70 mt-1">Change a value and the date it refers to, then Save. The dollar mid-market rate updates by itself.</p>
      <div className="mt-4 flex gap-2">
        <input type="password" value={token} onChange={(e) => setToken(e.target.value)} placeholder="Admin token" className={`${inp} flex-1`} autoComplete="off" />
        <button type="button" onClick={load} className="rounded-lg bg-amber-400 text-stone-950 font-bold text-sm px-4 cursor-pointer">Open</button>
      </div>
      {msg && <p className="mt-3 text-sm text-amber-300">{msg}</p>}
      {rows && (
        <ul className="mt-5 space-y-3">
          {rows.map((x) => (
            <li key={x.key} className="rounded-xl border border-emerald-900/70 bg-[#08201a] p-3">
              <p className="font-bold text-sm">{x.label} <span className="text-emerald-200/60 font-normal">· {x.unit}</span></p>
              <p className="text-[11px] text-emerald-200/60">{x.mode === "auto" ? "Automatic. Last updated " + new Date(x.updated_at).toLocaleString("en-GB") : "Source: " + x.source_label}</p>
              {x.mode === "manual" && edit[x.key] && (
                <div className="mt-2 flex flex-wrap gap-2 items-center">
                  <input inputMode="decimal" value={edit[x.key].value} onChange={(e) => setEdit({ ...edit, [x.key]: { ...edit[x.key], value: e.target.value } })} className={`${inp} w-36`} aria-label={`${x.label} value`} />
                  <input type="date" value={edit[x.key].as_at} onChange={(e) => setEdit({ ...edit, [x.key]: { ...edit[x.key], as_at: e.target.value } })} className={inp} aria-label="As at date" />
                  <button type="button" onClick={() => save(x)} className="rounded-lg border border-emerald-600 text-emerald-100 hover:border-amber-400 text-sm font-bold px-4 py-2 cursor-pointer">Save</button>
                </div>
              )}
              {x.mode === "auto" && <p className="mt-1 font-bold">₦{x.value.toLocaleString("en-NG", { maximumFractionDigits: 2 })}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
