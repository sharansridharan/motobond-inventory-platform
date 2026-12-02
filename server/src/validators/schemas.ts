import { AppError } from "../utils/http.js";
import type { TapeCategory } from "../models/TapeProduct.js";

const VALID_CATEGORIES: TapeCategory[] = [
  "Double-Sided Tapes",
  "Masking Tapes",
  "Foam Tapes",
  "Specialty Tapes",
];

export function requireNonEmptyString(val: unknown, field: string): string {
  const s = typeof val === "string" ? val.trim() : "";
  if (!s) {
    throw new AppError(`${field} is required.`, 400, "VALIDATION_ERROR");
  }
  return s;
}

export function requirePositiveNumber(val: unknown, field: string): number {
  const num = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(num) || num <= 0) {
    throw new AppError(`${field} must be a positive number.`, 400, "VALIDATION_ERROR");
  }
  return num;
}

export function requireNonNegativeNumber(val: unknown, field: string): number {
  const num = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(num) || num < 0) {
    throw new AppError(`${field} must be a non-negative number.`, 400, "VALIDATION_ERROR");
  }
  return num;
}

export function validateCategory(val: unknown): TapeCategory {
  if (typeof val !== "string" || !VALID_CATEGORIES.includes(val as TapeCategory)) {
    throw new AppError(
      `Category must be one of: ${VALID_CATEGORIES.join(", ")}.`,
      400,
      "VALIDATION_ERROR",
    );
  }
  return val as TapeCategory;
}

export function validateEmail(val: unknown, field = "Email"): string {
  const email = requireNonEmptyString(val, field).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError(`${field} must be a valid email address.`, 400, "VALIDATION_ERROR");
  }
  return email;
}

export function validateVendorPayload(
  body: Record<string, unknown>,
  partial = false,
): Record<string, unknown> {
  const clean: Record<string, unknown> = {};

  if (!partial || body.companyName !== undefined) {
    clean.companyName = requireNonEmptyString(body.companyName, "Company Name");
  }
  if (!partial || body.contactPerson !== undefined) {
    clean.contactPerson = requireNonEmptyString(body.contactPerson, "Contact Person");
  }
  if (!partial || body.phone !== undefined) {
    const phone = requireNonEmptyString(body.phone, "Phone");
    const digits = phone.replace(/[\s\-()]/g, "");
    if (!/^\+?\d{7,15}$/.test(digits)) {
      throw new AppError("Phone must contain 7–15 digits.", 400, "VALIDATION_ERROR");
    }
    clean.phone = phone;
  }
  if (!partial || body.email !== undefined) {
    clean.email = validateEmail(body.email, "Vendor Email");
  }
  if (!partial || body.address !== undefined) {
    clean.address = requireNonEmptyString(body.address, "Address");
  }
  if (!partial || body.gstNumber !== undefined) {
    const gst = requireNonEmptyString(body.gstNumber, "GST Number").toUpperCase();
    if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gst)) {
      throw new AppError(
        "GST Number must be a valid 15-character GSTIN (e.g. 27AAACA8421K1Z5).",
        400,
        "VALIDATION_ERROR",
      );
    }
    clean.gstNumber = gst;
  }
  if (!partial || body.paymentTerms !== undefined) {
    clean.paymentTerms = requireNonEmptyString(body.paymentTerms, "Payment Terms");
  }
  if (body.status !== undefined) {
    if (body.status !== "Active" && body.status !== "Inactive") {
      throw new AppError("Vendor status must be Active or Inactive.", 400, "VALIDATION_ERROR");
    }
    clean.status = body.status;
  }
  if (body.notes !== undefined) {
    clean.notes = typeof body.notes === "string" ? body.notes.trim() : "";
  }
  if (body.associatedProductSkus !== undefined) {
    if (!Array.isArray(body.associatedProductSkus)) {
      throw new AppError("associatedProductSkus must be an array.", 400, "VALIDATION_ERROR");
    }
    clean.associatedProductSkus = Array.from(
      new Set(
        body.associatedProductSkus
          .filter((s): s is string => typeof s === "string")
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean),
      ),
    );
  }
  if (!partial && typeof body.vendorId === "string" && body.vendorId.trim()) {
    clean.vendorId = body.vendorId.trim().toUpperCase();
  }

  return clean;
}
