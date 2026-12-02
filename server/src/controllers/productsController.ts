import type { Response } from "express";
import mongoose from "mongoose";
import { TapeProductModel, RollModel } from "../models/index.js";
import { AppError, asyncHandler, sendSuccess } from "../utils/http.js";
import { escapeRegex, parseRollLengthMetres } from "../utils/inventoryMath.js";
import {
  requireNonNegativeNumber,
  requireNonEmptyString,
  requirePositiveNumber,
  validateCategory,
} from "../validators/schemas.js";

function findProductQuery(idOrSku: string) {
  const clean = idOrSku.trim();
  const orClauses: Record<string, unknown>[] = [
    { productId: clean.toUpperCase() },
    { sku: clean.toUpperCase() },
  ];
  if (mongoose.isValidObjectId(clean)) {
    orClauses.unshift({ _id: clean });
  }
  return { $or: orClauses };
}

export const listProducts = asyncHandler(async (req, res: Response) => {
  const queryText = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const category = typeof req.query.category === "string" ? req.query.category.trim() : "";
  const status = typeof req.query.status === "string" ? req.query.status.trim() : "";
  const page = Math.max(1, Number.parseInt(String(req.query.page || "1"), 10) || 1);
  const limitRaw = Number.parseInt(String(req.query.limit || "500"), 10) || 500;
  const limit = Math.min(500, Math.max(1, limitRaw));

  const filter: Record<string, unknown> = {};
  if (category && category !== "All categories") {
    filter.category = category;
  }
  if (status && status !== "All statuses") {
    filter.status = status;
  }
  if (queryText) {
    const rx = new RegExp(escapeRegex(queryText), "i");
    filter.$or = [{ name: rx }, { sku: rx }, { brand: rx }, { tapeType: rx }, { productId: rx }];
  }

  const [items, total] = await Promise.all([
    TapeProductModel.find(filter)
      .sort({ productId: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    TapeProductModel.countDocuments(filter),
  ]);

  return sendSuccess(res, items, 200, {
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

export const getProductById = asyncHandler(async (req, res: Response) => {
  const id = String(req.params.id || "");
  const product = await TapeProductModel.findOne(findProductQuery(id));
  if (!product) {
    throw new AppError(`Product "${id}" not found.`, 404, "PRODUCT_NOT_FOUND");
  }
  const rolls = await RollModel.find({ product: product._id }).sort({ receivedDate: -1 });
  return sendSuccess(res, { product, rolls });
});

export const createProduct = asyncHandler(async (req, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const name = requireNonEmptyString(body.name, "Product Name");
  const sku = requireNonEmptyString(body.sku, "SKU").toUpperCase();
  const category = validateCategory(body.category);
  const tapeType = requireNonEmptyString(body.tapeType, "Tape Type");
  const width = requireNonEmptyString(body.width, "Width");
  const thickness = requireNonEmptyString(body.thickness, "Thickness");
  const brand = requireNonEmptyString(body.brand, "Brand");
  const standardLength = requireNonEmptyString(body.standardLength, "Standard Length");
  const purchasePrice = requirePositiveNumber(body.purchasePrice, "Purchase Price");
  const sellingPrice = requirePositiveNumber(body.sellingPrice, "Selling Price");
  const minimumStockLevel = requireNonNegativeNumber(
    body.minimumStockLevel ?? 8,
    "Minimum Stock Level",
  );

  const existing = await TapeProductModel.findOne({ sku });
  if (existing) {
    throw new AppError(`SKU "${sku}" already exists in the catalogue.`, 409, "DUPLICATE_SKU");
  }

  const rollLength = parseRollLengthMetres(standardLength);
  const rolls =
    body.rolls !== undefined
      ? requireNonNegativeNumber(body.rolls, "Rolls")
      : minimumStockLevel + 12;
  const metres =
    body.metres !== undefined
      ? requireNonNegativeNumber(body.metres, "Metres")
      : Math.round(rolls * rollLength);

  const count = await TapeProductModel.countDocuments();
  let productId =
    typeof body.productId === "string" && body.productId.trim()
      ? body.productId.trim().toUpperCase()
      : `MB-${String(count + 1).padStart(3, "0")}`;

  while (await TapeProductModel.exists({ productId })) {
    const suffix = Math.floor(100 + Math.random() * 900);
    productId = `MB-${count + 1}-${suffix}`;
  }

  const defaultImageByCat: Record<string, string> = {
    "Double-Sided Tapes": "ds-pet",
    "Masking Tapes": "mask-crepe",
    "Foam Tapes": "foam-acrylic",
    "Specialty Tapes": "spec-alufoil",
  };

  const product = await TapeProductModel.create({
    productId,
    name,
    sku,
    category,
    tapeType,
    width,
    thickness,
    brand,
    standardLength,
    purchasePrice,
    sellingPrice,
    minimumStockLevel,
    rolls,
    metres,
    imageKey:
      typeof body.imageKey === "string" && body.imageKey.trim()
        ? body.imageKey.trim()
        : defaultImageByCat[category] || "ds-pet",
    application:
      typeof body.application === "string" && body.application.trim()
        ? body.application.trim()
        : "Tier-1 & Tier-2 industrial assembly specification.",
    adhesiveSystem:
      typeof body.adhesiveSystem === "string" && body.adhesiveSystem.trim()
        ? body.adhesiveSystem.trim()
        : "High-Performance Industrial Acrylic",
    tempResistance:
      typeof body.tempResistance === "string" && body.tempResistance.trim()
        ? body.tempResistance.trim()
        : "-40°C to +150°C",
    linerType:
      typeof body.linerType === "string" && body.linerType.trim()
        ? body.linerType.trim()
        : "Siliconized Release Liner",
  });

  return sendSuccess(res, product, 201);
});

export const updateProduct = asyncHandler(async (req, res: Response) => {
  const id = String(req.params.id || "");
  const product = await TapeProductModel.findOne(findProductQuery(id));
  if (!product) {
    throw new AppError(`Product "${id}" not found.`, 404, "PRODUCT_NOT_FOUND");
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  if (body.name !== undefined) product.name = requireNonEmptyString(body.name, "Product Name");
  if (body.category !== undefined) product.category = validateCategory(body.category);
  if (body.tapeType !== undefined) product.tapeType = requireNonEmptyString(body.tapeType, "Tape Type");
  if (body.width !== undefined) product.width = requireNonEmptyString(body.width, "Width");
  if (body.thickness !== undefined) {
    product.thickness = requireNonEmptyString(body.thickness, "Thickness");
  }
  if (body.brand !== undefined) product.brand = requireNonEmptyString(body.brand, "Brand");
  if (body.standardLength !== undefined) {
    product.standardLength = requireNonEmptyString(body.standardLength, "Standard Length");
  }
  if (body.purchasePrice !== undefined) {
    product.purchasePrice = requirePositiveNumber(body.purchasePrice, "Purchase Price");
  }
  if (body.sellingPrice !== undefined) {
    product.sellingPrice = requirePositiveNumber(body.sellingPrice, "Selling Price");
  }
  if (body.minimumStockLevel !== undefined) {
    product.minimumStockLevel = requireNonNegativeNumber(
      body.minimumStockLevel,
      "Minimum Stock Level",
    );
  }
  if (body.rolls !== undefined) product.rolls = requireNonNegativeNumber(body.rolls, "Rolls");
  if (body.metres !== undefined) product.metres = requireNonNegativeNumber(body.metres, "Metres");
  if (typeof body.imageKey === "string" && body.imageKey.trim()) {
    product.imageKey = body.imageKey.trim();
  }
  if (typeof body.application === "string") product.application = body.application.trim();
  if (typeof body.adhesiveSystem === "string") product.adhesiveSystem = body.adhesiveSystem.trim();
  if (typeof body.tempResistance === "string") product.tempResistance = body.tempResistance.trim();
  if (typeof body.linerType === "string") product.linerType = body.linerType.trim();

  await product.save();
  return sendSuccess(res, product);
});

export const deleteProduct = asyncHandler(async (req, res: Response) => {
  const id = String(req.params.id || "");
  const product = await TapeProductModel.findOneAndDelete(findProductQuery(id));
  if (!product) {
    throw new AppError(`Product "${id}" not found.`, 404, "PRODUCT_NOT_FOUND");
  }
  await RollModel.deleteMany({ product: product._id });
  return sendSuccess(res, { deleted: true, sku: product.sku, productId: product.productId });
});
