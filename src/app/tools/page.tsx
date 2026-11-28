import type { Metadata } from "next";
import { PageShell } from "@/components/site/PageShell";
import { ToolsHub } from "@/components/tools/ToolsHub";

export const metadata: Metadata = {
  title: "Toolkit — Naija Hub",
  description: "Data budget, savings and school fees, health basics, document checklists, dollar income tracker and phishing checker.",
};

export default function ToolsPage() {
  return (
    <PageShell wide="xl">
      <ToolsHub />
    </PageShell>
  );
}
