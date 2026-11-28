export const TOOL_LIST: { id: string; name: string }[] = [
  { id: "data", name: "Data & airtime budget" }, { id: "savings", name: "Savings & school fees" }, { id: "health", name: "Health basics" },
  { id: "docs", name: "Document checklists" }, { id: "usd", name: "Dollar income tracker" }, { id: "phish", name: "Phishing & URL checker" },
];
/** Standalone pages that sit inside a group. */
export const PAGE_NAMES: Record<string, string> = { nafdac: "NAFDAC checker", flights: "Local flights", apartments: "Apartment finder" };
export const UTILITY_KEYS = ["light", "fuel", "price", "rates", "tax", "ajo", "bills", "codes", "scam"] as const;

/** The six groups every tool, utility and page belongs to. u = live utility, t = toolkit tool, p = standalone page. */
export type GroupItem = { k: "u" | "t" | "p"; id: string };
export const GROUPS6: { name: string; pcm: string; items: GroupItem[] }[] = [
  { name: "Power & fuel", pcm: "Light & fuel", items: [{ k: "u", id: "light" }, { k: "u", id: "fuel" }] },
  { name: "Market & rates", pcm: "Market & rates", items: [{ k: "u", id: "price" }, { k: "u", id: "rates" }, { k: "u", id: "tax" }, { k: "t", id: "usd" }] },
  { name: "Savings & bills", pcm: "Savings & bills", items: [{ k: "u", id: "ajo" }, { k: "t", id: "savings" }, { k: "u", id: "bills" }, { k: "t", id: "data" }] },
  { name: "Safe & verified", pcm: "Safe & verified", items: [{ k: "u", id: "scam" }, { k: "t", id: "phish" }, { k: "p", id: "nafdac" }, { k: "u", id: "codes" }] },
  { name: "Life & health", pcm: "Life & health", items: [{ k: "t", id: "health" }, { k: "t", id: "docs" }] },
  { name: "Travel & home", pcm: "Travel & house", items: [{ k: "p", id: "flights" }, { k: "p", id: "apartments" }] },
];
