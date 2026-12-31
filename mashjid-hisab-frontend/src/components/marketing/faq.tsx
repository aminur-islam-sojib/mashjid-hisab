"use client";

import * as React from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { EASE_CALM, VIEWPORT_ONCE, Reveal } from "./motion-primitives";

const FAQS = [
  {
    q: "How does dual-control approval prevent disputes?",
    a: "Expenses recorded by staff or treasurers stay pending until a second authorized overseer reviews and approves them—no single person can disburse funds unilaterally.",
  },
  {
    q: "How is Zakat kept separate from utility bills?",
    a: "Each fund (Zakat, Sadaqah, General, Building) has an isolated sub-ledger. The system prevents disbursing restricted charity funds against unrelated expenses.",
  },
  {
    q: "Can donors see summaries without exposing private data?",
    a: "Yes. Every mosque gets a read-only public portal showing aggregated balances, campaigns, and monthly totals while keeping donor names and contact info private.",
  },
  {
    q: "How does weekly Jummah box counting work?",
    a: "Operators log physical bill and coin counts after Jummah, and at least two witnesses confirm the total digitally before it locks into the cash ledger.",
  },
  {
    q: "Can one user belong to multiple mosques?",
    a: "Yes. Users can hold separate roles across multiple mosques and switch workspaces cleanly from one account.",
  },
];

export function MarketingFaq() {
  const [openIdx, setOpenIdx] = React.useState<number | null>(0);

  return (
    <section id="faq" className="py-16 sm:py-24 bg-[#fafcfa] dark:bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Arched Mosque Visual */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.65, ease: EASE_CALM }}
            className="hidden lg:flex lg:col-span-5 justify-center"
          >
            <div className="relative w-full max-w-sm aspect-[4/4.6]">
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-t-[220px] rounded-b-[40px] bg-gradient-to-b from-[#dcece4] to-transparent dark:from-emerald-950/50 dark:to-transparent"
              />
              <div className="relative w-full h-full overflow-hidden rounded-t-[200px] rounded-b-[32px] border border-[#cde0d6] dark:border-emerald-900/50 shadow-lg bg-[#e8f2ec] dark:bg-card">
                <Image
                  src="/images/hero-mosque-bg.png"
                  alt="Mosque dome and minaret framed in a soft arch"
                  fill
                  sizes="380px"
                  className="object-cover object-[76%_28%] scale-125"
                />
              </div>
            </div>
          </motion.div>

          {/* Right: Smooth AnimatePresence Accordion */}
          <div className="lg:col-span-7 space-y-6">
            <Reveal className="space-y-2.5">
              <span className="text-xs uppercase tracking-widest font-bold text-primary">
                Frequently Asked Questions
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-heading text-foreground">
                Clear Answers for Trustees &amp; Treasurers
              </h2>
            </Reveal>

            <div className="space-y-3">
              {FAQS.map((faq, idx) => {
                const isOpen = openIdx === idx;
                return (
                  <div
                    key={faq.q}
                    className="rounded-2xl bg-card border border-border/70 shadow-xs hover:border-primary/35 transition-colors overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-foreground text-sm cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-primary shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key="content"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: EASE_CALM }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-4 text-xs sm:text-sm text-muted-foreground leading-relaxed border-t border-border/40 pt-3">
                            {faq.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
