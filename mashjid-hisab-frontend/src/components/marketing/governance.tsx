"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Users,
  TrendingUp,
  FileText,
  Landmark,
  BarChart3,
  Clock,
  CheckCircle2,
} from "lucide-react";
import {
  EASE_CALM,
  VIEWPORT_ONCE,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from "./motion-primitives";

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Dual-Control Approvals",
    description: "Every disbursement requires maker-checker sign-off.",
  },
  {
    icon: Users,
    title: "Role-Based Access",
    description: "Admin, Treasurer, Committee, Staff & Member views.",
  },
  {
    icon: TrendingUp,
    title: "Segregated Funds",
    description: "Strict isolation for Zakat, Sadaqah & Building funds.",
  },
  {
    icon: FileText,
    title: "Immutable Audit Log",
    description: "Track who recorded, approved, or voided every entry.",
  },
];

const BAR_HEIGHTS = [38, 56, 46, 72, 60, 84, 68, 92, 76, 88];

export function MarketingGovernance() {
  return (
    <section
      id="governance"
      className="relative overflow-hidden py-16 sm:py-24 bg-[#fafcfa] dark:bg-background"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left: Elevated Dashboard Preview Card */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="relative w-full max-w-lg">
              <div
                aria-hidden="true"
                className="absolute -left-6 -top-6 w-56 h-72 rounded-t-full bg-gradient-to-b from-[#d8ebe1] to-transparent dark:from-emerald-950/60 dark:to-transparent"
              />

              <motion.div
                initial={{ opacity: 0, y: 28, rotate: -3 }}
                whileInView={{ opacity: 1, y: 0, rotate: -1 }}
                whileHover={{ rotate: 0, y: -4 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.65, ease: EASE_CALM }}
                className="relative rounded-2xl border border-border/80 bg-card shadow-xl overflow-hidden flex"
              >
                {/* Mini emerald sidebar */}
                <div className="w-12 sm:w-14 bg-[#065a42] text-white/80 flex flex-col items-center py-4 gap-4 shrink-0">
                  <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center text-white">
                    <Landmark className="w-4 h-4" />
                  </div>
                  <BarChart3 className="w-4 h-4 text-white" />
                  <Users className="w-4 h-4 opacity-70" />
                  <ShieldCheck className="w-4 h-4 opacity-70" />
                  <FileText className="w-4 h-4 opacity-70" />
                </div>

                {/* Main mock dashboard body */}
                <div className="flex-1 p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-border/60">
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-foreground">
                        Baitun Noor Jame Mosque
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Live Treasury &amp; Dual-Control Overview
                      </p>
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                      Audit Active
                    </span>
                  </div>

                  {/* Mini KPI row */}
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="p-2.5 rounded-xl bg-muted/40 border border-border/50">
                      <p className="text-[10px] text-muted-foreground">Treasury</p>
                      <p className="text-xs sm:text-sm font-bold font-heading text-foreground mt-0.5">
                        ৳ 1.84L
                      </p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-muted/40 border border-border/50">
                      <p className="text-[10px] text-muted-foreground">Zakat Fund</p>
                      <p className="text-xs sm:text-sm font-bold font-heading text-[#065a42] dark:text-emerald-400 mt-0.5">
                        ৳ 42.5K
                      </p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/50 dark:border-amber-800/40">
                      <p className="text-[10px] text-amber-700 dark:text-amber-300 flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" /> Queue
                      </p>
                      <p className="text-xs sm:text-sm font-bold font-heading text-amber-800 dark:text-amber-200 mt-0.5">
                        2 Pending
                      </p>
                    </div>
                  </div>

                  {/* Animated growing emerald bar chart */}
                  <div className="p-3 rounded-xl bg-background border border-border/60">
                    <div className="flex items-center justify-between text-[11px] mb-3">
                      <span className="font-semibold text-foreground">Monthly Collections</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">+14.2%</span>
                    </div>
                    <div className="flex items-end justify-between gap-1.5 h-24">
                      {BAR_HEIGHTS.map((h, i) => (
                        <motion.div
                          key={i}
                          initial={{ scaleY: 0 }}
                          whileInView={{ scaleY: 1 }}
                          viewport={VIEWPORT_ONCE}
                          transition={{
                            duration: 0.55,
                            delay: 0.15 + i * 0.05,
                            ease: EASE_CALM,
                          }}
                          className="flex-1 rounded-t-sm origin-bottom bg-gradient-to-t from-[#065a42] to-[#3aa585] dark:from-emerald-700 dark:to-emerald-400"
                          style={{ height: `${h}%` }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span>Maker-checker policy enforced on all expenses</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Right: Heading + 2x2 Feature Cards */}
          <div className="lg:col-span-6 space-y-6">
            <Reveal className="space-y-3">
              <span className="text-xs uppercase tracking-widest font-bold text-primary">
                Amanah &amp; Governance
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-heading text-foreground leading-tight">
                Structural Accountability Built Into Every Screen
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                Replace paper registers and single-key custody with clear separation of duties,
                live balances, and tamper-proof audit logs.
              </p>
            </Reveal>

            <StaggerGroup stagger={0.08} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <StaggerItem key={item.title}>
                    <div className="h-full p-4 sm:p-5 rounded-2xl bg-card border border-border/70 shadow-xs hover:shadow-md hover:-translate-y-0.5 hover:border-primary/35 transition-all flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-[#e7f3ed] dark:bg-emerald-950/60 text-[#065a42] dark:text-emerald-400 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <h3 className="text-sm font-bold font-heading text-foreground">
                          {item.title}
                        </h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          </div>
        </div>
      </div>
    </section>
  );
}
