import mongoose from "mongoose";
import {
  TapeProductModel,
  RollModel,
  VendorModel,
  PurchaseReceiptModel,
  StockMovementModel,
  type ITapeProduct,
} from "../models/index.js";
import { AppError } from "../utils/http.js";
import {
  computeStockStatus,
  generateUniqueRollId,
  parseRollLengthMetres,
} from "../utils/inventoryMath.js";

export interface ReceiveStockParams {
  sku: string;
  rollsAdded: number;
  metresAdded?: number;
  vendorId?: string;
  vendorName?: string;
  purchaseDate?: string | Date;
  poNumber?: string;
  invoiceNumber?: string;
  unitCost?: number;
  offerDetails?: string;
  materialNotes?: string;
  operatorId?: string;
  operatorName?: string;
}

export async function receiveStockTransaction(params: ReceiveStockParams) {
  const skuUpper = params.sku.trim().toUpperCase();
  const product = await TapeProductModel.findOne({ sku: skuUpper });
  if (!product) {
    throw new AppError(`Product with SKU "${skuUpper}" not found.`, 404, "PRODUCT_NOT_FOUND");
  }

  const rollsAdded = Math.max(1, Math.round(params.rollsAdded));
  const stdLen = parseRollLengthMetres(product.standardLength);
  const totalMetresAdded =
    params.metresAdded && params.metresAdded > 0
      ? Number(params.metresAdded.toFixed(2))
      : Number((rollsAdded * stdLen).toFixed(2));
  const perRollLen = Number((totalMetresAdded / rollsAdded).toFixed(2));

  let resolvedVendor = null;
  if (params.vendorId) {
    resolvedVendor = await VendorModel.findOne({
      $or: [
        ...(mongoose.isValidObjectId(params.vendorId) ? [{ _id: params.vendorId }] : []),
        { vendorId: params.vendorId.trim().toUpperCase() },
      ],
    });
  } else if (params.vendorName) {
    resolvedVendor = await VendorModel.findOne({ companyName: params.vendorName.trim() });
  }

  const vendorName = resolvedVendor?.companyName || params.vendorName?.trim() || "Direct Supplier";
  const unitCost =
    params.unitCost !== undefined && params.unitCost >= 0
      ? params.unitCost
      : product.purchasePrice;
  const totalAmount = Number((rollsAdded * unitCost).toFixed(2));
  const purchaseDate = params.purchaseDate ? new Date(params.purchaseDate) : new Date();

  const rollDetails: Array<{ rollId: string; lengthMetres: number }> = [];
  const generatedRollDocs: Array<{
    rollId: string;
    product: mongoose.Types.ObjectId;
    sku: string;
    originalLength: number;
    remainingLength: number;
    status: "Available";
    receivedDate: Date;
  }> = [];

  for (let i = 0; i < rollsAdded; i += 1) {
    let candidate = generateUniqueRollId("RL");
    while (
      rollDetails.some((r) => r.rollId === candidate) ||
      (await RollModel.exists({ rollId: candidate }))
    ) {
      candidate = generateUniqueRollId("RL");
    }
    rollDetails.push({ rollId: candidate, lengthMetres: perRollLen });
    generatedRollDocs.push({
      rollId: candidate,
      product: product._id as mongoose.Types.ObjectId,
      sku: product.sku,
      originalLength: perRollLen,
      remainingLength: perRollLen,
      status: "Available",
      receivedDate: purchaseDate,
    });
  }

  const receipt = await PurchaseReceiptModel.create({
    poNumber: (params.poNumber || "").trim(),
    invoiceNumber: (params.invoiceNumber || "").trim(),
    vendor: resolvedVendor?._id,
    vendorName,
    product: product._id,
    sku: product.sku,
    productName: product.name,
    purchaseDate,
    quantityRolls: rollsAdded,
    totalMetres: totalMetresAdded,
    rollDetails,
    unitCost,
    offerDetails: (params.offerDetails || "").trim(),
    materialNotes: (params.materialNotes || "").trim(),
    totalAmount,
    receivedBy: params.operatorId ? new mongoose.Types.ObjectId(params.operatorId) : undefined,
  });

  const createdRolls = await RollModel.insertMany(
    generatedRollDocs.map((r) => ({ ...r, purchaseReceipt: receipt._id })),
  );

  const previousStock = product.metres;
  product.rolls += rollsAdded;
  product.metres = Number((product.metres + totalMetresAdded).toFixed(2));
  product.status = computeStockStatus(product.metres, product.minimumMetres);
  await product.save();

  const primaryRollId = rollDetails[0]?.rollId || generateUniqueRollId("RL");
  const movement = await StockMovementModel.create({
    product: product._id,
    sku: product.sku,
    productName: product.name,
    roll: createdRolls[0]?._id,
    rollId: primaryRollId,
    transactionType: "Stock receipt",
    quantityChange: totalMetresAdded,
    previousStock,
    updatedStock: product.metres,
    rollsDelta: rollsAdded,
    operator: params.operatorId ? new mongoose.Types.ObjectId(params.operatorId) : undefined,
    operatorName: params.operatorName || "Warehouse Operations",
    description: params.poNumber
      ? `PO ${params.poNumber} from ${vendorName}${params.invoiceNumber ? ` · Inv ${params.invoiceNumber}` : ""}`
      : `Received ${rollsAdded} roll(s) from ${vendorName}`,
    timestamp: purchaseDate,
  });

  return {
    product,
    receipt,
    rolls: createdRolls,
    movement,
  };
}

