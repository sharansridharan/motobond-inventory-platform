import crypto from "node:crypto";
import type { Response } from "express";
import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { getEnvConfig } from "../config/env.js";
import { UserModel } from "../models/User.js";
import {
  extractBearerToken,
  revokeToken,
  type AuthenticatedRequest,
} from "../middleware/auth.js";
import { AppError, asyncHandler, sendSuccess } from "../utils/http.js";
import { requireNonEmptyString, validateEmail } from "../validators/schemas.js";

export const login = asyncHandler(async (req, res: Response) => {
  const email = validateEmail(req.body?.email, "Email");
  const password = requireNonEmptyString(req.body?.password, "Password");
  const requestedPortal = req.body?.portal;

  const user = await UserModel.findOne({ email }).select("+passwordHash");
  if (!user) {
    throw new AppError("Invalid email or password.", 401, "INVALID_CREDENTIALS");
  }
  if (user.status !== "Active") {
    throw new AppError("Account is inactive. Contact an administrator.", 403, "ACCOUNT_INACTIVE");
  }

  const passwordValid = await bcrypt.compare(password, user.passwordHash);
  if (!passwordValid) {
    throw new AppError("Invalid email or password.", 401, "INVALID_CREDENTIALS");
  }

  if (requestedPortal === "admin" && user.role !== "Admin") {
    throw new AppError(
      "Admin Portal requires Administrator role privileges.",
      403,
      "FORBIDDEN_PORTAL",
    );
  }

  const { jwtSecret, jwtExpiresIn } = getEnvConfig();
  if (!jwtSecret) {
    throw new AppError("JWT_SECRET is not configured on the server.", 500, "CONFIG_ERROR");
  }

  const signOptions: SignOptions = {
    expiresIn: jwtExpiresIn as SignOptions["expiresIn"],
  };

  const token = jwt.sign(
    {
      sub: String(user._id),
      role: user.role,
      name: user.name,
      email: user.email,
      jti: crypto.randomUUID(),
    },
    jwtSecret,
    signOptions,
  );

  return sendSuccess(res, {
    token,
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    },
  });
});

export const portalSession = asyncHandler(async (req, res: Response) => {
  const { allowDirectPortalAccess, jwtSecret, jwtExpiresIn } = getEnvConfig();
  if (!allowDirectPortalAccess) {
    throw new AppError(
      "Direct credential-free portal access is disabled. Please sign in with credentials.",
      403,
      "DIRECT_ACCESS_DISABLED",
    );
  }
  if (!jwtSecret) {
    throw new AppError("JWT_SECRET is not configured on the server.", 500, "CONFIG_ERROR");
  }

  const portal = req.body?.portal === "admin" ? "admin" : "employee";
  const targetRole = portal === "admin" ? "Admin" : "Employee";

  const user = await UserModel.findOne({ role: targetRole, status: "Active" }).sort({
    createdAt: 1,
  });
  if (!user) {
    throw new AppError(
      `No active ${targetRole} user found in the database. Run npm run seed first.`,
      404,
      "USER_NOT_FOUND",
    );
  }

  const signOptions: SignOptions = {
    expiresIn: jwtExpiresIn as SignOptions["expiresIn"],
  };

  const token = jwt.sign(
    {
      sub: String(user._id),
      role: user.role,
      name: user.name,
      email: user.email,
      jti: crypto.randomUUID(),
    },
    jwtSecret,
    signOptions,
  );

  return sendSuccess(res, {
    token,
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    },
  });
});

export const logout = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const token = extractBearerToken(req);
  if (token) {
    revokeToken(token);
  }
  return sendSuccess(res, { loggedOut: true });
});

export const getMe = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw new AppError("Authentication required.", 401, "UNAUTHORIZED");
  }
  const user = await UserModel.findById(req.user.id);
  if (!user) {
    throw new AppError("Authenticated user not found.", 404, "USER_NOT_FOUND");
  }
  return sendSuccess(res, {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
  });
});
