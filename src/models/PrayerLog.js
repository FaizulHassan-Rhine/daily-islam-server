import mongoose from "mongoose";
import { PRAYER_KEYS, PRAYER_STATUSES } from "../constants/islam.js";

const prayerEntrySchema = new mongoose.Schema(
  {
    status: { type: String, enum: PRAYER_STATUSES, default: "none" },
    recordedAt: Date,
  },
  { _id: false }
);

const prayersShape = PRAYER_KEYS.reduce((acc, key) => {
  acc[key] = { type: prayerEntrySchema, default: () => ({ status: "none" }) };
  return acc;
}, {});

const prayerLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    timezone: { type: String, default: "UTC" },
    prayers: { type: prayersShape, default: () => ({}) },
  },
  { timestamps: true }
);

prayerLogSchema.index({ userId: 1, date: 1 }, { unique: true });
prayerLogSchema.index({ userId: 1, updatedAt: -1 });

export const PrayerLog =
  mongoose.models.PrayerLog || mongoose.model("PrayerLog", prayerLogSchema);
