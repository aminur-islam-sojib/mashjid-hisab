"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  RefreshCw,
  Loader2,
  ExternalLink,
  Archive,
  RotateCcw,
  XCircle,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { apiClient, ApiError } from "@/lib/api-client";
import type {
  MosqueFilterStatus,
  SuperAdminListResponse,
  SuperAdminMosqueItem,
} from "@/features/super-admin/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const STATUS_FILTERS: Array<{ value: MosqueFilterStatus; label: string }> = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "pending_archive", label: "Pending Archive" },
  { value: "archived", label: "Archived" },
];

const LIMIT = 20;

function MosquesContent() {
  const searchParams = useSearchParams();
  const initialStatusParam = searchParams.get("status") as MosqueFilterStatus | null;
  const initialStatus: MosqueFilterStatus =
    initialStatusParam && STATUS_FILTERS.some((f) => f.value === initialStatusParam)
      ? initialStatusParam
      : "all";

  const [status, setStatus] = React.useState<MosqueFilterStatus>(initialStatus);
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [data, setData] = React.useState<SuperAdminListResponse<SuperAdminMosqueItem> | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const loadMosques = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({
        page: String(page),
        limit: String(LIMIT),
        status,
      });
      if (search.trim()) {
        qs.set("search", search.trim());
      }
      const res = await apiClient.get<SuperAdminListResponse<SuperAdminMosqueItem>>(
        `/super-admin/mosques?${qs.toString()}`
      );
      setData(res);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load platform mosques."
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, search, status]);

  React.useEffect(() => {
    void loadMosques();
  }, [loadMosques]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput);
  };

  const handleAction = async (
    mosque: SuperAdminMosqueItem,
    action: "archive" | "unarchive" | "reject"
  ) => {
    setBusyId(mosque.id);
    try {
      if (action === "archive") {
        await apiClient.post(`/mosques/${mosque.id}/archive`);
        toast.success(`Archived "${mosque.name}".`);
      } else if (action === "unarchive") {
        await apiClient.post(`/mosques/${mosque.id}/unarchive`);
        toast.success(`Restored "${mosque.name}".`);
      } else {
        await apiClient.post(`/mosques/${mosque.id}/archive-request/reject`);
        toast.success(`Rejected archive request for "${mosque.name}".`);
      }
      await loadMosques();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Action failed.");
    } finally {
      setBusyId(null);
    }
  };

  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Mosques
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            All registered mosque tenants, transparency visibility, and archive lifecycle controls.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => void loadMosques()}
          disabled={isLoading}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_FILTERS.map((item) => (
            <Button
              key={item.value}
              size="xs"
              variant={status === item.value ? "default" : "outline"}
              onClick={() => {
                setStatus(item.value);
                setPage(1);
              }}
            >
              {item.label}
            </Button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full md:w-80">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, slug, or address..."
              className="pl-8"
            />
          </div>
          <Button type="submit" size="sm" variant="secondary">
            Search
          </Button>
        </form>
      </div>

      {error && (
        <Card className="border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/20">
          <CardContent className="p-4 flex items-center gap-2.5 text-sm text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          {isLoading && !data ? (
            <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              <span>Loading mosques...</span>
            </div>
          ) : !data || data.items.length === 0 ? (
            <div className="py-16 text-center text-sm text-muted-foreground">
              No mosques match the current filter.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mosque</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Counts</TableHead>
                  <TableHead>Public Page</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((mosque) => {
                  const isBusy = busyId === mosque.id;
                  return (
                    <TableRow key={mosque.id}>
                      <TableCell>
                        <div className="font-medium text-foreground">{mosque.name}</div>
                        <div className="text-xs text-muted-foreground">/{mosque.slug}</div>
                        {mosque.address && (
                          <div className="text-xs text-muted-foreground truncate max-w-xs">
                            {mosque.address}
                          </div>
                        )}
                        {mosque.archiveRequested && mosque.archiveRequestReason && (
                          <div className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                            Reason: {mosque.archiveRequestReason}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        {mosque.isArchived ? (
                          <Badge variant="danger">Archived</Badge>
                        ) : mosque.archiveRequested ? (
                          <Badge variant="warning">Pending Archive</Badge>
                        ) : (
                          <Badge variant="success">Active</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        <div>{mosque.memberCount} members</div>
                        <div>
                          {mosque.donationCount} donations · {mosque.expenseCount} expenses
                        </div>
                      </TableCell>
                      <TableCell>
                        {mosque.isTransparencyPageEnabled ? (
                          <Link
                            href={`/m/${mosque.slug}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                          >
                            Enabled
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        ) : (
                          <span className="text-xs text-muted-foreground">Off</span>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(mosque.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {mosque.isArchived ? (
                            <Button
                              size="xs"
                              variant="outline"
                              disabled={isBusy}
                              onClick={() => void handleAction(mosque, "unarchive")}
                            >
                              {isBusy ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <RotateCcw className="w-3 h-3" />
                              )}
                              Restore
                            </Button>
                          ) : (
                            <>
                              {mosque.archiveRequested && (
                                <Button
                                  size="xs"
                                  variant="outline"
                                  disabled={isBusy}
                                  onClick={() => void handleAction(mosque, "reject")}
                                >
                                  <XCircle className="w-3 h-3" />
                                  Reject
                                </Button>
                              )}
                              <Button
                                size="xs"
                                variant="destructive"
                                disabled={isBusy}
                                onClick={() => void handleAction(mosque, "archive")}
                              >
                                {isBusy ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <Archive className="w-3 h-3" />
                                )}
                                Archive
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
          </span>
          <div className="flex items-center gap-2">
            <Button
              size="xs"
              variant="outline"
              disabled={page <= 1 || isLoading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev
            </Button>
            <Button
              size="xs"
              variant="outline"
              disabled={page >= pagination.totalPages || isLoading}
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SuperAdminMosquesPage() {
  return (
    <React.Suspense
      fallback={
        <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
          <span>Loading mosques...</span>
        </div>
      }
    >
      <MosquesContent />
    </React.Suspense>
  );
}
