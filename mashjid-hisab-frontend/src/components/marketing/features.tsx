import * as React from "react";
import {
  ShieldCheck,
  PiggyBank,
  Receipt,
  Users,
  Eye,
  FileCheck,
} from "lucide-react";
import { Card } from "@/components/ui/card";

export function MarketingFeatures() {
  const features = [
    {
      icon: ShieldCheck,
      title: "Dual-Control Approvals",
      badge: "Governance",
      description:
        "Staff and treasurer expenses require a second authorized sign-off before funds are disbursed.",
    },
    {
      icon: PiggyBank,
      title: "Isolated Zakat & Funds",
      badge: "Shariah Compliant",
      description:
        "Keep Zakat, Sadaqah, and Building funds in segregated sub-ledgers so restricted money is never commingled.",
    },
    {
      icon: Receipt,
      title: "Jummah Box Counting",
      badge: "Cash Custody",
      description:
        "Log note-by-note cash counts with multi-witness signatures before posting directly to mosque accounts.",
    },
    {
      icon: Users,
      title: "Chanda & Member Dues",
      badge: "Subscriptions",
      description:
        "Manage member families, monthly Chanda dues, and project pledges with clear payment statuses.",
    },
    {
      icon: FileCheck,
      title: "Verifiable Digital Receipts",
      badge: "Audit Integrity",
      description:
        "Issue receipts with unique verification codes donors can authenticate online in seconds.",
    },
    {
      icon: Eye,
      title: "Public Transparency Portal",
      badge: "Donor Trust",
      description:
        "Share read-only fund balances, monthly summaries, and campaign progress without exposing private donor details.",
    },
  ];

  return (
    <section id="features" className="py-16 sm:py-24 bg-secondary/20 border-y border-border/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs uppercase tracking-widest font-bold text-primary">
            Purpose-Built For Masjids
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-heading text-foreground">
            Everything Your Committee Needs to Uphold Amanah
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
            Built specifically for Islamic governance, cash collections, restricted charity funds,
            and community trust.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 mt-12">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <Card
                key={feat.title}
                className="p-6 hover:border-primary/40 hover:shadow-md transition-all duration-200 group bg-card"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="w-11 h-11 rounded-xl bg-secondary text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-secondary text-primary border border-primary/20">
                    {feat.badge}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-bold font-heading text-foreground mt-4 mb-2">
                  {feat.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feat.description}
                </p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
