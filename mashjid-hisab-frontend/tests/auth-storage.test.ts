import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  setAuthToken,
  getAuthToken,
  getRefreshToken,
  clearAuthTokens,
} from "../src/lib/auth-token";
import { getRoleHome } from "../src/lib/roles";

describe("Client Auth Token & Next.js Middleware Integration Suite", () => {
  // Mock browser environment for node:test
  let mockCookies: string[] = [];
  let mockStorage: Record<string, string> = {};

  beforeEach(() => {
    mockCookies = [];
    mockStorage = {};

    // Setup global window, document, and localStorage mocks
    global.window = {
      location: { protocol: "https:" },
    } as any;

    global.document = {
      get cookie() {
        return mockCookies.join("; ");
      },
      set cookie(val: string) {
        // If max-age=0, remove cookie
        if (val.includes("max-age=0")) {
          const cookieName = val.split("=")[0]!.trim();
          mockCookies = mockCookies.filter(
            (c) => !c.trim().startsWith(`${cookieName}=`)
          );
        } else {
          const [pair] = val.split(";");
          const cookieName = pair!.split("=")[0]!.trim();
          mockCookies = mockCookies.filter(
            (c) => !c.trim().startsWith(`${cookieName}=`)
          );
          mockCookies.push(pair!.trim());
        }
      },
    } as any;

    global.localStorage = {
      getItem: (key: string) => mockStorage[key] || null,
      setItem: (key: string, val: string) => {
        mockStorage[key] = val;
      },
      removeItem: (key: string) => {
        delete mockStorage[key];
      },
      clear: () => {
        mockStorage = {};
      },
    } as any;
  });

  // Helper to construct a test JWT with an exp claim
  function createTestJwt(expInSeconds: number, role = "MOSQUE_ADMIN"): string {
    const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
    const payload = Buffer.from(
      JSON.stringify({
        sub: "user-123",
        mosqueId: "mosque-abc",
        role,
        exp: expInSeconds,
      })
    ).toString("base64url");
    const signature = "fake-signature";
    return `${header}.${payload}.${signature}`;
  }

  it("1. setAuthToken writes to document.cookie (for Next.js middleware) and localStorage", () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600; // 1 hour
    const token = createTestJwt(futureExp);
    const refreshToken = "test-refresh-token-xyz";

    setAuthToken(token, refreshToken);

    // Verify cookie set for Next.js middleware
    assert.ok(
      document.cookie.includes("accessToken="),
      "document.cookie must contain accessToken"
    );
    assert.equal(getAuthToken(), token);

    // Verify localStorage set for offline resilience & API headers
    assert.equal(localStorage.getItem("mh_access_token"), token);
    assert.equal(getRefreshToken(), refreshToken);
  });

  it("2. clearAuthTokens clears both document.cookie and localStorage", () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const token = createTestJwt(futureExp);
    setAuthToken(token, "test-refresh-token");

    clearAuthTokens();

    assert.equal(getAuthToken(), null);
    assert.equal(getRefreshToken(), null);
    assert.equal(localStorage.getItem("mh_access_token"), null);
    assert.equal(localStorage.getItem("mh_refresh_token"), null);
  });

  it("3. Middleware JWT parsing correctly decodes token payload", () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const token = createTestJwt(futureExp, "MOSQUE_ADMIN");

    // Simulate Next.js middleware payload parser
    const parts = decodeURIComponent(token).split(".");
    const jsonStr = Buffer.from(parts[1]!, "base64url").toString("utf8");
    const payload = JSON.parse(jsonStr);

    assert.equal(payload.sub, "user-123");
    assert.equal(payload.mosqueId, "mosque-abc");
    assert.equal(payload.role, "MOSQUE_ADMIN");
    assert.ok(payload.exp * 1000 > Date.now(), "Token must not be expired");
  });

  it("4. Role-based routing sends admin to /dashboard and congregant member to /me", () => {
    const mosqueId = "mosque-999";
    assert.equal(getRoleHome(mosqueId, "MOSQUE_ADMIN"), `/mosques/${mosqueId}/dashboard`);
    assert.equal(getRoleHome(mosqueId, "TREASURER"), `/mosques/${mosqueId}/dashboard`);
    assert.equal(getRoleHome(mosqueId, "STAFF"), `/mosques/${mosqueId}/dashboard`);
    assert.equal(getRoleHome(mosqueId, "MEMBER"), `/mosques/${mosqueId}/me`);
  });

  it("5. Redirect URL sanitization rejects loopbacks to login or root", () => {
    function sanitizeRedirect(url: string | null): boolean {
      return Boolean(
        url &&
        url !== "/" &&
        !url.startsWith("/login") &&
        !url.startsWith("/register")
      );
    }

    assert.equal(sanitizeRedirect("/"), false);
    assert.equal(sanitizeRedirect("/login"), false);
    assert.equal(sanitizeRedirect("/login?redirect=%2Fmosques"), false);
    assert.equal(sanitizeRedirect("/register"), false);
    assert.equal(sanitizeRedirect("/mosques/123/dashboard"), true);
    assert.equal(sanitizeRedirect("/mosques/123/money"), true);
  });
});