export interface CutTapeParams {
  sku: string;
  rollId: string;
  cutMetres: number;
  operatorId?: string;
  operatorName?: string;
  cuttingDate?: string | Date;
}

export async function cutTapeTransaction(params: CutTapeParams) {
  const skuUpper = params.sku.trim().toUpperCase();
  const rollIdUpper = params.rollId.trim().toUpperCase();

  const product = await TapeProductModel.findOne({ sku: skuUpper });
  if (!product) {
    throw new AppError(`Product with SKU "${skuUpper}" not found.`, 404, "PRODUCT_NOT_FOUND");
  }

  const cutMetres = Number(params.cutMetres);
  if (!Number.isFinite(cutMetres) || cutMetres <= 0) {
    throw new AppError("cutMetres must be greater than 0.", 400, "VALIDATION_ERROR");
  }

  let roll = await RollModel.findOne({ rollId: rollIdUpper, sku: skuUpper });
  if (!roll) {
    const rollByCode = await RollModel.findOne({ rollId: rollIdUpper });
    if (rollByCode) {
      throw new AppError(
        `Roll "${rollIdUpper}" belongs to SKU "${rollByCode.sku}", not "${skuUpper}".`,
        400,
        "ROLL_SKU_MISMATCH",
      );
    }

    if (product.rolls <= 0 || product.metres <= 0) {
      throw new AppError(
        `No active stock available for product "${skuUpper}".`,
        400,
        "INSUFFICIENT_STOCK",
      );
    }

    const stdLen = parseRollLengthMetres(product.standardLength);
    const defaultRollLen = Math.min(stdLen, product.metres);
    roll = await RollModel.create({
      rollId: rollIdUpper,
      product: product._id,
      sku: product.sku,
      originalLength: defaultRollLen,
      remainingLength: defaultRollLen,
      status: "Available",
      receivedDate: new Date(),
    });
  }

  if (cutMetres > roll.remainingLength + 0.0001) {
    throw new AppError(
      `Requested cut (${cutMetres.toFixed(2)} m) exceeds remaining length (${roll.remainingLength.toFixed(2)} m) on roll ${roll.rollId}.`,
      400,
      "INSUFFICIENT_ROLL_LENGTH",
    );
  }

  if (cutMetres > product.metres + 0.0001) {
    throw new AppError(
      `Requested cut (${cutMetres.toFixed(2)} m) exceeds total product stock (${product.metres.toFixed(2)} m).`,
      400,
      "INSUFFICIENT_STOCK",
    );
  }

  const wasDepletedBefore = roll.status === "Depleted" || roll.remainingLength <= 0;
  roll.remainingLength = Math.max(0, Number((roll.remainingLength - cutMetres).toFixed(2)));
  await roll.save();
  const becameDepleted = !wasDepletedBefore && roll.status === "Depleted";

  const previousStock = product.metres;
  product.metres = Math.max(0, Number((product.metres - cutMetres).toFixed(2)));
  if (becameDepleted && product.rolls > 0) {
    product.rolls = Math.max(0, product.rolls - 1);
  }
  if (product.metres <= 0) {
    product.rolls = 0;
  }
  product.status = computeStockStatus(product.metres, product.minimumMetres);
  await product.save();

  const cutTimestamp = params.cuttingDate ? new Date(params.cuttingDate) : new Date();
  const movement = await StockMovementModel.create({
    product: product._id,
    sku: product.sku,
    productName: product.name,
    roll: roll._id,
    rollId: roll.rollId,
    transactionType: "Tape cut",
    quantityChange: -cutMetres,
    previousStock,
    updatedStock: product.metres,
    rollsDelta: becameDepleted ? -1 : 0,
    operator: params.operatorId ? new mongoose.Types.ObjectId(params.operatorId) : undefined,
    operatorName: params.operatorName || "Inventory Operator · Shift A",
    description: `Cut ${cutMetres.toFixed(2)} m from roll ${roll.rollId} (${roll.remainingLength.toFixed(2)} m remaining)`,
    timestamp: cutTimestamp,
  });

  return {
    product,
    roll,
    movement,
  };
}

export function getEffectiveAlertStatus(
  product: Pick<ITapeProduct, "rolls" | "metres" | "status">,
): "Healthy" | "Low" | "Critical" | "Out of Stock" {
  if (product.rolls <= 0 || product.metres <= 0) return "Out of Stock";
  return product.status;
}
