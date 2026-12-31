"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Landmark,
  Play,
  ShieldCheck,
  Users,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";

export function MarketingHero() {
  const { user, activeMosqueId, isLoading } = useAuth();
  const dashboardHref =
    user?.role === "SUPER_ADMIN"
      ? "/super-admin"
      : activeMosqueId
        ? `/mosques/${activeMosqueId}/dashboard`
        : "/mosques";

  return (
    <section className="relative overflow-hidden min-h-[540px] sm:min-h-[600px] lg:min-h-[660px] flex items-center">
      {/* Full-bleed background artwork matching the golden dusk reference */}
      <Image
        src="/images/hero-mosque-bg.png"
        alt="Serene white mosque with emerald dome at golden dusk"
        fill
        priority
        sizes="100vw"
        className="object-cover object-[72%_center] lg:object-right pointer-events-none select-none"
      />

      {/* Soft readability scrim — subtle on desktop light mode, stronger on mobile & dark mode */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#f8fbf8]/90 via-[#f8fbf8]/65 to-transparent lg:from-[#f8fbf8]/35 lg:via-transparent lg:to-transparent dark:from-background/95 dark:via-background/80 dark:to-background/30 pointer-events-none"
      />

      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
        <div className="max-w-xl space-y-6">
          {/* Eyebrow Pill Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#e3f0e9]/95 dark:bg-emerald-950/70 text-[#0b5a42] dark:text-emerald-300 border border-[#cce2d7] dark:border-emerald-800/60 text-xs sm:text-sm font-medium shadow-xs backdrop-blur-xs">
            <Landmark className="w-3.5 h-3.5 shrink-0" />
            <span>Modern Masjid Management</span>
          </div>

          {/* Main Headline — uses existing project font-heading (no new font loaded) */}
          <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight font-heading text-[#0c231c] dark:text-foreground leading-[1.1]">
            Manage Your Masjid
            <span className="block italic text-[#055b42] dark:text-emerald-400 mt-1">
              Smarter &amp; Together
            </span>
          </h1>

          {/* Concise Subtitle */}
          <p className="text-base sm:text-lg text-[#455a53] dark:text-muted-foreground leading-relaxed max-w-md">
            A modern solution to manage your masjid, streamline operations, and
            build a more connected community.
          </p>

          {/* CTA Row */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            {!isLoading && user ? (
              <Link href={dashboardHref}>
                <Button
                  size="lg"
                  className="h-12 px-7 rounded-full gap-2 text-sm sm:text-base font-semibold bg-[#065a42] hover:bg-[#044734] text-white shadow-md transition-colors"
                >
                  <span>
                    {user.role === "SUPER_ADMIN"
                      ? "Open Super Admin"
                      : "Open Mosque Dashboard"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            ) : (
              <Link href="/register">
                <Button
                  size="lg"
                  className="h-12 px-7 rounded-full gap-2 text-sm sm:text-base font-semibold bg-[#065a42] hover:bg-[#044734] text-white shadow-md transition-colors"
                >
                  <span>Register Your Mosque</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            )}

            <a
              href="#how-it-works"
              className="group inline-flex items-center gap-2.5 text-sm font-semibold text-[#0c4a38] dark:text-emerald-300 hover:text-[#043628] dark:hover:text-emerald-200 transition-colors"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#b9d3c6] dark:border-emerald-800 bg-white/80 dark:bg-card/80 text-[#065a42] dark:text-emerald-400 shadow-xs group-hover:scale-105 group-hover:bg-white dark:group-hover:bg-card transition-all">
                <Play className="w-4 h-4 fill-current ml-0.5" />
              </span>
              <span>Learn More</span>
            </a>
          </div>

          {/* Trust Indicators Strip */}
          <div className="pt-6 sm:pt-8">
            <div className="inline-flex flex-wrap items-center gap-y-3 sm:divide-x sm:divide-[#c7dad0] dark:sm:divide-border/70">
              <div className="flex items-center gap-2 pr-5 text-[#2d4a40] dark:text-muted-foreground">
                <ShieldCheck className="w-5 h-5 text-[#065a42] dark:text-emerald-400 shrink-0" />
                <span className="text-xs font-medium leading-tight">
                  Transparent
                  <br />
                  Operations
                </span>
              </div>

              <div className="flex items-center gap-2 sm:px-5 pr-5 text-[#2d4a40] dark:text-muted-foreground">
                <Users className="w-5 h-5 text-[#065a42] dark:text-emerald-400 shrink-0" />
                <span className="text-xs font-medium leading-tight">
                  Stronger
                  <br />
                  Community
                </span>
              </div>

              <div className="flex items-center gap-2 sm:pl-5 text-[#2d4a40] dark:text-muted-foreground">
                <TrendingUp className="w-5 h-5 text-[#065a42] dark:text-emerald-400 shrink-0" />
                <span className="text-xs font-medium leading-tight">
                  Better
                  <br />
                  Management
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
