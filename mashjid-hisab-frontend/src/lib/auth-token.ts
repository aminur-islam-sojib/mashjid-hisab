// ---------------------------------------------------------------------------
// auth-token.ts — Centralized client authentication token manager
//
// Bridges client-side token storage with Next.js App Router middleware:
// 1. Sets the "accessToken" cookie on the frontend domain (Vercel) so
//    Next.js middleware (src/middleware.ts) can authenticate page navigations.
// 2. Stores tokens in localStorage for persistence across reloads.
// 3. Provides bearer tokens for API requests to the Render backend,
//    bypassing cross-site third-party cookie restrictions in modern browsers.
// ---------------------------------------------------------------------------

const ACCESS_COOKIE_NAME = "accessToken";
const STORAGE_ACCESS_KEY = "mh_access_token";
const STORAGE_REFRESH_KEY = "mh_refresh_token";

interface JwtPayloadExp {
  exp?: number;
}

function parseJwtExp(token: string): number | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const jsonStr = atob(parts[1]!.replace(/-/g, "+").replace(/_/g, "/"));
    const parsed = JSON.parse(jsonStr) as JwtPayloadExp;
    return typeof parsed.exp === "number" ? parsed.exp : null;
  } catch {
    return null;
  }
}

/**
 * Stores the active access token in the frontend domain cookie (for Next.js middleware)
 * and localStorage (for API headers and cross-session persistence).
 */
export function setAuthToken(accessToken: string, refreshToken?: string): void {
  if (typeof window === "undefined") return;

  // Calculate cookie max-age from JWT expiration or default to 7 days
  const expSeconds = parseJwtExp(accessToken);
  const maxAge = expSeconds
    ? Math.max(0, expSeconds - Math.floor(Date.now() / 1000))
    : 7 * 24 * 60 * 60; // 7 days fallback

  const isSecure = window.location.protocol === "https:";
  const secureFlag = isSecure ? "; Secure" : "";

  // Set first-party cookie for Next.js middleware
  document.cookie = `${ACCESS_COOKIE_NAME}=${encodeURIComponent(
    accessToken
  )}; path=/; max-age=${maxAge}; SameSite=Lax${secureFlag}`;

  try {
    localStorage.setItem(STORAGE_ACCESS_KEY, accessToken);
    if (refreshToken) {
      localStorage.setItem(STORAGE_REFRESH_KEY, refreshToken);
    }
  } catch {
    // Storage access might fail in strict private browsing environments
  }
}

/**
 * Retrieves the active access token. Checks document cookies first, then localStorage.
 */
export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;

  // 1. Check document.cookie
  const match = document.cookie.match(
    new RegExp(`(?:^|;\\s*)${ACCESS_COOKIE_NAME}=([^;]+)`)
  );
  if (match && match[1]) {
    return decodeURIComponent(match[1]);
  }

  // 2. Fallback to localStorage and sync back to cookie if valid
  try {
    const stored = localStorage.getItem(STORAGE_ACCESS_KEY);
    if (stored) {
      const expSeconds = parseJwtExp(stored);
      if (!expSeconds || expSeconds * 1000 > Date.now()) {
        // Sync cookie for Next.js middleware
        const isSecure = window.location.protocol === "https:";
        const maxAge = expSeconds
          ? Math.max(0, expSeconds - Math.floor(Date.now() / 1000))
          : 7 * 24 * 60 * 60;
        document.cookie = `${ACCESS_COOKIE_NAME}=${encodeURIComponent(
          stored
        )}; path=/; max-age=${maxAge}; SameSite=Lax${isSecure ? "; Secure" : ""}`;
        return stored;
      } else {
        localStorage.removeItem(STORAGE_ACCESS_KEY);
      }
    }
  } catch {
    // localStorage unavailable
  }

  return null;
}

/**
 * Retrieves the stored refresh token from localStorage.
 */
export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(STORAGE_REFRESH_KEY);
  } catch {
    return null;
  }
}

/**
 * Clears authentication tokens from cookies and localStorage.
 */
export function clearAuthTokens(): void {
  if (typeof window === "undefined") return;

  const isSecure = window.location.protocol === "https:";
  document.cookie = `${ACCESS_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax${
    isSecure ? "; Secure" : ""
  }`;

  try {
    localStorage.removeItem(STORAGE_ACCESS_KEY);
    localStorage.removeItem(STORAGE_REFRESH_KEY);
  } catch {
    // localStorage unavailable
  }
}

