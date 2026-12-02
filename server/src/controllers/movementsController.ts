import type { Response } from "express";
import mongoose from "mongoose";
import { StockMovementModel } from "../models/index.js";
import { AppError, asyncHandler, sendSuccess } from "../utils/http.js";
import { escapeRegex } from "../utils/inventoryMath.js";

export const listMovements = asyncHandler(async (req, res: Response) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const type = typeof req.query.type === "string" ? req.query.type.trim() : "";
  const sku = typeof req.query.sku === "string" ? req.query.sku.trim().toUpperCase() : "";
  const operator = typeof req.query.operator === "string" ? req.query.operator.trim() : "";
  const page = Math.max(1, Number.parseInt(String(req.query.page || "1"), 10) || 1);
  const limit = Math.min(200, Math.max(1, Number.parseInt(String(req.query.limit || "100"), 10) || 100));

  const filter: Record<string, unknown> = {};
  if (type && type !== "All" && type !== "All types" && type !== "All transactions") {
    if (type === "Positive" || type === "Stock Added") {
      filter.quantityChange = { $gt: 0 };
    } else if (type === "Negative" || type === "Stock Reduced") {
      filter.quantityChange = { $lt: 0 };
    } else {
      filter.transactionType = type;
    }
  }
  if (sku) filter.sku = sku;
  if (operator && operator !== "All employees") filter.operatorName = operator;
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ productName: rx }, { sku: rx }, { rollId: rx }, { operatorName: rx }];
  }

  const [movements, total] = await Promise.all([
    StockMovementModel.find(filter)
      .sort({ timestamp: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    StockMovementModel.countDocuments(filter),
  ]);

  return sendSuccess(res, movements, 200, {
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

export const getMovementById = asyncHandler(async (req, res: Response) => {
  const id = String(req.params.id || "");
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(`Invalid movement ID "${id}".`, 400, "INVALID_ID");
  }
  const movement = await StockMovementModel.findById(id);
  if (!movement) {
    throw new AppError(`Stock movement "${id}" not found.`, 404, "MOVEMENT_NOT_FOUND");
  }
  return sendSuccess(res, movement);
});
