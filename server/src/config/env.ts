import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const candidateEnvPaths = [
  path.resolve(__dirname, "../../.env"),
  path.resolve(__dirname, "../../../../.env"),
  path.resolve(process.cwd(), ".env"),
  path.resolve(process.cwd(), "server/.env"),
];

for (const envPath of candidateEnvPaths) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
    break;
  }
}

export interface ServerConfig {
  nodeEnv: string;
  port: number;
  mongoUri: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  corsOrigins: string[];
  allowDirectPortalAccess: boolean;
  seedAdminEmail: string;
  seedAdminPassword: string;
  seedEmployeeEmail: string;
  seedEmployeePassword: string;
}

const DEFAULT_CORS_ORIGINS = [
  "https://motobond-inventory-platform.vercel.app",
  "http://localhost:8443",
  "http://127.0.0.1:8443",
  "http://localhost:5173",
];

function parseOrigins(raw?: string): string[] {
  const configured = raw
    ? raw
        .split(",")
        .map((item) => item.trim().replace(/\/+$/, ""))
        .filter(Boolean)
    : [];
  if (configured.includes("*")) {
    return ["*"];
  }
  return Array.from(new Set([...DEFAULT_CORS_ORIGINS, ...configured]));
}

export function getEnvConfig(): ServerConfig {
  return {
    nodeEnv: process.env.NODE_ENV || "development",
    port: Number.parseInt(process.env.PORT || "5000", 10) || 5000,
    mongoUri: (process.env.MONGODB_URI || "").trim(),
    jwtSecret: (process.env.JWT_SECRET || "").trim(),
    jwtExpiresIn: (process.env.JWT_EXPIRES_IN || "12h").trim(),
    corsOrigins: parseOrigins(process.env.CORS_ORIGIN),
    allowDirectPortalAccess:
      String(process.env.ALLOW_DIRECT_PORTAL_ACCESS || "").trim().toLowerCase() === "true",
    seedAdminEmail: (process.env.SEED_ADMIN_EMAIL || "").trim().toLowerCase(),
    seedAdminPassword: (process.env.SEED_ADMIN_PASSWORD || "").trim(),
    seedEmployeeEmail: (process.env.SEED_EMPLOYEE_EMAIL || "").trim().toLowerCase(),
    seedEmployeePassword: (process.env.SEED_EMPLOYEE_PASSWORD || "").trim(),
  };
}
