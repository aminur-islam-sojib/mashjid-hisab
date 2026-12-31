// ---------------------------------------------------------------------------
// Auth Router
// ---------------------------------------------------------------------------

import { Router } from "express";
import {
  register,
  login,
  refresh,
  getMe,
  logout,
  forgotPassword,
  resetPassword,
  verifyEmail,
  changePassword,
} from "./auth.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { createRateLimiter } from "../../middlewares/rateLimiter.middleware.js";

const authRouter: Router = Router();

const loginRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: "Too many login attempts. Please wait 15 minutes and try again.",
  keyGenerator: (req) => {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "no-email";
    return `login:${req.ip || req.socket.remoteAddress || "global"}:${email}`;
  },
});

const registerRateLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: "Too many registration attempts from this IP. Please try again later.",
});

const emailTokenRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: "Too many verification or reset requests. Please try again shortly.",
});

const refreshRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 60,
  message: "Too many token refresh requests. Please try again later.",
});

/**
 * POST /api/auth/register
 * Public — create a new User + Profile (+ optional Membership).
 */
authRouter.post("/register", registerRateLimiter, register);

/**
 * POST /api/auth/login
 * Public — verify credentials, load active memberships, issue token pair & cookies.
 */
authRouter.post("/login", loginRateLimiter, login);

/**
 * POST /api/auth/refresh
 * Public (with valid refresh token) — verifies refresh token against stored hash
 * and user's sessionVersion, issuing a fresh access token with the same activeMosqueId & role.
 */
authRouter.post("/refresh", refreshRateLimiter, refresh);

/**
 * GET /api/auth/me
 * Protected — reads access token from cookie, Authorization header (with/without Bearer),
 * custom header (x-access-token), or query parameter, and returns user + memberships.
 */
authRouter.get("/me", authenticate, getMe);

/**
 * POST /api/auth/logout
 * Authenticated — revokes the current refresh token server-side and clears cookies.
 */
authRouter.post("/logout", authenticate, logout);

/**
 * POST /api/auth/forgot-password
 * Public — generates password reset token and emails it. Returns constant-time
 * generic success response to prevent account enumeration.
 */
authRouter.post("/forgot-password", emailTokenRateLimiter, forgotPassword);

/**
 * POST /api/auth/reset-password
 * Public (with valid reset token) — verifies token, updates password, and bumps
 * sessionVersion (invalidating existing refresh tokens on all devices).
 */
authRouter.post("/reset-password", emailTokenRateLimiter, resetPassword);

/**
 * POST /api/auth/verify-email
 * Public (with valid verify token) — verifies emailed token and marks emailVerified = true.
 */
authRouter.post("/verify-email", emailTokenRateLimiter, verifyEmail);

/**
 * PATCH /api/auth/change-password
 * Authenticated — Verifies caller's current password, sets a new passwordHash,
 * clears mustChangePassword, and bumps sessionVersion — invalidating every other active session.
 */
authRouter.patch("/change-password", authenticate, changePassword);

export default authRouter;
