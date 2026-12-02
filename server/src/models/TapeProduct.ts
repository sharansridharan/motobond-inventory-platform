import mongoose, { Schema, type Document } from "mongoose";
import { computeStockStatus, parseRollLengthMetres } from "../utils/inventoryMath.js";

export type TapeCategory =
  | "Double-Sided Tapes"
  | "Masking Tapes"
  | "Foam Tapes"
  | "Specialty Tapes";

export type StockStatus = "Healthy" | "Low" | "Critical";

export interface ITapeProduct extends Document {
  productId: string;
  name: string;
  sku: string;
  category: TapeCategory;
  tapeType: string;
  width: string;
  thickness: string;
  brand: string;
  standardLength: string;
  purchasePrice: number;
  sellingPrice: number;
  minimumStockLevel: number;
  rolls: number;
  metres: number;
  unitValue: number;
  minimumMetres: number;
  status: StockStatus;
  imageKey: string;
  application: string;
  adhesiveSystem: string;
  tempResistance: string;
  linerType: string;
  createdAt: Date;
  updatedAt: Date;
}

const tapeProductSchema = new Schema<ITapeProduct>(
  {
    productId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    sku: {
      type: String,
      required: [true, "SKU is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ["Double-Sided Tapes", "Masking Tapes", "Foam Tapes", "Specialty Tapes"],
      required: true,
      index: true,
    },
    tapeType: { type: String, required: true, trim: true },
    width: { type: String, required: true, trim: true },
    thickness: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    standardLength: { type: String, required: true, trim: true },
    purchasePrice: { type: Number, required: true, min: 0 },
    sellingPrice: { type: Number, required: true, min: 0 },
    minimumStockLevel: { type: Number, required: true, min: 0, default: 5 },
    rolls: { type: Number, required: true, min: 0, default: 0 },
    metres: { type: Number, required: true, min: 0, default: 0 },
    unitValue: { type: Number, required: true, min: 0, default: 12 },
    minimumMetres: { type: Number, required: true, min: 0, default: 250 },
    status: {
      type: String,
      enum: ["Healthy", "Low", "Critical"],
      default: "Healthy",
      index: true,
    },
    imageKey: { type: String, required: true, trim: true, default: "ds-pet" },
    application: { type: String, default: "", trim: true },
    adhesiveSystem: { type: String, default: "", trim: true },
    tempResistance: { type: String, default: "", trim: true },
    linerType: { type: String, default: "", trim: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const obj = ret as Record<string, unknown>;
        obj.id = obj.productId;
        delete obj.__v;
        return obj;
      },
    },
  },
);

tapeProductSchema.index({ name: "text", sku: "text", brand: "text", tapeType: "text" });

tapeProductSchema.pre("save", function syncDerivedFields(next) {
  const rollLen = parseRollLengthMetres(this.standardLength);
  this.minimumMetres = Math.round(this.minimumStockLevel * rollLen);
  this.unitValue = Math.max(12, Math.round(this.sellingPrice / rollLen));
  this.status = computeStockStatus(this.metres, this.minimumMetres);
  next();
});

export const TapeProductModel =
  (mongoose.models.TapeProduct as mongoose.Model<ITapeProduct>) ||
  mongoose.model<ITapeProduct>("TapeProduct", tapeProductSchema);
