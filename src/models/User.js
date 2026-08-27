import mongoose from "mongoose";

const adjustmentSchema = new mongoose.Schema(
  {
    fajr: { type: Number, default: 0, min: -30, max: 30 },
    sunrise: { type: Number, default: 0, min: -30, max: 30 },
    dhuhr: { type: Number, default: 0, min: -30, max: 30 },
    asr: { type: Number, default: 0, min: -30, max: 30 },
    maghrib: { type: Number, default: 0, min: -30, max: 30 },
    isha: { type: Number, default: 0, min: -30, max: 30 },
    imsak: { type: Number, default: 0, min: -30, max: 30 },
  },
  { _id: false }
);

const locationSchema = new mongoose.Schema(
  {
    latitude: Number,
    longitude: Number,
    city: String,
    country: String,
    countryCode: String,
    timezone: String,
    source: { type: String, enum: ["geo", "manual"], default: "geo" },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    firebaseUid: { type: String, required: true, unique: true, index: true },
    email: { type: String, index: true },
    displayName: { type: String, default: "" },
    firstName: { type: String, default: "" },
    photoURL: { type: String, default: "" },
    language: { type: String, enum: ["en", "bn"], default: "en" },
    theme: { type: String, enum: ["light", "dark", "system"], default: "system" },
    location: { type: locationSchema, default: () => ({}) },
    prayerSettings: {
      calculationMethod: { type: Number, default: 1 },
      madhab: { type: String, enum: ["shafi", "hanafi"], default: "hanafi" },
      highLatitudeRule: { type: Number, default: 1 },
      adjustments: { type: adjustmentSchema, default: () => ({}) },
    },
    quranPreferences: {
      translationIds: { type: [Number], default: () => [20] },
      reciterId: { type: Number, default: 7 },
      arabicFontSize: { type: Number, default: 32 },
      translationFontSize: { type: Number, default: 16 },
      showTranslation: { type: Boolean, default: true },
      showTransliteration: { type: Boolean, default: false },
      arabicOnly: { type: Boolean, default: false },
    },
    fcmTokens: [
      {
        token: String,
        platform: { type: String, default: "web" },
        updatedAt: { type: Date, default: Date.now },
      },
    ],
    lastLoginAt: Date,
    deletedAt: { type: Date, default: null, index: true },
  },
  { timestamps: true }
);

userSchema.index({ "fcmTokens.token": 1 });

export const User = mongoose.models.User || mongoose.model("User", userSchema);
