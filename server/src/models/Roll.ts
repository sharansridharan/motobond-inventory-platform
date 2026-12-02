import mongoose, { Schema, type Document } from "mongoose";

export type RollStatus = "Available" | "Partial" | "Depleted";

export interface IRoll extends Document {
  rollId: string;
  product: mongoose.Types.ObjectId;
  sku: string;
  originalLength: number;
  remainingLength: number;
  status: RollStatus;
  receivedDate: Date;
  purchaseReceipt?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const rollSchema = new Schema<IRoll>(
  {
    rollId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    product: {
      type: Schema.Types.ObjectId,
      ref: "TapeProduct",
      required: true,
      index: true,
    },
    sku: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    originalLength: { type: Number, required: true, min: 0.1 },
    remainingLength: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["Available", "Partial", "Depleted"],
      default: "Available",
      index: true,
    },
    receivedDate: { type: Date, default: Date.now },
    purchaseReceipt: {
      type: Schema.Types.ObjectId,
      ref: "PurchaseReceipt",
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

rollSchema.pre("save", function updateRollStatus(next) {
  if (this.remainingLength <= 0.001) {
    this.remainingLength = 0;
    this.status = "Depleted";
  } else if (this.remainingLength < this.originalLength) {
    this.status = "Partial";
  } else {
    this.status = "Available";
  }
  next();
});

export const RollModel =
  (mongoose.models.Roll as mongoose.Model<IRoll>) || mongoose.model<IRoll>("Roll", rollSchema);
