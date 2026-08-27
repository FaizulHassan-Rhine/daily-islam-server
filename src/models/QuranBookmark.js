import mongoose from "mongoose";

const quranBookmarkSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    surah: { type: Number, required: true, min: 1, max: 114 },
    ayah: { type: Number, required: true, min: 1 },
    note: { type: String, default: "", maxlength: 500 },
  },
  { timestamps: true }
);

quranBookmarkSchema.index({ userId: 1, surah: 1, ayah: 1 }, { unique: true });

export const QuranBookmark =
  mongoose.models.QuranBookmark || mongoose.model("QuranBookmark", quranBookmarkSchema);
