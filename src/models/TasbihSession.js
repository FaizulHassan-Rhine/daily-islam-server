import mongoose from "mongoose";

const tasbihSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    dhikr: { type: String, required: true, maxlength: 120 },
    count: { type: Number, required: true, min: 0 },
    target: { type: Number, default: 33 },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  },
  { timestamps: true }
);

tasbihSessionSchema.index({ userId: 1, date: -1 });
tasbihSessionSchema.index({ userId: 1, createdAt: -1 });

export const TasbihSession =
  mongoose.models.TasbihSession || mongoose.model("TasbihSession", tasbihSessionSchema);
