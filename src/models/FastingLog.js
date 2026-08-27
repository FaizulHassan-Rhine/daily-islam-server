import mongoose from "mongoose";
import { FASTING_TYPES } from "../constants/islam.js";

const fastingLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    type: { type: String, enum: FASTING_TYPES, default: "nafl" },
    completed: { type: Boolean, default: true },
    note: { type: String, default: "", maxlength: 280 },
  },
  { timestamps: true }
);

fastingLogSchema.index({ userId: 1, date: 1, type: 1 }, { unique: true });

export const FastingLog =
  mongoose.models.FastingLog || mongoose.model("FastingLog", fastingLogSchema);
