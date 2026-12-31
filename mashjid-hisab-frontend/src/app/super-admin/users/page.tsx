"use client";

import * as React from "react";
import {
  Search,
  RefreshCw,
  Loader2,
  ShieldCheck,
  CheckCircle2,
  Ban,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { apiClient, ApiError } from "@/lib/api-client";
import { useAuth } from "@/providers/auth-provider";
import type { UserStatus } from "@/types/api";
import type {
  SuperAdminListResponse,
  SuperAdminUserItem,
  UserFilterStatus,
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

const STATUS_FILTERS: Array<{ value: UserFilterStatus; label: string }> = [
  { value: "all", label: "All" },
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "BLOCKED", label: "Blocked" },
];

const LIMIT = 20;

export default function SuperAdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [status, setStatus] = React.useState<UserFilterStatus>("all");
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [data, setData] = React.useState<SuperAdminListResponse<SuperAdminUserItem> | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const loadUsers = React.useCallback(async () => {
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
      const res = await apiClient.get<SuperAdminListResponse<SuperAdminUserItem>>(
        `/super-admin/users?${qs.toString()}`
      );
      setData(res);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load platform users."
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, search, status]);

  React.useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput);
  };

  const handleStatusChange = async (
    target: SuperAdminUserItem,
    nextStatus: UserStatus
  ) => {
    setBusyId(target.id);
    try {
      await apiClient.patch(`/users/${target.id}/status`, { status: nextStatus });
      toast.success(`Updated ${target.name}'s status to ${nextStatus}.`);
      await loadUsers();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to update user status."
      );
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
            Users
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Platform-wide accounts, verification state, and instant session-revoking status controls.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => void loadUsers()}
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
              placeholder="Search name, email, or phone..."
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
              <span>Loading users...</span>
            </div>
          ) : !data || data.items.length === 0 ? (
            <div className="py-16 text-center text-sm text-muted-foreground">
              No users match the current filter.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Memberships</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((u) => {
                  const isBusy = busyId === u.id;
                  const isSelf = currentUser?.id === u.id;
                  return (
                    <TableRow key={u.id}>
                      <TableCell>
                        <div className="font-medium text-foreground flex items-center gap-1.5">
                          <span>{u.name}</span>
                          {u.emailVerified && (
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400"
                              aria-label="Email verified"
                            />
                          )}
                          {isSelf && (
                            <Badge variant="outline" className="text-[10px] py-0 px-1.5">
                              You
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {u.email || u.phone || "No contact info"}
                        </div>
                      </TableCell>
                      <TableCell>
                        {u.role === "SUPER_ADMIN" ? (
                          <Badge variant="gold" className="gap-1">
                            <ShieldCheck className="w-3 h-3" />
                            Super Admin
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">Tenant user</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {u.status === "ACTIVE" ? (
                          <Badge variant="success">Active</Badge>
                        ) : u.status === "INACTIVE" ? (
                          <Badge variant="warning">Inactive</Badge>
                        ) : (
                          <Badge variant="danger">Blocked</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {u.membershipCount}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {u.status !== "ACTIVE" && (
                            <Button
                              size="xs"
                              variant="outline"
                              disabled={isBusy}
                              onClick={() => void handleStatusChange(u, "ACTIVE")}
                            >
                              {isBusy && <Loader2 className="w-3 h-3 animate-spin" />}
                              Activate
                            </Button>
                          )}
                          {u.status !== "INACTIVE" && (
                            <Button
                              size="xs"
                              variant="outline"
                              disabled={isBusy || isSelf}
                              onClick={() => void handleStatusChange(u, "INACTIVE")}
                            >
                              Deactivate
                            </Button>
                          )}
                          {u.status !== "BLOCKED" && (
                            <Button
                              size="xs"
                              variant="destructive"
                              disabled={isBusy || isSelf}
                              onClick={() => void handleStatusChange(u, "BLOCKED")}
                            >
                              <Ban className="w-3 h-3" />
                              Block
                            </Button>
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
