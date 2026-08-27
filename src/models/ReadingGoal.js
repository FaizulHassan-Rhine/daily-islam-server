import mongoose from "mongoose";

const readingGoalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    type: { type: String, enum: ["ayahs", "pages", "minutes"], default: "ayahs" },
    dailyTarget: { type: Number, default: 10, min: 1, max: 1000 },
    ramadanKhatmTarget: { type: Number, default: 1, min: 1, max: 30 },
  },
  { timestamps: true }
);

export const ReadingGoal =
  mongoose.models.ReadingGoal || mongoose.model("ReadingGoal", readingGoalSchema);
