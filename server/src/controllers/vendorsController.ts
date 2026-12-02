import type { Response } from "express";
import mongoose from "mongoose";
import { VendorModel, TapeProductModel } from "../models/index.js";
import { AppError, asyncHandler, sendSuccess } from "../utils/http.js";
import { escapeRegex } from "../utils/inventoryMath.js";
import { validateVendorPayload } from "../validators/schemas.js";

function findVendorQuery(idOrCode: string) {
  const clean = idOrCode.trim();
  const clauses: Record<string, unknown>[] = [{ vendorId: clean.toUpperCase() }];
  if (mongoose.isValidObjectId(clean)) {
    clauses.unshift({ _id: clean });
  }
  return { $or: clauses };
}

async function generateVendorCode(): Promise<string> {
  const existing = await VendorModel.find({}, { vendorId: 1 });
  let maxNum = 1000;
  for (const v of existing) {
    const m = /^VND-(\d+)$/i.exec(v.vendorId);
    if (m) {
      const n = Number.parseInt(m[1], 10);
      if (Number.isFinite(n) && n > maxNum) maxNum = n;
    }
  }
  let code = `VND-${maxNum + 1}`;
  while (await VendorModel.exists({ vendorId: code })) {
    maxNum += 1;
    code = `VND-${maxNum + 1}`;
  }
  return code;
}

export const listVendors = asyncHandler(async (req, res: Response) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const status = typeof req.query.status === "string" ? req.query.status.trim() : "";
  const filter: Record<string, unknown> = {};
  if (status === "Active" || status === "Inactive") {
    filter.status = status;
  }
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [
      { companyName: rx },
      { contactPerson: rx },
      { vendorId: rx },
      { gstNumber: rx },
      { email: rx },
    ];
  }
  const vendors = await VendorModel.find(filter).sort({ createdAt: -1 });
  return sendSuccess(res, vendors, 200, { total: vendors.length });
});

export const getVendorById = asyncHandler(async (req, res: Response) => {
  const id = String(req.params.id || "");
  const vendor = await VendorModel.findOne(findVendorQuery(id)).populate(
    "associatedProducts",
    "productId name sku category",
  );
  if (!vendor) {
    throw new AppError(`Vendor "${id}" not found.`, 404, "VENDOR_NOT_FOUND");
  }
  return sendSuccess(res, vendor);
});

export const createVendor = asyncHandler(async (req, res: Response) => {
  const clean = validateVendorPayload((req.body ?? {}) as Record<string, unknown>, false);
  let vendorId = typeof clean.vendorId === "string" ? clean.vendorId : await generateVendorCode();
  if (await VendorModel.exists({ vendorId })) {
    vendorId = await generateVendorCode();
  }

  const skus = Array.isArray(clean.associatedProductSkus)
    ? (clean.associatedProductSkus as string[])
    : [];
  const linkedProducts = skus.length
    ? await TapeProductModel.find({ sku: { $in: skus } }, { _id: 1 })
    : [];

  const created = await VendorModel.create({
    ...clean,
    vendorId,
    associatedProducts: linkedProducts.map((p) => p._id),
    associatedProductSkus: skus,
  });

  return sendSuccess(res, created, 201);
});

export const updateVendor = asyncHandler(async (req, res: Response) => {
  const id = String(req.params.id || "");
  const vendor = await VendorModel.findOne(findVendorQuery(id));
  if (!vendor) {
    throw new AppError(`Vendor "${id}" not found.`, 404, "VENDOR_NOT_FOUND");
  }

  const clean = validateVendorPayload((req.body ?? {}) as Record<string, unknown>, true);
  Object.assign(vendor, clean);

  if (Array.isArray(clean.associatedProductSkus)) {
    const skus = clean.associatedProductSkus as string[];
    const linked = skus.length
      ? await TapeProductModel.find({ sku: { $in: skus } }, { _id: 1 })
      : [];
    vendor.associatedProducts = linked.map((p) => p._id as mongoose.Types.ObjectId);
  }

  await vendor.save();
  return sendSuccess(res, vendor);
});

export const deleteVendor = asyncHandler(async (req, res: Response) => {
  const id = String(req.params.id || "");
  const deleted = await VendorModel.findOneAndDelete(findVendorQuery(id));
  if (!deleted) {
    throw new AppError(`Vendor "${id}" not found.`, 404, "VENDOR_NOT_FOUND");
  }
  return sendSuccess(res, { deleted: true, vendorId: deleted.vendorId });
});
