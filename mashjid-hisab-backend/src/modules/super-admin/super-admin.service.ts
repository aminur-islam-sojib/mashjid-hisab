// ---------------------------------------------------------------------------
// Super Admin Service — Platform-wide read-only oversight queries
// ---------------------------------------------------------------------------

import { prisma } from "../../lib/prisma.js";
import { Role, UserStatus, type Prisma } from "../../../generated/prisma/client.js";

export type MosqueFilterStatus =
  | "all"
  | "active"
  | "archived"
  | "pending_archive";

export type UserFilterStatus = "all" | UserStatus;

export interface ListMosquesParams {
  page: number;
  limit: number;
  search?: string;
  status?: MosqueFilterStatus;
}

export interface ListUsersParams {
  page: number;
  limit: number;
  search?: string;
  status?: UserFilterStatus;
}

export async function getSuperAdminOverview() {
  const [
    totalMosques,
    activeMosques,
    archivedMosques,
    pendingArchiveRequests,
    totalUsers,
    activeUsers,
    inactiveUsers,
    blockedUsers,
    superAdminCount,
  ] = await Promise.all([
    prisma.mosque.count(),
    prisma.mosque.count({ where: { isArchived: false } }),
    prisma.mosque.count({ where: { isArchived: true } }),
    prisma.mosque.count({
      where: { isArchived: false, archiveRequested: true },
    }),
    prisma.user.count(),
    prisma.user.count({ where: { status: UserStatus.ACTIVE } }),
    prisma.user.count({ where: { status: UserStatus.INACTIVE } }),
    prisma.user.count({ where: { status: UserStatus.BLOCKED } }),
    prisma.user.count({
      where: { role: Role.SUPER_ADMIN, status: UserStatus.ACTIVE },
    }),
  ]);

  return {
    mosques: {
      total: totalMosques,
      active: activeMosques,
      archived: archivedMosques,
      pendingArchiveRequests,
    },
    users: {
      total: totalUsers,
      active: activeUsers,
      inactive: inactiveUsers,
      blocked: blockedUsers,
      superAdmins: superAdminCount,
    },
  };
}

export async function listAllMosques(params: ListMosquesParams) {
  const page = Math.max(1, params.page);
  const limit = Math.min(100, Math.max(1, params.limit));
  const skip = (page - 1) * limit;

  const where: Prisma.MosqueWhereInput = {};

  if (params.status === "active") {
    where.isArchived = false;
  } else if (params.status === "archived") {
    where.isArchived = true;
  } else if (params.status === "pending_archive") {
    where.isArchived = false;
    where.archiveRequested = true;
  }

  const search = params.search?.trim();
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { slug: { contains: search, mode: "insensitive" } },
      { address: { contains: search, mode: "insensitive" } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.mosque.count({ where }),
    prisma.mosque.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ archiveRequested: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        address: true,
        timezone: true,
        isTransparencyPageEnabled: true,
        isArchived: true,
        archivedAt: true,
        archiveRequested: true,
        archiveRequestedAt: true,
        archiveRequestReason: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            memberships: true,
            donations: true,
            expenses: true,
          },
        },
      },
    }),
  ]);

  return {
    items: items.map((m) => ({
      id: m.id,
      name: m.name,
      slug: m.slug,
      address: m.address,
      timezone: m.timezone,
      isTransparencyPageEnabled: m.isTransparencyPageEnabled,
      isArchived: m.isArchived,
      archivedAt: m.archivedAt,
      archiveRequested: m.archiveRequested,
      archiveRequestedAt: m.archiveRequestedAt,
      archiveRequestReason: m.archiveRequestReason,
      memberCount: m._count.memberships,
      donationCount: m._count.donations,
      expenseCount: m._count.expenses,
      createdAt: m.createdAt,
      updatedAt: m.updatedAt,
    })),
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function listAllUsers(params: ListUsersParams) {
  const page = Math.max(1, params.page);
  const limit = Math.min(100, Math.max(1, params.limit));
  const skip = (page - 1) * limit;

  const where: Prisma.UserWhereInput = {};

  if (params.status && params.status !== "all") {
    where.status = params.status;
  }

  const search = params.search?.trim();
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { phone: { contains: search, mode: "insensitive" } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        emailVerified: true,
        mustChangePassword: true,
        locale: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            memberships: true,
          },
        },
      },
    }),
  ]);

  return {
    items: items.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      role: u.role,
      status: u.status,
      emailVerified: u.emailVerified,
      mustChangePassword: u.mustChangePassword,
      locale: u.locale,
      membershipCount: u._count.memberships,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
    })),
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}
