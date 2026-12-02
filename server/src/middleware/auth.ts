import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { getEnvConfig } from "../config/env.js";
import { UserModel, type UserRole } from "../models/User.js";
import { AppError, asyncHandler } from "../utils/http.js";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

const revokedTokens = new Set<string>();

export function revokeToken(token: string): void {
  if (token) {
    revokedTokens.add(token);
  }
}

export function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (typeof header === "string" && header.startsWith("Bearer ")) {
    return header.slice(7).trim() || null;
  }
  return null;
}

export const authenticate = asyncHandler<AuthenticatedRequest>(
  async (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    const token = extractBearerToken(req);
    if (!token) {
      throw new AppError("Authentication required. Missing Bearer token.", 401, "UNAUTHORIZED");
    }
    if (revokedTokens.has(token)) {
      throw new AppError("Session has been logged out. Please sign in again.", 401, "TOKEN_REVOKED");
    }

    const { jwtSecret } = getEnvConfig();
    if (!jwtSecret) {
      throw new AppError("JWT_SECRET is not configured on the server.", 500, "CONFIG_ERROR");
    }

    let payload: { sub?: string; role?: UserRole };
    try {
      payload = jwt.verify(token, jwtSecret) as { sub?: string; role?: UserRole };
    } catch {
      throw new AppError("Invalid or expired authentication token.", 401, "INVALID_TOKEN");
    }

    if (!payload.sub) {
      throw new AppError("Invalid authentication token payload.", 401, "INVALID_TOKEN");
    }

    const user = await UserModel.findById(payload.sub);
    if (!user || user.status !== "Active") {
      throw new AppError("User account is inactive or no longer exists.", 401, "ACCOUNT_INACTIVE");
    }

    req.user = {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
    };
    next();
  },
);

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError("Authentication required.", 401, "UNAUTHORIZED"));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied. Requires ${allowedRoles.join(" or ")} privileges.`,
          403,
          "FORBIDDEN",
        ),
      );
    }
    return next();
  };
}
