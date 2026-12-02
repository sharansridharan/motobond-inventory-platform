import mongoose, { Schema, type Document } from "mongoose";

export type MovementTransactionType = "Stock receipt" | "Tape cut" | "Adjustment";

export interface IStockMovement extends Document {
  product: mongoose.Types.ObjectId;
  sku: string;
  productName: string;
  roll?: mongoose.Types.ObjectId;
  rollId: string;
  transactionType: MovementTransactionType;
  quantityChange: number;
  previousStock: number;
  updatedStock: number;
  rollsDelta: number;
  operator?: mongoose.Types.ObjectId;
  operatorName: string;
  description: string;
  timestamp: Date;
  createdAt: Date;
  updatedAt: Date;
}

const stockMovementSchema = new Schema<IStockMovement>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "TapeProduct",
      required: true,
      index: true,
    },
    sku: { type: String, required: true, uppercase: true, trim: true, index: true },
    productName: { type: String, required: true, trim: true },
    roll: {
      type: Schema.Types.ObjectId,
      ref: "Roll",
      required: false,
    },
    rollId: { type: String, required: true, uppercase: true, trim: true, index: true },
    transactionType: {
      type: String,
      enum: ["Stock receipt", "Tape cut", "Adjustment"],
      required: true,
      index: true,
    },
    quantityChange: { type: Number, required: true },
    previousStock: { type: Number, required: true, min: 0 },
    updatedStock: { type: Number, required: true, min: 0 },
    rollsDelta: { type: Number, default: 0 },
    operator: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    operatorName: {
      type: String,
      required: true,
      trim: true,
      default: "Inventory Operator · Shift A",
    },
    description: { type: String, default: "", trim: true },
    timestamp: { type: Date, default: Date.now, index: true },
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

export const StockMovementModel =
  (mongoose.models.StockMovement as mongoose.Model<IStockMovement>) ||
  mongoose.model<IStockMovement>("StockMovement", stockMovementSchema);
