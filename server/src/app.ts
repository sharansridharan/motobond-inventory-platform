import express from "express";
import cors from "cors";
import { getEnvConfig } from "./config/env.js";
import apiRouter from "./routes/index.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { AppError } from "./utils/http.js";

export function createApp() {
  const app = express();
  const { corsOrigins } = getEnvConfig();

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (corsOrigins.includes("*") || corsOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new AppError(`Origin "${origin}" is not allowed by CORS.`, 403, "CORS_DENIED"));
      },
      credentials: true,
    }),
  );

  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true }));

  app.use("/api", apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
