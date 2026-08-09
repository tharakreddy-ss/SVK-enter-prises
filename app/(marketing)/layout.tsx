import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { WhatsAppFab } from "@/components/marketing/whatsapp-fab";
import { getCustomerSession } from "@/lib/customer-auth";

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const customer = await getCustomerSession();

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <SiteHeader customerName={customer?.name ?? null} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <WhatsAppFab />
    </div>
  );
}
