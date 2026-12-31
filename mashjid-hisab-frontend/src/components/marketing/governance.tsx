import * as React from "react";
import {
  XCircle,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

const COMPARISONS = [
  {
    before: "Solo custody of cash boxes & checks",
    after: "Maker-checker approval before release",
  },
  {
    before: "Zakat mixed into general accounts",
    after: "Isolated sub-ledgers per fund",
  },
  {
    before: "Unwitnessed post-Jummah cash counts",
    after: "Multi-witness frozen count records",
  },
  {
    before: "Misplaced paper receipts & AGM disputes",
    after: "Verifiable receipts & open public portal",
  },
];

const ROLES = [
  { name: "Mosque Admin", desc: "Governance, users & final approvals" },
  { name: "Treasurer", desc: "Accounts, ledgers & bank transfers" },
  { name: "Committee", desc: "Audit oversight & period reviews" },
  { name: "Staff / Collector", desc: "Donation entry & box count witness" },
  { name: "Congregation", desc: "Giving history & verified receipts" },
];

export function MarketingGovernance() {
  return (
    <section id="governance" className="py-16 sm:py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs uppercase tracking-widest font-bold text-primary">
            Amanah &amp; Governance
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-heading text-foreground">
            From Paper Books to Structural Accountability
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
            Protect committee members and build congregation trust with clear separation of duties.
          </p>
        </div>

        {/* Compact Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12 max-w-4xl mx-auto">
          <div className="p-6 rounded-2xl border border-destructive/20 bg-destructive/5 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-destructive/10 text-destructive flex items-center justify-center shrink-0">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-foreground">Traditional Paper Process</h3>
            </div>
            <ul className="space-y-3 text-sm text-foreground/85">
              {COMPARISONS.map((row) => (
                <li key={row.before} className="flex items-center gap-2.5">
                  <XCircle className="w-4 h-4 text-destructive shrink-0" />
                  <span>{row.before}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-6 rounded-2xl border border-primary/30 bg-secondary/15 space-y-4 shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-foreground">With Mosque Management</h3>
            </div>
            <ul className="space-y-3 text-sm text-foreground/85">
              {COMPARISONS.map((row) => (
                <li key={row.after} className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                  <span>{row.after}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Roles Strip */}
        <div className="mt-10 p-6 rounded-2xl border border-border/70 bg-card max-w-5xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-border/60">
            <div>
              <h4 className="text-base font-bold text-foreground">
                Role-Based Separation of Duties (RBAC)
              </h4>
              <p className="text-xs text-muted-foreground">
                Every user only accesses what their role requires.
              </p>
            </div>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-secondary text-primary border border-primary/20 w-fit">
              Least-Privilege Security
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-5 text-center">
            {ROLES.map((role, idx) => (
              <div
                key={role.name}
                className={`p-3 rounded-xl bg-background border border-border/50 space-y-1 ${
                  idx === ROLES.length - 1 ? "col-span-2 sm:col-span-1" : ""
                }`}
              >
                <p className="text-xs font-bold text-foreground">{role.name}</p>
                <p className="text-[11px] text-muted-foreground leading-snug">{role.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
