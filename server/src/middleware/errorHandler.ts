import type { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { getEnvConfig } from "../config/env.js";
import { AppError } from "../utils/http.js";

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, "ROUTE_NOT_FOUND"));
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  const { nodeEnv } = getEnvConfig();

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map(
      (e) => (e as { message?: string }).message || String(e),
    );
    res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: details[0] || "Validation failed",
        details,
      },
    });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({
      success: false,
      error: {
        code: "INVALID_ID",
        message: `Invalid identifier format for field "${err.path}".`,
      },
    });
    return;
  }

  const mongoCode = (err as { code?: number; keyValue?: Record<string, unknown> })?.code;
  if (mongoCode === 11000) {
    const keyValue = (err as { keyValue?: Record<string, unknown> }).keyValue;
    const dupField = keyValue ? Object.keys(keyValue)[0] : "record";
    res.status(409).json({
      success: false,
      error: {
        code: "DUPLICATE_KEY",
        message: `A record with this ${dupField} already exists.`,
      },
    });
    return;
  }

  const message =
    nodeEnv === "production"
      ? "Internal server error"
      : err instanceof Error
        ? err.message
        : "Unexpected server error";

  if (nodeEnv !== "test") {
    console.error("[error]", err);
  }

  res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message,
    },
  });
}
