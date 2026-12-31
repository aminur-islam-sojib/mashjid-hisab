// ---------------------------------------------------------------------------
// Super Admin Router — Mounted at /api/super-admin
// Every route requires a live DB-verified SUPER_ADMIN account.
// ---------------------------------------------------------------------------

import { Router } from "express";
import {
  authenticate,
  requireSuperAdmin,
} from "../../middlewares/auth.middleware.js";
import {
  getOverviewHandler,
  listMosquesHandler,
  listUsersHandler,
} from "./super-admin.controller.js";

const superAdminRouter: Router = Router();

superAdminRouter.use(authenticate, requireSuperAdmin);

/**
 * GET /api/super-admin/overview
 * Platform-wide KPI counts for mosques and users.
 */
superAdminRouter.get("/overview", getOverviewHandler);

/**
 * GET /api/super-admin/mosques?page=1&limit=20&search=&status=all|active|archived|pending_archive
 * Paginated list of all mosques across the platform.
 */
superAdminRouter.get("/mosques", listMosquesHandler);

/**
 * GET /api/super-admin/users?page=1&limit=20&search=&status=all|ACTIVE|INACTIVE|BLOCKED
 * Paginated list of all users across the platform (never exposes passwordHash).
 */
superAdminRouter.get("/users", listUsersHandler);

export default superAdminRouter;
