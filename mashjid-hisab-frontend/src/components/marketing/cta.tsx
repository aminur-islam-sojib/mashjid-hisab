"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";
import { Reveal } from "./motion-primitives";

export function MarketingCta() {
  const { user, activeMosqueId, isLoading } = useAuth();
  const dashboardHref =
    user?.role === "SUPER_ADMIN"
      ? "/super-admin"
      : activeMosqueId
        ? `/mosques/${activeMosqueId}/dashboard`
        : "/mosques";

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#065a42] via-[#054d39] to-[#033628] text-white py-16 sm:py-20">
      <svg
        aria-hidden="true"
        viewBox="0 0 640 160"
        className="pointer-events-none absolute bottom-0 left-0 w-96 sm:w-[500px] text-black/20 fill-current"
      >
        <path d="M0 160V120h40V80l7-26 7 26v40h32V96c0-25 18-45 40-50 22 5 40 25 40 50v24h26V72l6-22 6 22v48h36V98c0-19 14-34 30-39 16 5 30 20 30 39v22h42v40H0z" />
      </svg>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/10 blur-3xl"
      />

      <Reveal className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
        <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-heading leading-tight">
          Ready to Bring Transparent Governance to Your Mosque?
        </h2>
        <p className="text-white/80 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
          Protect your committee, uphold Amanah, and give donors confidence in every contribution.
        </p>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          {!isLoading && user ? (
            <Link href={dashboardHref}>
              <Button
                size="lg"
                className="group rounded-full bg-white text-[#065a42] hover:bg-white/90 h-12 px-8 font-semibold shadow-lg gap-2"
              >
                <span>
                  {user.role === "SUPER_ADMIN" ? "Open Super Admin" : "Go to Dashboard"}
                </span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </Button>
            </Link>
          ) : (
            <Link href="/register">
              <Button
                size="lg"
                className="group rounded-full bg-white text-[#065a42] hover:bg-white/90 h-12 px-8 font-semibold shadow-lg gap-2"
              >
                <span>Register Your Mosque</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </Button>
            </Link>
          )}
        </div>
      </Reveal>
    </section>
  );
}
