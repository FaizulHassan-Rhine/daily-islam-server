import mongoose from "mongoose";

const reminderSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: true },
    offsetMinutes: { type: Number, enum: [0, 5, 10, 15, 30], default: 0 },
  },
  { _id: false }
);

const notificationSettingsSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    prayers: {
      fajr: { type: reminderSchema, default: () => ({}) },
      dhuhr: { type: reminderSchema, default: () => ({}) },
      asr: { type: reminderSchema, default: () => ({}) },
      maghrib: { type: reminderSchema, default: () => ({}) },
      isha: { type: reminderSchema, default: () => ({}) },
    },
    morningAdhkar: { enabled: { type: Boolean, default: false }, time: { type: String, default: "06:30" } },
    eveningAdhkar: { enabled: { type: Boolean, default: false }, time: { type: String, default: "17:30" } },
    fridayKahf: { enabled: { type: Boolean, default: false } },
    dailyQuran: { enabled: { type: Boolean, default: false } },
    dailyAyah: { enabled: { type: Boolean, default: false } },
    ramadanSehri: { enabled: { type: Boolean, default: true }, offsetMinutes: { type: Number, default: 15 } },
    ramadanIftar: { enabled: { type: Boolean, default: true }, offsetMinutes: { type: Number, default: 0 } },
  },
  { timestamps: true }
);

export const NotificationSettings =
  mongoose.models.NotificationSettings ||
  mongoose.model("NotificationSettings", notificationSettingsSchema);
