import mongoose from "mongoose";

const duaBookmarkSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    duaId: { type: String, required: true },
  },
  { timestamps: true }
);

duaBookmarkSchema.index({ userId: 1, duaId: 1 }, { unique: true });

export const DuaBookmark =
  mongoose.models.DuaBookmark || mongoose.model("DuaBookmark", duaBookmarkSchema);
