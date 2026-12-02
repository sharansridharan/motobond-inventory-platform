import type { Response } from "express";
import {
  TapeProductModel,
  RollModel,
  StockMovementModel,
  PurchaseReceiptModel,
  VendorModel,
} from "../models/index.js";
import type { AuthenticatedRequest } from "../middleware/auth.js";
import {
  getEffectiveAlertStatus,
  receiveStockTransaction,
} from "../services/inventoryService.js";
import { AppError, asyncHandler, sendSuccess } from "../utils/http.js";
import { escapeRegex } from "../utils/inventoryMath.js";
import { requireNonEmptyString, requirePositiveNumber } from "../validators/schemas.js";

export const getInventory = asyncHandler(async (req, res: Response) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const category = typeof req.query.category === "string" ? req.query.category.trim() : "";
  const status = typeof req.query.status === "string" ? req.query.status.trim() : "";

  const filter: Record<string, unknown> = {};
  if (category && category !== "All categories") filter.category = category;
  if (status && status !== "All statuses") filter.status = status;
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ name: rx }, { sku: rx }, { tapeType: rx }, { brand: rx }];
  }

  const [products, rolls] = await Promise.all([
    TapeProductModel.find(filter).sort({ productId: 1 }),
    RollModel.find({ status: { $ne: "Depleted" } }).sort({ receivedDate: -1 }).limit(1000),
  ]);

  return sendSuccess(res, {
    products,
    activeRolls: rolls,
  });
});

export const receiveStock = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const sku = requireNonEmptyString(body.sku, "Product SKU");
  const rollsAdded = requirePositiveNumber(body.rollsAdded ?? body.rolls, "Number of rolls");
  const metresAdded =
    body.metresAdded !== undefined ? requirePositiveNumber(body.metresAdded, "Metres") : undefined;

  if (body.poNumber !== undefined && typeof body.poNumber !== "string") {
    throw new AppError("poNumber must be a string.", 400, "VALIDATION_ERROR");
  }

  const result = await receiveStockTransaction({
    sku,
    rollsAdded,
    metresAdded,
    vendorId: typeof body.vendorId === "string" ? body.vendorId : undefined,
    vendorName: typeof body.vendorName === "string" ? body.vendorName : undefined,
    purchaseDate: typeof body.purchaseDate === "string" ? body.purchaseDate : undefined,
    poNumber: typeof body.poNumber === "string" ? body.poNumber : undefined,
    invoiceNumber: typeof body.invoiceNumber === "string" ? body.invoiceNumber : undefined,
    unitCost: body.unitCost !== undefined ? Number(body.unitCost) : undefined,
    offerDetails: typeof body.offerDetails === "string" ? body.offerDetails : undefined,
    materialNotes: typeof body.materialNotes === "string" ? body.materialNotes : undefined,
    operatorId: req.user?.id,
    operatorName: req.user?.name || "Warehouse Operations",
  });

  return sendSuccess(res, result, 201);
});

export const getStockSummary = asyncHandler(async (_req, res: Response) => {
  const [products, totalMovements, totalReceipts, activeVendors, availableRolls] =
    await Promise.all([
      TapeProductModel.find(),
      StockMovementModel.countDocuments(),
      PurchaseReceiptModel.countDocuments(),
      VendorModel.countDocuments({ status: "Active" }),
      RollModel.countDocuments({ status: { $ne: "Depleted" } }),
    ]);

  let totalRolls = 0;
  let totalMetres = 0;
  let totalValue = 0;
  let lowCount = 0;
  let criticalCount = 0;
  let outOfStockCount = 0;

  const categoryTotals: Record<string, { name: string; metres: number; rolls: number; value: number }> = {
    "Double-Sided Tapes": { name: "Double-Sided Tapes", metres: 0, rolls: 0, value: 0 },
    "Masking Tapes": { name: "Masking Tapes", metres: 0, rolls: 0, value: 0 },
    "Foam Tapes": { name: "Foam Tapes", metres: 0, rolls: 0, value: 0 },
    "Specialty Tapes": { name: "Specialty Tapes", metres: 0, rolls: 0, value: 0 },
  };

  for (const p of products) {
    totalRolls += p.rolls;
    totalMetres += p.metres;
    totalValue += p.metres * p.unitValue;
    const eff = getEffectiveAlertStatus(p);
    if (eff === "Low") lowCount += 1;
    else if (eff === "Critical") criticalCount += 1;
    else if (eff === "Out of Stock") outOfStockCount += 1;

    const bucket = categoryTotals[p.category];
    if (bucket) {
      bucket.metres += p.metres;
      bucket.rolls += p.rolls;
      bucket.value += p.metres * p.unitValue;
    }
  }

  return sendSuccess(res, {
    totalProducts: products.length,
    totalRolls,
    availableRollRecords: availableRolls,
    totalMetres,
    totalValue,
    lowStockCount: lowCount + criticalCount + outOfStockCount,
    breakdown: {
      healthy: products.length - (lowCount + criticalCount + outOfStockCount),
      low: lowCount,
      critical: criticalCount,
      outOfStock: outOfStockCount,
    },
    totalMovements,
    totalReceipts,
    activeVendors,
    categoryInventory: Object.values(categoryTotals),
  });
});

export const getLowStockAlerts = asyncHandler(async (_req, res: Response) => {
  const products = await TapeProductModel.find().sort({ metres: 1 });
  const alerts = products
    .map((p) => ({
      product: p,
      effectiveStatus: getEffectiveAlertStatus(p),
    }))
    .filter((entry) => entry.effectiveStatus !== "Healthy");

  return sendSuccess(res, alerts, 200, { total: alerts.length });
});
