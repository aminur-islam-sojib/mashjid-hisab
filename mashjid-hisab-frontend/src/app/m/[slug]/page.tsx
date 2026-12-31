import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Globe,
  Lock,
  ReceiptText,
  ShieldCheck,
  TrendingDown,
} from "lucide-react";
import { MosqueLogo } from "@/components/brand/logo";
import { formatCurrency } from "@/lib/money";
import { DonationsFeed } from "@/features/transparency/donations-feed";
import { CopyLinkButton } from "@/features/transparency/copy-link-button";
import {
  PublicCampaignFeedItem,
  PublicExpenseCategoryItem,
  PublicMosqueSummary,
} from "@/features/transparency/types";

function getServerApiBaseUrl(): string {
  const apiUrl = process.env["API_URL"]?.trim();
  if (apiUrl && /^https?:\/\//.test(apiUrl)) {
    return apiUrl.replace(/\/+$/, "");
  }

  const backendOrigin = process.env["BACKEND_ORIGIN"]?.trim();
  if (backendOrigin && /^https?:\/\//.test(backendOrigin)) {
    return `${backendOrigin.replace(/\/+$/, "")}/api`;
  }

  const publicUrl = process.env["NEXT_PUBLIC_API_URL"]?.trim();
  if (publicUrl && /^https?:\/\//.test(publicUrl)) {
    return publicUrl.replace(/\/+$/, "");
  }

  return "http://localhost:5000/api";
}

type SummaryResult =
  | { status: "ok"; data: PublicMosqueSummary }
  | { status: "not_found" }
  | { status: "error" };

async function getSummary(slug: string): Promise<SummaryResult> {
  const baseUrl = getServerApiBaseUrl();
  const safeSlug = encodeURIComponent(slug);

  try {
    const res = await fetch(`${baseUrl}/public/mosques/${safeSlug}/summary`, {
      next: { revalidate: 60 },
    });

    if (res.status === 404 || res.status === 403) {
      return { status: "not_found" };
    }

    if (!res.ok) {
      console.error(
        `[transparency] summary request failed (${res.status}) for slug="${slug}" via ${baseUrl}`
      );
      return { status: "error" };
    }

    const json = await res.json();
    const data: PublicMosqueSummary | undefined = json.data || json;
    if (!data || !data.mosque) {
      return { status: "not_found" };
    }

    return { status: "ok", data };
  } catch (err) {
    console.error(
      `[transparency] summary fetch error for slug="${slug}" via ${baseUrl}:`,
      err
    );
    return { status: "error" };
  }
}

async function getCampaigns(slug: string): Promise<PublicCampaignFeedItem[]> {
  const baseUrl = getServerApiBaseUrl();
  const safeSlug = encodeURIComponent(slug);

  try {
    const res = await fetch(`${baseUrl}/public/mosques/${safeSlug}/campaigns`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) {
      if (res.status !== 404 && res.status !== 403) {
        console.error(
          `[transparency] campaigns request failed (${res.status}) for slug="${slug}"`
        );
      }
      return [];
    }
    const json = await res.json();
    const data = json.data || json;
    return data.campaigns || (Array.isArray(data) ? data : []);
  } catch (err) {
    console.error(`[transparency] campaigns fetch error for slug="${slug}":`, err);
    return [];
  }
}

async function getExpensesSummary(
  slug: string
): Promise<PublicExpenseCategoryItem[]> {
  const baseUrl = getServerApiBaseUrl();
  const safeSlug = encodeURIComponent(slug);

  try {
    const res = await fetch(
      `${baseUrl}/public/mosques/${safeSlug}/expenses/summary`,
      {
        next: { revalidate: 60 },
      }
    );
    if (!res.ok) {
      if (res.status !== 404 && res.status !== 403) {
        console.error(
          `[transparency] expenses summary failed (${res.status}) for slug="${slug}"`
        );
      }
      return [];
    }
    const json = await res.json();
    const data = json.data || json;
    return data.categories || (Array.isArray(data) ? data : []);
  } catch (err) {
    console.error(
      `[transparency] expenses summary fetch error for slug="${slug}":`,
      err
    );
    return [];
  }
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  return {
    title: `Financial Transparency — ${slug}`,
  };
}

