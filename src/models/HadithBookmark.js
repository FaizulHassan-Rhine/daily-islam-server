import mongoose from "mongoose";

const hadithBookmarkSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    collectionId: { type: String, required: true },
    hadithNumber: { type: String, required: true },
    reference: { type: String, default: "" },
  },
  { timestamps: true }
);

hadithBookmarkSchema.index({ userId: 1, collectionId: 1, hadithNumber: 1 }, { unique: true });

export const HadithBookmark =
  mongoose.models.HadithBookmark || mongoose.model("HadithBookmark", hadithBookmarkSchema);
