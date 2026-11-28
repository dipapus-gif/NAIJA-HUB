import type { Metadata } from "next";
import { PriceAdmin } from "@/components/site/PriceAdmin";

export const metadata: Metadata = { title: "Update prices", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <main className="min-h-screen bg-[#04140f] text-white px-4 py-8">
      <PriceAdmin />
    </main>
  );
}
