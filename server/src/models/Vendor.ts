import mongoose, { Schema, type Document } from "mongoose";

export type VendorStatus = "Active" | "Inactive";

export interface IVendor extends Document {
  vendorId: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  gstNumber: string;
  paymentTerms: string;
  status: VendorStatus;
  notes: string;
  associatedProducts: mongoose.Types.ObjectId[];
  associatedProductSkus: string[];
  createdAt: Date;
  updatedAt: Date;
}

const vendorSchema = new Schema<IVendor>(
  {
    vendorId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    companyName: { type: String, required: true, trim: true },
    contactPerson: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    address: { type: String, required: true, trim: true },
    gstNumber: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      match: [
        /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/,
        "Invalid 15-character GSTIN format",
      ],
    },
    paymentTerms: { type: String, required: true, trim: true, default: "Net 30" },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
      index: true,
    },
    notes: { type: String, default: "", trim: true },
    associatedProducts: [
      {
        type: Schema.Types.ObjectId,
        ref: "TapeProduct",
      },
    ],
    associatedProductSkus: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const obj = ret as Record<string, unknown>;
        delete obj.__v;
        return obj;
      },
    },
  },
);

export const VendorModel =
  (mongoose.models.Vendor as mongoose.Model<IVendor>) ||
  mongoose.model<IVendor>("Vendor", vendorSchema);
