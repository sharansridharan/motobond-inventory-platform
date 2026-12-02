import type { Response } from "express";
import { EnquiryModel } from "../models/index.js";
import { asyncHandler, sendSuccess } from "../utils/http.js";
import { requireNonEmptyString, validateEmail } from "../validators/schemas.js";

export const createEnquiry = asyncHandler(async (req, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const fullName = requireNonEmptyString(body.fullName, "Full name");
  const company = requireNonEmptyString(body.company, "Company");
  const workEmail = validateEmail(body.workEmail, "Work email");
  const message = requireNonEmptyString(body.message, "Application details");
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const topic =
    typeof body.topic === "string" && body.topic.trim()
      ? body.topic.trim()
      : "Product enquiry";

  const created = await EnquiryModel.create({
    fullName,
    company,
    workEmail,
    phone,
    topic,
    message,
    submittedAt: new Date(),
  });

  return sendSuccess(res, created, 201);
});

export const listEnquiries = asyncHandler(async (req, res: Response) => {
  const page = Math.max(1, Number.parseInt(String(req.query.page || "1"), 10) || 1);
  const limit = Math.min(200, Math.max(1, Number.parseInt(String(req.query.limit || "50"), 10) || 50));

  const [enquiries, total] = await Promise.all([
    EnquiryModel.find()
      .sort({ submittedAt: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    EnquiryModel.countDocuments(),
  ]);

  return sendSuccess(res, enquiries, 200, {
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});
