import mongoose from "mongoose";

const quranProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    surah: { type: Number, required: true, min: 1, max: 114 },
    ayah: { type: Number, required: true, min: 1 },
    history: [
      {
        surah: Number,
        ayah: Number,
        readAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const QuranProgress =
  mongoose.models.QuranProgress || mongoose.model("QuranProgress", quranProgressSchema);
