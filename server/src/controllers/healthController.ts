import type { Request, Response } from "express";
import { getDatabaseHealth } from "../config/database.js";
import { sendSuccess } from "../utils/http.js";

export function getHealth(_req: Request, res: Response) {
  const db = getDatabaseHealth();
  return sendSuccess(
    res,
    {
      service: "motobond-inventory-api",
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      database: db,
    },
    db.connected ? 200 : 503,
  );
}
