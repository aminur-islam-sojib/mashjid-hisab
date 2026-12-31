import * as React from "react";
import { FileText, Laptop, Check } from "lucide-react";

const STEPS = [
  {
    icon: FileText,
    title: "Register Your Mosque",
    description:
      "Create your mosque workspace in under two minutes and configure cash boxes, banks, and funds.",
    active: false,
  },
  {
    icon: Laptop,
    title: "Record & Approve Together",
    description:
      "Invite committee roles, log Jummah counts, track Chanda dues, and approve expenses jointly.",
    active: false,
  },
  {
    icon: Check,
    title: "Publish Verified Reports",
    description:
      "Close periods cleanly and share your live public transparency link with the congregation.",
    active: true,
  },
];

export function MarketingWorkflow() {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden py-16 sm:py-24 bg-[#eff7f3] dark:bg-secondary/20 border-y border-[#dbeae2] dark:border-border/50"
    >
      {/* Subtle sweeping wave accents matching the mockup */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-0 w-72 h-72 rounded-full bg-[#dceee5]/70 dark:bg-emerald-950/30 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 w-80 h-80 rounded-full bg-[#dceee5]/70 dark:bg-emerald-950/30 blur-2xl"
      />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
          <span className="text-xs uppercase tracking-widest font-bold text-primary">
            Simple 3-Step Flow
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-heading text-foreground">
            How Masjids Get Started
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
            Move from paper notebooks to transparent digital governance in a single afternoon.
          </p>
        </div>

        {/* Connected 3-Circle Timeline */}
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
          {/* Connecting line on desktop */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-10 left-[18%] right-[18%] h-px border-t-2 border-dashed border-[#c2dbd0] dark:border-emerald-800/60"
          />

          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="relative flex flex-col items-center text-center">
                <div className="relative z-10 p-2 rounded-full bg-white/90 dark:bg-card shadow-sm border border-[#d6e6de] dark:border-border/70">
                  <div
                    className={`w-16 h-16 rounded-full flex items-center justify-center transition-transform hover:scale-105 ${
                      item.active
                        ? "bg-[#065a42] text-white shadow-md"
                        : "bg-[#eaf4ef] dark:bg-emerald-950/60 text-[#065a42] dark:text-emerald-400"
                    }`}
                  >
                    <Icon className="w-7 h-7" />
                  </div>
                </div>
                <span className="mt-4 text-[11px] font-bold uppercase tracking-wider text-primary">
                  Step 0{idx + 1}
                </span>
                <h3 className="mt-1.5 text-base font-bold font-heading text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xs">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
