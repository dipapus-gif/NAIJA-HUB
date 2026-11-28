import type { Metadata } from "next";
import { PageShell } from "@/components/site/PageShell";
import { FlightSearch } from "@/components/site/FlightSearch";

export const metadata: Metadata = {
  title: "Local flights — compare and book within Nigeria",
  description: "Pick your airports and dates, compare fares, and book on the airline's own site.",
};

export default function Page() {
  return (
    <PageShell wide="xl">
      <FlightSearch />
    </PageShell>
  );
}
