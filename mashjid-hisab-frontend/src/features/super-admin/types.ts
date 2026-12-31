import type { Role, UserStatus } from "@/types/api";

export type MosqueFilterStatus =
  | "all"
  | "active"
  | "archived"
  | "pending_archive";

export type UserFilterStatus = "all" | UserStatus;

export interface SuperAdminPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SuperAdminOverview {
  mosques: {
    total: number;
    active: number;
    archived: number;
    pendingArchiveRequests: number;
  };
  users: {
    total: number;
    active: number;
    inactive: number;
    blocked: number;
    superAdmins: number;
  };
}

export interface SuperAdminMosqueItem {
  id: string;
  name: string;
  slug: string;
  address: string | null;
  timezone: string;
  isTransparencyPageEnabled: boolean;
  isArchived: boolean;
  archivedAt: string | null;
  archiveRequested: boolean;
  archiveRequestedAt: string | null;
  archiveRequestReason: string | null;
  memberCount: number;
  donationCount: number;
  expenseCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface SuperAdminUserItem {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  role: Role | null;
  status: UserStatus;
  emailVerified: boolean;
  mustChangePassword: boolean;
  locale: string;
  membershipCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface SuperAdminListResponse<T> {
  items: T[];
  pagination: SuperAdminPagination;
}
