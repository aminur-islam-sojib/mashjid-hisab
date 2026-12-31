"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Users,
  TrendingUp,
  FileText,
  HeartHandshake,
  Receipt,
  ShieldCheck,
} from "lucide-react";
import {
  EASE_CALM,
  VIEWPORT_ONCE,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from "./motion-primitives";

const FEATURES = [
  {
    icon: Users,
    title: "Members & Families",
    description: "Organize households, Chanda plans, and committee roles.",
  },
  {
    icon: TrendingUp,
    title: "Live Fund Tracking",
    description: "Monitor General, Zakat, and Building balances in real time.",
  },
  {
    icon: FileText,
    title: "Audit-Ready Ledgers",
    description: "Record every donation, expense, and transfer cleanly.",
  },
  {
    icon: HeartHandshake,
    title: "Zakat Isolation",
    description: "Keep restricted charity funds strictly separated.",
  },
  {
    icon: Receipt,
    title: "Jummah Box Counts",
    description: "Multi-witness note-by-note cash counting sessions.",
  },
  {
    icon: ShieldCheck,
    title: "Dual-Control Safety",
    description: "Maker-checker approval before funds leave the treasury.",
  },
];

export function MarketingFeatures() {
  return (
    <section
      id="features"
      className="relative overflow-hidden py-16 sm:py-24 bg-[#fafcfa] dark:bg-background"
    >
      {/* Subtle decorative arch silhouettes on the top-left matching the mockup */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 left-8 w-44 h-64 rounded-t-full bg-[#e6f1eb]/45 dark:bg-emerald-950/20 blur-xs"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-40 w-28 h-48 rounded-t-full bg-[#e6f1eb]/30 dark:bg-emerald-950/15"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Heading + 3x2 Compact Icon Cards */}
          <div className="lg:col-span-7 space-y-8">
            <Reveal className="space-y-3 max-w-xl">
              <span className="text-xs uppercase tracking-widest font-bold text-primary">
                Purpose-Built For Masjids
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-heading text-foreground leading-tight">
                Everything Your Committee Needs to Uphold Amanah
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                Designed around Islamic governance, cash custody, restricted charity funds, and
                community trust.
              </p>
            </Reveal>

            <StaggerGroup
              stagger={0.07}
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4"
            >
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <StaggerItem key={feat.title}>
                    <div className="group h-full p-5 rounded-2xl bg-card border border-border/70 shadow-xs hover:shadow-md hover:-translate-y-0.5 hover:border-primary/35 transition-all duration-200 flex flex-col items-start gap-3">
                      <div className="w-11 h-11 rounded-xl bg-[#e7f3ed] dark:bg-emerald-950/60 text-[#065a42] dark:text-emerald-400 flex items-center justify-center group-hover:bg-[#065a42] group-hover:text-white transition-colors">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-sm font-bold font-heading text-foreground">
                          {feat.title}
                        </h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {feat.description}
                        </p>
                      </div>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          </div>

          {/* Right: Pointed-Arch Framed Mosque Visual */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.65, delay: 0.1, ease: EASE_CALM }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-md aspect-[4/4.3]">
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-t-[240px] rounded-b-[48px] bg-gradient-to-b from-[#dcece4] to-transparent dark:from-emerald-950/50 dark:to-transparent"
              />
              <div className="relative w-full h-full overflow-hidden rounded-t-[220px] rounded-b-[36px] border border-[#cde0d6] dark:border-emerald-900/50 shadow-lg bg-[#e8f2ec] dark:bg-card">
                <Image
                  src="/images/hero-mosque-bg.png"
                  alt="Sunlit mosque architecture framed in an Islamic arch"
                  fill
                  sizes="(max-width: 1024px) 100vw, 420px"
                  className="object-cover object-[80%_35%] scale-125"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#065a42]/20 via-transparent to-transparent"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute -top-2 right-6 w-8 h-8 rotate-45 rounded-xs bg-[#dcece4]/90 dark:bg-emerald-900/50 border border-[#c2dcd0]/70 dark:border-emerald-800/60"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
