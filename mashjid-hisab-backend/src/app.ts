import cookieParser from "cookie-parser";
import express, { Application, Request, Response } from "express";
import cors from "cors";

import config from "./config/index.js";
import apiRouter from "./routes/index.js";
import { globalErrorHandler } from "./middlewares/globalErrorHandler.js";
import { notFound } from "./middlewares/notFound.js";

const app: Application = express();
app.set("trust proxy", 1);

// ---------------------------------------------------------------------------
// BigInt JSON serialization patch — converts minor unit poisha to string
// ---------------------------------------------------------------------------
(BigInt.prototype as unknown as { toJSON: () => string }).toJSON = function () {
  return this.toString();
};

// ---------------------------------------------------------------------------
// Core middleware
// ---------------------------------------------------------------------------
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));
app.use(cookieParser());

const isDev = config.NODE_ENV !== "production";
const configuredOrigins = config.CLIENT_URL
  .split(",")
  .map((url) => url.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const allowedOrigins = new Set<string>([
  ...configuredOrigins,
  ...(isDev ? ["http://localhost:3000", "http://127.0.0.1:3000"] : []),
]);

// Optional: allow ONLY your own Vercel preview deployments via env regex, e.g.
// CORS_PREVIEW_ORIGIN_REGEX=^https://mashjid-hisab-[a-z0-9-]+\.vercel\.app$
const previewOriginRegex = process.env["CORS_PREVIEW_ORIGIN_REGEX"]
  ? new RegExp(process.env["CORS_PREVIEW_ORIGIN_REGEX"])
  : null;

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, "");
      if (
        allowedOrigins.has(normalized) ||
        (previewOriginRegex && previewOriginRegex.test(normalized))
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  }),
);

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
app.get("/", (_req: Request, res: Response) => {
  res.json({ success: true, message: "Mashjid Hisab API is running." });
});

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api", apiRouter);

// ---------------------------------------------------------------------------
// Error handling — must be last
// ---------------------------------------------------------------------------
app.use(notFound);
app.use(globalErrorHandler);

export default app;