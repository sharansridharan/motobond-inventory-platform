import type { Response } from "express";
import mongoose from "mongoose";
import { PurchaseReceiptModel } from "../models/index.js";
import type { AuthenticatedRequest } from "../middleware/auth.js";
import { receiveStockTransaction } from "../services/inventoryService.js";
import { AppError, asyncHandler, sendSuccess } from "../utils/http.js";
import { escapeRegex } from "../utils/inventoryMath.js";
import { requireNonEmptyString, requirePositiveNumber } from "../validators/schemas.js";

export const listPurchases = asyncHandler(async (req, res: Response) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const sku = typeof req.query.sku === "string" ? req.query.sku.trim().toUpperCase() : "";
  const page = Math.max(1, Number.parseInt(String(req.query.page || "1"), 10) || 1);
  const limit = Math.min(200, Math.max(1, Number.parseInt(String(req.query.limit || "100"), 10) || 100));

  const filter: Record<string, unknown> = {};
  if (sku) filter.sku = sku;
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [
      { productName: rx },
      { sku: rx },
      { vendorName: rx },
      { poNumber: rx },
      { invoiceNumber: rx },
      { "rollDetails.rollId": rx },
    ];
  }

  const [purchases, total] = await Promise.all([
    PurchaseReceiptModel.find(filter)
      .sort({ purchaseDate: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    PurchaseReceiptModel.countDocuments(filter),
  ]);

  return sendSuccess(res, purchases, 200, {
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

export const createPurchase = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const sku = requireNonEmptyString(body.sku, "Product SKU");
  const quantityRolls = requirePositiveNumber(
    body.quantityRolls ?? body.rollsAdded ?? body.quantity,
    "Quantity of rolls",
  );
  const metresAdded =
    body.totalMetres !== undefined || body.metresAdded !== undefined
      ? requirePositiveNumber(body.totalMetres ?? body.metresAdded, "Total metres")
      : undefined;

  const result = await receiveStockTransaction({
    sku,
    rollsAdded: quantityRolls,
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

export const getPurchaseById = asyncHandler(async (req, res: Response) => {
  const id = String(req.params.id || "");
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(`Invalid purchase ID "${id}".`, 400, "INVALID_ID");
  }
  const purchase = await PurchaseReceiptModel.findById(id)
    .populate("vendor", "vendorId companyName contactPerson phone email gstNumber")
    .populate("product", "productId name sku category width thickness");
  if (!purchase) {
    throw new AppError(`Purchase receipt "${id}" not found.`, 404, "PURCHASE_NOT_FOUND");
  }
  return sendSuccess(res, purchase);
});
