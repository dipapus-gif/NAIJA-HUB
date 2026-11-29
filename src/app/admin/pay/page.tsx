import type { Metadata } from "next";
import { PayAdmin } from "@/components/site/PayAdmin";

export const metadata: Metadata = { title: "Payments admin", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <main className="min-h-screen bg-[#04140f] text-white px-4 py-8">
      <PayAdmin />
    </main>
  );
}
