"use client";

import * as React from "react";
import Link from "next/link";
import {
  Building2,
  Users,
  Archive,
  ShieldCheck,
  UserX,
  RefreshCw,
  ArrowRight,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { apiClient, ApiError } from "@/lib/api-client";
import type { SuperAdminOverview } from "@/features/super-admin/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function SuperAdminOverviewPage() {
  const [data, setData] = React.useState<SuperAdminOverview | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadOverview = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiClient.get<SuperAdminOverview>("/super-admin/overview");
      setData(res);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load platform overview."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Platform Overview
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Live mosque tenant metrics, archive requests, and user account status.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => void loadOverview()}
          disabled={isLoading}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {error && (
        <Card className="border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/20">
          <CardContent className="p-4 flex items-center gap-2.5 text-sm text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </CardContent>
        </Card>
      )}

      {isLoading && !data ? (
        <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
          <span>Loading platform metrics...</span>
        </div>
      ) : data ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center justify-between">
                  <span>Total Mosques</span>
                  <Building2 className="w-4 h-4 text-primary" />
                </CardDescription>
                <CardTitle className="text-3xl font-bold">{data.mosques.total}</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {data.mosques.active} active · {data.mosques.archived} archived
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center justify-between">
                  <span>Pending Archive Requests</span>
                  <Archive className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                </CardDescription>
                <CardTitle className="text-3xl font-bold">
                  {data.mosques.pendingArchiveRequests}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {data.mosques.pendingArchiveRequests > 0 ? (
                  <Badge variant="warning">Review needed</Badge>
                ) : (
                  "All clear"
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center justify-between">
                  <span>Total Users</span>
                  <Users className="w-4 h-4 text-primary" />
                </CardDescription>
                <CardTitle className="text-3xl font-bold">{data.users.total}</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {data.users.active} active · {data.users.inactive} inactive
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center justify-between">
                  <span>Blocked / Super Admins</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </CardDescription>
                <CardTitle className="text-3xl font-bold flex items-baseline gap-2">
                  <span>{data.users.blocked}</span>
                  <span className="text-sm font-normal text-muted-foreground">blocked</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground flex items-center gap-1.5">
                <UserX className="w-3.5 h-3.5" />
                <span>{data.users.superAdmins} active super admin(s)</span>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-primary" />
                  Mosque Tenants
                </CardTitle>
                <CardDescription>
                  Browse all mosques, review archive requests, and archive or restore tenants.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center gap-2">
                <Link href="/super-admin/mosques">
                  <Button size="sm">
                    Manage Mosques
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
                {data.mosques.pendingArchiveRequests > 0 && (
                  <Link href="/super-admin/mosques?status=pending_archive">
                    <Button variant="outline" size="sm">
                      Review {data.mosques.pendingArchiveRequests} Pending
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" />
                  Platform Users
                </CardTitle>
                <CardDescription>
                  Search all accounts, inspect membership counts, and activate, deactivate, or block users.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/super-admin/users">
                  <Button size="sm">
                    Manage Users
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
