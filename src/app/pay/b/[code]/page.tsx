import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { ensurePayTables, COMMISSION, LIMITS } from "@/lib/pay";
import { PageShell } from "@/components/site/PageShell";
import { PayBusiness } from "@/components/site/PayBusiness";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Pay a business", robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!/^[a-f0-9]{8}$/.test(code)) notFound();
  await ensurePayTables();
  const r = await db.execute(sql`SELECT name FROM pay_businesses WHERE code=${code} AND active`);
  const biz = r.rows[0] as { name: string } | undefined;
  if (!biz) notFound();
  return (
    <PageShell wide="xl">
      <PayBusiness code={code} name={biz.name} percent={COMMISSION.percent} minNaira={COMMISSION.minKobo / 100} maxNaira={COMMISSION.maxKobo / 100} limits={LIMITS} enabled={!!process.env.PAYSTACK_SECRET_KEY} />
    </PageShell>
  );
}
