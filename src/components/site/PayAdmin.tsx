"use client";

import { useState } from "react";

type Biz = { code: string; name: string; account_name: string | null; account_last4: string | null; active: boolean };
type Data = { configured: boolean; commission: { percent: number; minKobo: number; maxKobo: number }; businesses: Biz[]; paid: { count: number; volumeNaira: number; commissionNaira: number }; recent: { reference: string; status: string; amount_kobo: string; fee_kobo: string }[] };
const f = (n: number) => "₦" + n.toLocaleString("en-NG", { maximumFractionDigits: 2 });

export function PayAdmin() {
  const [token, setToken] = useState("");
  const [d, setD] = useState<Data | null>(null);
  const [banks, setBanks] = useState<{ name: string; code: string }[]>([]);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({ name: "", bank_code: "", account_number: "" });
  const h = { "x-admin-token": token };

  async function load() {
    setMsg("");
    const r = await fetch("/api/admin/pay", { headers: h });
    if (!r.ok) { setD(null); return setMsg("Wrong token."); }
    setD((await r.json()) as Data);
    const b = await fetch("/api/admin/pay?what=banks", { headers: h }).then((x) => x.json()).catch(() => null) as { banks?: { name: string; code: string }[] } | null;
    setBanks(b?.banks ?? []);
  }
  async function add() {
    setMsg("Working…");
    const r = await fetch("/api/admin/pay", { method: "POST", headers: { ...h, "content-type": "application/json" }, body: JSON.stringify(form) });
    const j = (await r.json()) as { ok: boolean; code?: string; accountName?: string; error?: string };
    setMsg(j.ok ? `Added. Account name: ${j.accountName}. Link: ${location.origin}/pay/b/${j.code}` : j.error ?? "Failed");
    if (j.ok) { setForm({ name: "", bank_code: "", account_number: "" }); void load(); }
  }
  const inp = "rounded-lg bg-[#08201a] border border-emerald-800 px-3 py-2 text-sm text-white outline-none focus:border-amber-400";
  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="font-display font-bold text-2xl">Payments</h1>
      <div className="mt-4 flex gap-2">
        <input type="password" value={token} onChange={(e) => setToken(e.target.value)} placeholder="Admin token" className={`${inp} flex-1`} autoComplete="off" />
        <button type="button" onClick={load} className="rounded-lg bg-amber-400 text-stone-950 font-bold text-sm px-4 cursor-pointer">Open</button>
      </div>
      {msg && <p className="mt-3 text-sm text-amber-300 break-all">{msg}</p>}
      {d && (
        <>
          <p className="mt-4 text-sm">Paystack key: <b>{d.configured ? "set" : "NOT set"}</b>. Commission {d.commission.percent}% (min {f(d.commission.minKobo / 100)}, max {f(d.commission.maxKobo / 100)}).</p>
          <p className="text-sm mt-1">Paid orders: <b>{d.paid.count}</b> · Volume {f(d.paid.volumeNaira)} · Commission earned <b>{f(d.paid.commissionNaira)}</b></p>
          <h2 className="mt-6 font-bold">Add a business</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            <input className={inp} placeholder="Business name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <select className={inp} value={form.bank_code} onChange={(e) => setForm({ ...form, bank_code: e.target.value })}>
              <option value="">Bank</option>
              {banks.map((b, i) => <option key={b.code + i} value={b.code}>{b.name}</option>)}
            </select>
            <input className={inp} placeholder="10-digit account" inputMode="numeric" maxLength={10} value={form.account_number} onChange={(e) => setForm({ ...form, account_number: e.target.value })} />
            <button type="button" onClick={add} className="rounded-lg border border-emerald-600 hover:border-amber-400 text-sm font-bold px-4 py-2 cursor-pointer">Add</button>
          </div>
          <ul className="mt-4 space-y-2">
            {d.businesses.map((b) => (
              <li key={b.code} className="rounded-xl border border-emerald-900/70 bg-[#08201a] p-3 text-sm">
                <b>{b.name}</b> · {b.account_name} ····{b.account_last4}<br /><span className="text-emerald-200/70 break-all">/pay/b/{b.code}</span>
              </li>
            ))}
          </ul>
          <h2 className="mt-6 font-bold">Recent orders</h2>
          <ul className="mt-2 text-xs space-y-1">
            {d.recent.map((o) => <li key={o.reference}>{o.reference} · {o.status} · {f(Number(o.amount_kobo) / 100)} + {f(Number(o.fee_kobo) / 100)}</li>)}
          </ul>
        </>
      )}
    </div>
  );
}
