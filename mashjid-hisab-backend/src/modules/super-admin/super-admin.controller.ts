// ---------------------------------------------------------------------------
// Super Admin Controller — Platform oversight HTTP handlers
// ---------------------------------------------------------------------------

import type { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync.js";
import { sendResponse } from "../../utils/sendResponse.js";
import { UserStatus } from "../../../generated/prisma/client.js";
import {
  getSuperAdminOverview,
  listAllMosques,
  listAllUsers,
  type MosqueFilterStatus,
  type UserFilterStatus,
} from "./super-admin.service.js";

function parsePositiveInt(raw: unknown, fallback: number): number {
  if (typeof raw !== "string") return fallback;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

const VALID_MOSQUE_STATUSES = new Set<MosqueFilterStatus>([
  "all",
  "active",
  "archived",
  "pending_archive",
]);

const VALID_USER_STATUSES = new Set<UserFilterStatus>([
  "all",
  UserStatus.ACTIVE,
  UserStatus.INACTIVE,
  UserStatus.BLOCKED,
]);

export const getOverviewHandler = catchAsync(
  async (_req: Request, res: Response) => {
    const data = await getSuperAdminOverview();
    sendResponse(res, {
      statusCode: 200,
      message: "Super admin overview retrieved successfully.",
      data,
    });
  },
);

export const listMosquesHandler = catchAsync(
  async (req: Request, res: Response) => {
    const page = parsePositiveInt(req.query["page"], 1);
    const limit = parsePositiveInt(req.query["limit"], 20);
    const search =
      typeof req.query["search"] === "string" ? req.query["search"] : undefined;
    const rawStatus =
      typeof req.query["status"] === "string" ? req.query["status"] : "all";
    const status: MosqueFilterStatus = VALID_MOSQUE_STATUSES.has(
      rawStatus as MosqueFilterStatus,
    )
      ? (rawStatus as MosqueFilterStatus)
      : "all";

    const data = await listAllMosques({ page, limit, search, status });
    sendResponse(res, {
      statusCode: 200,
      message: "Platform mosques retrieved successfully.",
      data,
    });
  },
);

export const listUsersHandler = catchAsync(
  async (req: Request, res: Response) => {
    const page = parsePositiveInt(req.query["page"], 1);
    const limit = parsePositiveInt(req.query["limit"], 20);
    const search =
      typeof req.query["search"] === "string" ? req.query["search"] : undefined;
    const rawStatus =
      typeof req.query["status"] === "string" ? req.query["status"] : "all";
    const normalized =
      rawStatus === "all" ? "all" : rawStatus.toUpperCase();
    const status: UserFilterStatus = VALID_USER_STATUSES.has(
      normalized as UserFilterStatus,
    )
      ? (normalized as UserFilterStatus)
      : "all";

    const data = await listAllUsers({ page, limit, search, status });
    sendResponse(res, {
      statusCode: 200,
      message: "Platform users retrieved successfully.",
      data,
    });
  },
);
