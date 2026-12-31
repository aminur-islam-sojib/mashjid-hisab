"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Globe,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const DEMO_MOSQUE_PATH = "/m/baitun-noor-demo";
const DEMO_RECEIPT_CODE = "DEMO-VERIFY-0001";

export function MarketingTransparencySpotlight() {
  const router = useRouter();
  const [receiptCode, setReceiptCode] = React.useState("");

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = receiptCode.trim();
    if (clean) {
      router.push(`/verify-receipt/${encodeURIComponent(clean)}`);
    }
  };

  return (
    <section id="transparency" className="py-16 sm:py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs uppercase tracking-widest font-bold text-primary">
            Radical Openness
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-heading text-foreground">
            Inspire Generosity With Live Transparency
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
            Give your congregation a live public portal and instant receipt authentication.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mt-12">
          {/* Left Column: Public Transparency Portal */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 rounded-3xl border border-border/80 bg-card shadow-xs space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border/60">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-foreground">
                      Public Transparency Showcase
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Live read-only portal for your congregation
                    </p>
                  </div>
                </div>
                <Link href={DEMO_MOSQUE_PATH} target="_blank">
                  <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                    <span>View Live Demo</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>

              <div className="space-y-4 text-sm text-foreground/80 leading-relaxed">
                <p>
                  Every mosque gets a dedicated, mobile-friendly public URL you can share with donors:
                </p>
                <Link
                  href={DEMO_MOSQUE_PATH}
                  target="_blank"
                  className="px-3.5 py-2.5 rounded-lg bg-secondary/50 hover:bg-secondary/80 border border-primary/20 font-mono text-xs text-primary flex items-center justify-between gap-2 transition-colors"
                >
                  <span className="truncate">{DEMO_MOSQUE_PATH}</span>
                  <span className="text-[10px] font-sans font-semibold uppercase px-2 py-0.5 rounded bg-primary text-primary-foreground shrink-0">
                    Live Demo
                  </span>
                </Link>
                <p>
                  Congregations see fund balances, campaign milestones, and monthly summaries—while
                  private member and donor details stay completely protected.
                </p>
              </div>

              <div className="pt-4 border-t border-border/60 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                  <span>Real-time Fund Allocation</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                  <span>Zero Donor Privacy Exposure</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                  <span>Shareable on WhatsApp &amp; SMS</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                  <span>Toggleable by Mosque Admin</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Instant Receipt Verification */}
          <div className="lg:col-span-5">
            <Card className="p-6 sm:p-8 bg-card border-primary/30 shadow-md space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-secondary text-primary flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-foreground">
                    Verify a Donor Receipt
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Instant anti-tamper receipt authentication
                  </p>
                </div>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed">
                Enter any receipt verification code to confirm it was recorded in the mosque ledger.
              </p>

              <form onSubmit={handleVerifySubmit} className="space-y-3">
                <div className="space-y-1.5">
                  <label htmlFor="receipt-input" className="text-xs font-semibold text-foreground">
                    Verification Code
                  </label>
                  <div className="relative">
                    <input
                      id="receipt-input"
                      type="text"
                      value={receiptCode}
                      onChange={(e) => setReceiptCode(e.target.value)}
                      placeholder={`e.g. ${DEMO_RECEIPT_CODE}`}
                      className="w-full h-10 pl-3.5 pr-10 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-mono"
                    />
                    <Search className="w-4 h-4 text-muted-foreground absolute right-3.5 top-3 pointer-events-none" />
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground pt-0.5">
                    <span>Try sample:</span>
                    <button
                      type="button"
                      onClick={() => setReceiptCode(DEMO_RECEIPT_CODE)}
                      className="font-mono text-primary hover:underline cursor-pointer"
                    >
                      {DEMO_RECEIPT_CODE}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full h-10 gap-2 font-semibold justify-center"
                  disabled={!receiptCode.trim()}
                >
                  <ShieldCheck className="w-4 h-4" />
                  Verify Official Receipt
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
