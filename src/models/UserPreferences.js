import mongoose from "mongoose";

const userPreferencesSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    nameFavorites: { type: [Number], default: [] },
    duaFavorites: { type: [String], default: [] },
    privacy: {
      shareStats: { type: Boolean, default: false },
    },
    ramadanProgress: {
      tarawihDates: { type: [String], default: [] },
      khatmJuz: { type: Number, default: 0, min: 0, max: 30 },
    },
  },
  { timestamps: true }
);

export const UserPreferences =
  mongoose.models.UserPreferences || mongoose.model("UserPreferences", userPreferencesSchema);
