import mongoose, { Schema, type Document } from "mongoose";

export interface IPurchaseRollDetail {
  rollId: string;
  lengthMetres: number;
}

export interface IPurchaseReceipt extends Document {
  poNumber: string;
  invoiceNumber: string;
  vendor?: mongoose.Types.ObjectId;
  vendorName: string;
  product: mongoose.Types.ObjectId;
  sku: string;
  productName: string;
  purchaseDate: Date;
  quantityRolls: number;
  totalMetres: number;
  rollDetails: IPurchaseRollDetail[];
  unitCost: number;
  offerDetails: string;
  materialNotes: string;
  totalAmount: number;
  receivedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const purchaseReceiptSchema = new Schema<IPurchaseReceipt>(
  {
    poNumber: { type: String, trim: true, default: "", index: true },
    invoiceNumber: { type: String, trim: true, default: "", index: true },
    vendor: {
      type: Schema.Types.ObjectId,
      ref: "Vendor",
      required: false,
      index: true,
    },
    vendorName: { type: String, required: true, trim: true },
    product: {
      type: Schema.Types.ObjectId,
      ref: "TapeProduct",
      required: true,
      index: true,
    },
    sku: { type: String, required: true, uppercase: true, trim: true, index: true },
    productName: { type: String, required: true, trim: true },
    purchaseDate: { type: Date, required: true, default: Date.now, index: true },
    quantityRolls: { type: Number, required: true, min: 1 },
    totalMetres: { type: Number, required: true, min: 0.1 },
    rollDetails: [
      {
        _id: false,
        rollId: { type: String, required: true },
        lengthMetres: { type: Number, required: true, min: 0.1 },
      },
    ],
    unitCost: { type: Number, required: true, min: 0 },
    offerDetails: { type: String, default: "", trim: true },
    materialNotes: { type: String, default: "", trim: true },
    totalAmount: { type: Number, required: true, min: 0 },
    receivedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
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

export const PurchaseReceiptModel =
  (mongoose.models.PurchaseReceipt as mongoose.Model<IPurchaseReceipt>) ||
  mongoose.model<IPurchaseReceipt>("PurchaseReceipt", purchaseReceiptSchema);
