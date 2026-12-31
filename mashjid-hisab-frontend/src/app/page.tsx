import type { Metadata } from "next";
import { MarketingNavbar } from "@/components/marketing/navbar";
import { MarketingHero } from "@/components/marketing/hero";
import { MarketingFeatures } from "@/components/marketing/features";
import { MarketingWorkflow } from "@/components/marketing/workflow";
import { MarketingGovernance } from "@/components/marketing/governance";
import { MarketingTransparencySpotlight } from "@/components/marketing/transparency-spotlight";
import { MarketingFaq } from "@/components/marketing/faq";
import { MarketingCta } from "@/components/marketing/cta";
import { MarketingFooter } from "@/components/marketing/footer";
import { MarketingMotionProvider } from "@/components/marketing/motion-provider";

export const metadata: Metadata = {
  title: "Mosque Management — Modern Financial Governance & Amanah for Masjids",
  description:
    "The purpose-built financial operating system for mosque committees, treasurers, and imams. Featuring dual-control approvals, strict Zakat fund segregation, Jummah box counting, and public community transparency.",
};

export default function RootHomePage() {
  return (
    <MarketingMotionProvider>
      <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors selection:bg-primary/20 selection:text-primary">
        <MarketingNavbar />
        <main className="flex-1">
          <MarketingHero />
          <MarketingFeatures />
          <MarketingWorkflow />
          <MarketingGovernance />
          <MarketingTransparencySpotlight />
          <MarketingFaq />
          <MarketingCta />
        </main>
        <MarketingFooter />
      </div>
    </MarketingMotionProvider>
  );
}
