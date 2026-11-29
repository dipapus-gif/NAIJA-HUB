import type { Metadata } from "next";
import { PageShell } from "@/components/site/PageShell";
import { PayDone } from "@/components/site/PayDone";

export const metadata: Metadata = { title: "Payment status", robots: { index: false } };

export default function Page() {
  return (
    <PageShell wide="xl">
      <PayDone />
    </PageShell>
  );
}
