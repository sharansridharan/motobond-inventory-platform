import type { Response } from "express";
import { RollModel, StockMovementModel } from "../models/index.js";
import type { AuthenticatedRequest } from "../middleware/auth.js";
import { cutTapeTransaction } from "../services/inventoryService.js";
import { asyncHandler, sendSuccess } from "../utils/http.js";
import { requireNonEmptyString, requirePositiveNumber } from "../validators/schemas.js";

export const createCut = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const sku = requireNonEmptyString(body.sku, "Product SKU");
  const rollId = requireNonEmptyString(body.rollId, "Roll ID");
  const cutMetres = requirePositiveNumber(body.cutMetres, "Cutting length");
  const operatorName =
    typeof body.operatorName === "string" && body.operatorName.trim()
      ? body.operatorName.trim()
      : req.user?.name || "Inventory Operator · Shift A";

  const result = await cutTapeTransaction({
    sku,
    rollId,
    cutMetres,
    operatorId: req.user?.id,
    operatorName,
    cuttingDate: typeof body.cuttingDate === "string" ? body.cuttingDate : undefined,
  });

  return sendSuccess(res, result, 201);
});

export const listCuts = asyncHandler(async (req, res: Response) => {
  const sku = typeof req.query.sku === "string" ? req.query.sku.trim().toUpperCase() : "";
  const page = Math.max(1, Number.parseInt(String(req.query.page || "1"), 10) || 1);
  const limit = Math.min(200, Math.max(1, Number.parseInt(String(req.query.limit || "50"), 10) || 50));

  const filter: Record<string, unknown> = { transactionType: "Tape cut" };
  if (sku) filter.sku = sku;

  const [cuts, total, rolls] = await Promise.all([
    StockMovementModel.find(filter)
      .sort({ timestamp: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    StockMovementModel.countDocuments(filter),
    sku ? RollModel.find({ sku }).sort({ receivedDate: -1 }) : Promise.resolve([]),
  ]);

  return sendSuccess(res, { cuts, rolls }, 200, {
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});
