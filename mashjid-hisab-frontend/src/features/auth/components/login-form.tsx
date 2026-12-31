"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { LogIn, ArrowRight, Loader2, AlertCircle, ChevronDown } from "lucide-react";
import { MosqueLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/providers/auth-provider";
import { loginSchema, LoginFormData } from "../validation";
import { ApiError } from "@/lib/api-client";
import { getRoleHome } from "@/lib/roles";

const DEMO_PASSWORD = process.env.NEXT_PUBLIC_DEMO_PASSWORD || "Demo@1234";

const DEMO_ROLES = [
  {
    key: "SUPER_ADMIN",
    label: "Super Admin",
    email: "superadmin@demo.local",
    description: "Platform-wide access across all mosques",
  },
  {
    key: "MOSQUE_ADMIN",
    label: "Mosque Admin",
    email: "admin@demo.local",
    description: "Full mosque management, audit logs & settings",
  },
  {
    key: "TREASURER",
    label: "Treasurer",
    email: "treasurer@demo.local",
    description: "Accounts, approvals, transfers & reports",
  },
  {
    key: "STAFF",
    label: "Staff",
    email: "staff@demo.local",
    description: "Daily donations, collections & expense entry",
  },
  {
    key: "COMMITTEE_MEMBER",
    label: "Committee Member",
    email: "committee@demo.local",
    description: "Oversight view, members & financial reports",
  },
  {
    key: "MEMBER",
    label: "Member",
    email: "member@demo.local",
    description: "Personal giving history & pledges",
  },
] as const;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect");
  const { login } = useAuth();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isDemoLoading, setIsDemoLoading] = React.useState(false);
  const [selectedDemoRole, setSelectedDemoRole] = React.useState<string>("MOSQUE_ADMIN");
  const [accountError, setAccountError] = React.useState<{ title: string; message: string } | null>(null);

  const activeDemoRole =
    DEMO_ROLES.find((r) => r.key === selectedDemoRole) ?? DEMO_ROLES[1];

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: "",
      password: "",
    },
  });

  const performLogin = async (identifier: string, password: string, mode: "form" | "demo") => {
    if (mode === "demo") {
      setIsDemoLoading(true);
    } else {
      setIsSubmitting(true);
    }
    setAccountError(null);
    try {
      const result = await login(identifier, password);
      toast.success("Welcome back!", {
        description: `Logged in as ${result.user.name}`,
      });

      if (result.user.mustChangePassword) {
        router.push("/change-password");
        return;
      }

      // Sanitize redirectUrl so it cannot redirect to public marketing or loop back to login
      const hasValidRedirect =
        redirectUrl &&
        redirectUrl !== "/" &&
        !redirectUrl.startsWith("/login") &&
        !redirectUrl.startsWith("/register");

      if (hasValidRedirect) {
        router.push(redirectUrl);
      } else if (result.activeMosqueId) {
        router.push(getRoleHome(result.activeMosqueId, result.role));
      } else {
        router.push("/mosques");
      }
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === "ACCOUNT_INACTIVE" || err.code === "ACCOUNT_BLOCKED") {
          setAccountError({
            title: err.code === "ACCOUNT_BLOCKED" ? "Account Blocked" : "Account Suspended / Inactive",
            message: err.message,
          });
        }
        if (err.details && Array.isArray(err.details)) {
          err.details.forEach((issue) => {
            if (issue.field === "identifier" || issue.field === "password") {
              setError(issue.field, { message: issue.issue });
            }
          });
        } else {
          toast.error("Authentication failed", {
            description: err.message,
          });
        }
      } else {
        toast.error("Login Error", {
          description: "An unexpected error occurred. Please try again.",
        });
      }
    } finally {
      setIsSubmitting(false);
      setIsDemoLoading(false);
    }
  };

  const onSubmit = async (data: LoginFormData) => {
    await performLogin(data.identifier, data.password, "form");
  };

  const handleDemoLogin = async () => {
    setValue("identifier", activeDemoRole.email, { shouldValidate: true });
    setValue("password", DEMO_PASSWORD, { shouldValidate: true });
    await performLogin(activeDemoRole.email, DEMO_PASSWORD, "demo");
  };

  const isBusy = isSubmitting || isDemoLoading;

  return (
    <div className="w-full max-w-md mx-auto p-4">
      <Card className="p-8 shadow-md border-border bg-card">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <Link href="/" className="mb-4">
            <MosqueLogo size="lg" />
          </Link>
          <h1 className="text-2xl font-bold font-heading text-foreground tracking-tight">
            Sign In to Mosque Management
          </h1>
          <p className="text-xs text-muted-foreground mt-1.5">
            Enter your email or phone number to access your account.
          </p>
        </div>

        {/* Account Status Alert Banner */}
        {accountError && (
          <div className="mb-6 p-4 rounded-xl border border-destructive/20 bg-destructive/10 text-destructive flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <p className="font-semibold text-sm">{accountError.title}</p>
              <p className="mt-1 opacity-90">{accountError.message}</p>
            </div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">
              Email or Phone Number
            </label>
            <Input
              {...register("identifier")}
              type="text"
              autoComplete="username"
              placeholder="e.g. imam@mosque.org or +8801712345678"
              disabled={isBusy}
            />
            {errors.identifier && (
              <p className="text-xs text-destructive mt-1 font-medium">
                {errors.identifier.message}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-foreground">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-[11px] font-medium text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <Input
              {...register("password")}
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              disabled={isBusy}
            />
            {errors.password && (
              <p className="text-xs text-destructive mt-1 font-medium">
                {errors.password.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full h-10 mt-2 font-semibold text-sm gap-2"
            disabled={isBusy}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </form>

        {/* Showcase Demo Access */}
        <div className="mt-6 pt-6 border-t border-border/80">
          <p className="text-xs font-semibold text-foreground mb-1">
            Explore Demo by Role
          </p>
          <p className="text-[11px] text-muted-foreground mb-3">
            Pick a role to sign in instantly and preview the showcase app.
          </p>

          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <select
                aria-label="Select demo role"
                value={selectedDemoRole}
                onChange={(e) => setSelectedDemoRole(e.target.value)}
                disabled={isBusy}
                className="w-full h-10 appearance-none rounded-lg border border-input bg-background px-3 pr-9 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {DEMO_ROLES.map((r) => (
                  <option key={r.key} value={r.key}>
                    {r.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleDemoLogin}
              disabled={isBusy}
              className="h-10 px-4 font-semibold text-sm gap-2 shrink-0"
            >
              {isDemoLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Demo Login
                </>
              )}
            </Button>
          </div>

          <p className="text-[11px] text-muted-foreground mt-2">
            {activeDemoRole.description} ({activeDemoRole.email})
          </p>
        </div>

        {/* Bottom register link */}
        <div className="mt-6 pt-6 border-t border-border/80 text-center">
          <p className="text-xs text-muted-foreground">
            Don&apos;t have an account yet?{" "}
            <Link
              href="/register"
              className="font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              Create Account
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
}

