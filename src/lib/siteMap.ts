export const TOOL_LIST: { id: string; name: string }[] = [
  { id: "data", name: "Data & airtime budget" }, { id: "debts", name: "Debt & loan tracker" }, { id: "shop", name: "Shop ledger & stock" },
  { id: "savings", name: "Savings & school fees" }, { id: "units", name: "Units & measures" }, { id: "health", name: "Health basics" },
  { id: "docs", name: "Document checklists" }, { id: "holidays", name: "Holidays & travel" }, { id: "phrases", name: "Phrasebook with voice" },
  { id: "invoice", name: "Invoice maker" }, { id: "usd", name: "Dollar income tracker" }, { id: "power", name: "Power planner" },
  { id: "qr", name: "Link & QR generator" }, { id: "phish", name: "Phishing & URL checker" }, { id: "jobs", name: "Job & gig tracker" },
];
export const UTILITY_KEYS = ["light", "fuel", "price", "rates", "tax", "ajo", "bills", "codes", "scam"] as const;

/** The six groups every tool, utility and page belongs to. u = live utility, t = toolkit tool, p = standalone page. */
export type GroupItem = { k: "u" | "t" | "p"; id: string };
export const GROUPS6: { name: string; pcm: string; items: GroupItem[] }[] = [
  { name: "Power & fuel", pcm: "Light & fuel", items: [{ k: "u", id: "light" }, { k: "u", id: "fuel" }, { k: "t", id: "power" }] },
  { name: "Market & rates", pcm: "Market & rates", items: [{ k: "u", id: "price" }, { k: "u", id: "rates" }, { k: "u", id: "tax" }, { k: "t", id: "usd" }] },
  { name: "My business", pcm: "My business", items: [{ k: "t", id: "shop" }, { k: "t", id: "debts" }, { k: "t", id: "invoice" }, { k: "t", id: "jobs" }, { k: "t", id: "qr" }] },
  { name: "Savings & bills", pcm: "Savings & bills", items: [{ k: "u", id: "ajo" }, { k: "t", id: "savings" }, { k: "u", id: "bills" }, { k: "t", id: "data" }] },
  { name: "Safe & verified", pcm: "Safe & verified", items: [{ k: "u", id: "scam" }, { k: "t", id: "phish" }, { k: "p", id: "nafdac" }, { k: "u", id: "codes" }] },
  { name: "Life & health", pcm: "Life & health", items: [{ k: "t", id: "health" }, { k: "t", id: "docs" }, { k: "t", id: "holidays" }, { k: "t", id: "phrases" }, { k: "t", id: "units" }] },
];
