"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Globe,
  ShieldCheck,
  ExternalLink,
  Search,
  Landmark,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EASE_CALM, VIEWPORT_ONCE, Reveal } from "./motion-primitives";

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
    <section
      id="transparency"
      className="relative overflow-hidden py-16 sm:py-24 bg-[#eff7f3] dark:bg-secondary/20 border-y border-[#dbeae2] dark:border-border/50"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 600 160"
        className="pointer-events-none absolute bottom-0 left-0 w-96 sm:w-[460px] text-[#cfe4da]/60 dark:text-emerald-950/50 fill-current"
      >
        <path d="M0 160V115h45V78l8-28 8 28v37h34V92c0-26 18-46 42-52 24 6 42 26 42 52v23h28V68l6-22 6 22v47h38V95c0-20 14-35 32-40 18 5 32 20 32 40v20h40v45H0z" />
      </svg>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Copy */}
          <Reveal className="lg:col-span-5 space-y-4">
            <span className="text-xs uppercase tracking-widest font-bold text-primary">
              Public Transparency
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-heading text-foreground leading-tight">
              Inspire Trust With Live Portals &amp; Verified Receipts
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Every mosque receives a read-only public transparency page and anti-tamper receipt
              verification—so donors always know their contribution reached its intended fund.
            </p>
            <div className="pt-2">
              <Link href={DEMO_MOSQUE_PATH} target="_blank">
                <Button className="group rounded-full bg-[#065a42] hover:bg-[#044734] text-white gap-2 px-6">
                  <span>Open Demo Transparency Portal</span>
                  <ExternalLink className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Button>
              </Link>
            </div>
          </Reveal>

          {/* Right: Two Floating Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: -8 }}
              whileHover={{ y: -14 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.55, ease: EASE_CALM }}
            >
              <Card className="h-full p-6 bg-card border-border/80 shadow-lg rounded-3xl flex flex-col justify-between gap-5">
                <div className="space-y-3 text-center">
                  <div className="mx-auto w-11 h-11 rounded-full bg-[#065a42] text-white flex items-center justify-center shadow-sm">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold font-heading text-foreground">
                      Verify a Receipt
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      Authenticate any donation code against the ledger.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleVerifySubmit} className="space-y-3">
                  <div className="relative">
                    <input
                      id="receipt-input"
                      type="text"
                      value={receiptCode}
                      onChange={(e) => setReceiptCode(e.target.value)}
                      placeholder={`e.g. ${DEMO_RECEIPT_CODE}`}
                      className="w-full h-10 pl-3.5 pr-9 rounded-xl border border-border bg-background text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-mono"
                    />
                    <Search className="w-4 h-4 text-muted-foreground absolute right-3 top-3 pointer-events-none" />
                  </div>
                  <div className="text-[11px] text-muted-foreground text-center">
                    Sample:{" "}
                    <button
                      type="button"
                      onClick={() => setReceiptCode(DEMO_RECEIPT_CODE)}
                      className="font-mono text-primary hover:underline cursor-pointer"
                    >
                      {DEMO_RECEIPT_CODE}
                    </button>
                  </div>
                  <Button
                    type="submit"
                    className="w-full rounded-full bg-[#065a42] hover:bg-[#044734] text-white h-9 text-xs font-semibold"
                    disabled={!receiptCode.trim()}
                  >
                    Verify Official Receipt
                  </Button>
                </form>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 34 }}
              whileInView={{ opacity: 1, y: 8 }}
              whileHover={{ y: 2 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.55, delay: 0.1, ease: EASE_CALM }}
            >
              <Card className="h-full p-6 bg-card border-border/80 shadow-lg rounded-3xl flex flex-col justify-between gap-5">
                <div className="space-y-3 text-center">
                  <div className="mx-auto w-11 h-11 rounded-xl bg-[#e7f3ed] dark:bg-emerald-950/60 text-[#065a42] dark:text-emerald-400 flex items-center justify-center">
                    <Landmark className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold font-heading text-foreground">
                      Live Public Portal
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      Shareable read-only financial summary for your congregation.
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="px-3 py-2 rounded-lg bg-[#eff7f3] dark:bg-secondary/40 border border-primary/15 font-mono text-[11px] text-primary flex items-center justify-between gap-2">
                    <span className="truncate">{DEMO_MOSQUE_PATH}</span>
                    <Globe className="w-3.5 h-3.5 shrink-0" />
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={VIEWPORT_ONCE}
                      transition={{ duration: 0.8, delay: 0.2, ease: EASE_CALM }}
                      className="h-full w-3/4 rounded-full origin-left bg-[#065a42] dark:bg-emerald-500"
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground text-center">
                    Zero private donor or contact details exposed
                  </p>
                </div>

                <Link href={DEMO_MOSQUE_PATH} target="_blank" className="block">
                  <Button
                    variant="outline"
                    className="w-full rounded-full h-9 text-xs font-semibold gap-1.5"
                  >
                    <span>View Live Demo</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
