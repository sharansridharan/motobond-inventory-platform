import express from "express";
import cors from "cors";
import { getEnvConfig } from "./config/env.js";
import apiRouter from "./routes/index.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { AppError } from "./utils/http.js";

const VERCEL_PREVIEW_ORIGIN_PATTERN =
  /^https:\/\/motobond-inventory-platform(?:-[a-z0-9-]+)?\.vercel\.app$/i;

function isAllowedCorsOrigin(origin: string, corsOrigins: string[]): boolean {
  const normalizedOrigin = origin.replace(/\/+$/, "");
  return (
    corsOrigins.includes("*") ||
    corsOrigins.includes(normalizedOrigin) ||
    VERCEL_PREVIEW_ORIGIN_PATTERN.test(normalizedOrigin)
  );
}

export function createApp() {
  const app = express();
  const { corsOrigins } = getEnvConfig();

  const corsOptions: cors.CorsOptions = {
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (isAllowedCorsOrigin(origin, corsOrigins)) {
        return callback(null, true);
      }
      return callback(new AppError(`Origin "${origin}" is not allowed by CORS.`, 403, "CORS_DENIED"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  };

  app.use(cors(corsOptions));
  app.options("*", cors(corsOptions));

  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true }));

  app.use("/api", apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