async function TransparencyContent({ params }: PageProps) {
  const { slug } = await params;

  const [summaryResult, campaigns, expenses] = await Promise.all([
    getSummary(slug),
    getCampaigns(slug),
    getExpensesSummary(slug),
  ]);

  if (summaryResult.status === "error") {
    return (
      <div className="min-h-screen bg-[#f6faf8] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mb-4">
          <AlertTriangle className="w-6 h-6 text-amber-600" />
        </div>
        <h1 className="text-xl font-bold font-heading text-[#0c231c]">
          Unable to Load Transparency Data
        </h1>
        <p className="text-sm text-[#455a53] max-w-md mt-2">
          We couldn&apos;t reach the transparency service right now. Please try
          refreshing in a moment.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-[#055b42] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#044734]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
      </div>
    );
  }

  if (summaryResult.status === "not_found") {
    return (
      <div className="min-h-screen bg-[#f6faf8] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-2xl bg-[#e3f0e9] border border-[#cce2d7] flex items-center justify-center mb-4">
          <Lock className="w-6 h-6 text-[#055b42]" />
        </div>
        <h1 className="text-xl font-bold font-heading text-[#0c231c]">
          Transparency Page Unavailable
        </h1>
        <p className="text-sm text-[#455a53] max-w-md mt-2">
          This mosque either does not exist or has disabled public financial
          transparency.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-[#055b42] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#044734]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
      </div>
    );
  }

  const summaryData = summaryResult.data;
  const mosque = summaryData.mosque;
  const funds = summaryData.funds || [];
  const totalBalance =
    summaryData.totalBalance ||
    funds
      .reduce((acc, f) => acc + BigInt(f.currentBalance || "0"), 0n)
      .toString();

  return (
    <div className="min-h-screen bg-[#f6faf8] pb-20">
      {/* Top Navbar */}
      <header className="bg-white/95 backdrop-blur-sm border-b border-[#d7e5de] sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="shrink-0" aria-label="Home">
              <MosqueLogo size="sm" />
            </Link>
            <div className="min-w-0">
              <span className="font-bold text-[#0c231c] text-sm block truncate">
                {mosque?.name || "Mosque Transparency Portal"}
              </span>
              <span className="text-[11px] text-[#5c726a] block -mt-0.5">
                Public Accountability Dashboard
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/#transparency"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#cce2d7] bg-white px-3 py-1.5 text-xs font-semibold text-[#0c231c] transition-colors hover:bg-[#f4f9f6]"
            >
              <ReceiptText className="w-3.5 h-3.5 text-[#055b42]" />
              <span>Verify Receipt</span>
            </Link>
            <CopyLinkButton />
            <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#e3f0e9] text-[#055b42]">
              <ShieldCheck className="w-3.5 h-3.5 mr-1" />
              Read-Only
            </span>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <div className="bg-[#055b42] text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-xs font-medium mb-3">
                <Globe className="w-3.5 h-3.5 text-[#a9decb]" />
                <span>Open Financial Governance</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold font-heading tracking-tight">
                {mosque?.name || "Mosque Transparency Portal"}
              </h1>
              <p className="text-sm text-[#dcebe5] mt-2 max-w-xl">
                {mosque?.address ||
                  "Dedicated to congregation trust through real-time ledger accounting."}
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/20 text-left md:text-right">
              <span className="text-xs uppercase font-semibold text-[#dcebe5] tracking-wider">
                Total Fund Balances
              </span>
              <div className="text-3xl font-extrabold font-heading mt-1 text-white">
                {formatCurrency(totalBalance)}
              </div>
              <span className="text-xs text-[#a9decb] mt-1 block">
                Current Reserves Across Funds
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-8 space-y-8">
        {/* Funds Summary Matrix */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold font-heading text-[#0c231c]">
                Fund Reserves (FYTD)
              </h2>
              <p className="text-xs text-[#5c726a] mt-0.5">
                Current balances and collection totals across designated mosque
                funds.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {funds.map((f, idx) => (
              <div
                key={idx}
                className="bg-white p-5 rounded-xl border border-[#d7e5de] shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0c231c] truncate">
                    {f.name}
                  </span>
                  {f.isRestricted && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 bg-amber-50 text-amber-700 border border-amber-200/70 rounded shrink-0">
                      Restricted
                    </span>
                  )}
                </div>
                <div>
                  <span className="text-2xl font-extrabold font-heading text-[#055b42] block">
                    {formatCurrency(f.currentBalance || "0")}
                  </span>
                  <span className="text-xs text-[#5c726a]">Current Balance</span>
                </div>
                <div className="pt-2 border-t border-[#e8f0ec] flex justify-between text-xs text-[#455a53]">
                  <span>Collected: {formatCurrency(f.totalCollected || "0")}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Active Campaigns */}
        {campaigns.length > 0 && (
          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-bold font-heading text-[#0c231c]">
                Active Fundraising Appeals
              </h2>
              <p className="text-xs text-[#5c726a] mt-0.5">
                Support special community developments and ongoing capital
                campaigns.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {campaigns.map((camp) => {
                const percent = camp.progress?.progressPercent ?? 0;
                return (
                  <div
                    key={camp.id}
                    className="bg-white p-5 rounded-xl border border-[#d7e5de] shadow-xs space-y-4"
                  >
                    <div>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#e3f0e9] text-[#055b42]">
                        {camp.fund?.name || "General Appeal"}
                      </span>
                      <h3 className="text-base font-bold text-[#0c231c] mt-2 line-clamp-1">
                        {camp.title}
                      </h3>
                      {camp.description && (
                        <p className="text-xs text-[#455a53] mt-1 line-clamp-2">
                          {camp.description}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-baseline">
                        <span className="text-lg font-bold text-[#055b42]">
                          {formatCurrency(camp.progress?.raisedAmount || "0")}
                        </span>
                        {camp.targetAmount && (
                          <span className="text-xs text-[#5c726a]">
                            of {formatCurrency(camp.targetAmount)}
                          </span>
                        )}
                      </div>

                      <div className="w-full bg-[#e8f0ec] rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-[#055b42] h-2 rounded-full"
                          style={{ width: `${Math.min(percent, 100)}%` }}
                        />
                      </div>

                      <div className="flex justify-between text-xs text-[#455a53]">
                        <span>{percent}% achieved</span>
                        <span>{camp.progress?.donorCount || 0} Donors</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Dual Grid: Recent Donations & Expenses */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <DonationsFeed slug={slug} />

          <section className="bg-white rounded-xl border border-[#d7e5de] shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#e8f0ec]">
              <div className="flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-red-600" />
                <h3 className="font-bold text-[#0c231c]">
                  Expense Deployments (FYTD)
                </h3>
              </div>
              <span className="text-xs text-[#5c726a]">Category totals</span>
            </div>

            {expenses.length === 0 ? (
              <p className="text-xs text-[#5c726a] text-center py-8">
                No categorized expenses recorded yet.
              </p>
            ) : (
              <div className="space-y-3">
                {expenses.map((exp, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 bg-[#f6faf8] rounded-lg text-sm"
                  >
                    <div>
                      <span className="font-semibold text-[#0c231c] block">
                        {exp.categoryName || exp.name}
                      </span>
                      <span className="text-xs text-[#5c726a]">
                        {exp.count ? `${exp.count} vouchers` : "Audited expenses"}
                      </span>
                    </div>
                    <span className="font-bold text-red-700">
                      -
                      {formatCurrency(
                        exp.totalAmount || exp.amount || exp.total || "0"
                      )}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default function PublicMosqueTransparencyPage({ params }: PageProps) {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#f6faf8] flex items-center justify-center p-4">
          <div className="text-center space-y-2">
            <div className="w-8 h-8 border-2 border-[#055b42] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-[#455a53] font-medium">
              Loading transparency portal...
            </p>
          </div>
        </div>
      }
    >
      <TransparencyContent params={params} />
    </React.Suspense>
  );
}
