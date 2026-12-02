import mongoose, { Schema, type Document } from "mongoose";

export interface IEnquiry extends Document {
  fullName: string;
  company: string;
  workEmail: string;
  phone: string;
  topic: string;
  message: string;
  submittedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const enquirySchema = new Schema<IEnquiry>(
  {
    fullName: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    workEmail: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, default: "" },
    topic: { type: String, trim: true, default: "Product enquiry" },
    message: { type: String, required: true, trim: true },
    submittedAt: { type: Date, default: Date.now, index: true },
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

export const EnquiryModel =
  (mongoose.models.Enquiry as mongoose.Model<IEnquiry>) ||
  mongoose.model<IEnquiry>("Enquiry", enquirySchema);
