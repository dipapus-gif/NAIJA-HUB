import type { Metadata } from "next";
import { PageShell } from "@/components/site/PageShell";
import { PayHome } from "@/components/site/PayHome";

export const metadata: Metadata = { title: "Pay in the app", description: "Pay a business through Naija Hub, with the fee shown before you pay." };

export default function Page() {
  return (
    <PageShell wide="xl">
      <PayHome />
    </PageShell>
  );
}
