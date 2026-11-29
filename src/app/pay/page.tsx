import type { Metadata } from "next";
import { PageShell } from "@/components/site/PageShell";
import { COMMISSION } from "@/lib/pay";
import { vtConfigured } from "@/lib/vtpass";
import { PayHome } from "@/components/site/PayHome";

export const metadata: Metadata = { title: "Pay in the app", description: "Pay a business through Naija Hub, with the fee shown before you pay." };

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <PageShell wide="xl">
      <PayHome percent={COMMISSION.percent} minNaira={COMMISSION.minKobo / 100} maxNaira={COMMISSION.maxKobo / 100} billsEnabled={!!process.env.PAYSTACK_SECRET_KEY && vtConfigured()} />
    </PageShell>
  );
}
