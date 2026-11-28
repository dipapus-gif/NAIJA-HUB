import type { Metadata } from "next";
import { PageShell } from "@/components/site/PageShell";
import { ApartmentFinder } from "@/components/site/ApartmentFinder";

export const metadata: Metadata = {
  title: "Apartment finder — closest places to rent, on Google Maps",
  description: "See apartments, agents and short-lets nearest to you or to any area, on Google Maps.",
};

export default function Page() {
  return (
    <PageShell wide="xl">
      <ApartmentFinder />
    </PageShell>
  );
}
