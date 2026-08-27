import { User } from "../models/User.js";
import { UserPreferences } from "../models/UserPreferences.js";
import { NotificationSettings } from "../models/NotificationSettings.js";
import { ReadingGoal } from "../models/ReadingGoal.js";
import { AppError } from "../utils/asyncHandler.js";

function firstNameFrom(displayName = "", email = "") {
  const fromName = displayName.trim().split(/\s+/)[0];
  if (fromName) return fromName;
  return email.split("@")[0] || "Friend";
}

export async function syncFirebaseUser(decoded) {
  if (!decoded?.uid) throw new AppError("Invalid token.", 401, "INVALID_TOKEN");

  const firstName = firstNameFrom(decoded.name, decoded.email);
  const user = await User.findOneAndUpdate(
    { firebaseUid: decoded.uid },
    {
      $set: {
        email: decoded.email || "",
        displayName: decoded.name || "",
        firstName,
        photoURL: decoded.picture || "",
        lastLoginAt: new Date(),
        deletedAt: null,
      },
      $setOnInsert: {
        firebaseUid: decoded.uid,
        language: "en",
        theme: "system",
      },
    },
    { new: true, upsert: true }
  );

  await Promise.all([
    UserPreferences.updateOne({ userId: user._id }, { $setOnInsert: { userId: user._id } }, { upsert: true }),
    NotificationSettings.updateOne({ userId: user._id }, { $setOnInsert: { userId: user._id } }, { upsert: true }),
    ReadingGoal.updateOne({ userId: user._id }, { $setOnInsert: { userId: user._id } }, { upsert: true }),
  ]);

  return publicUser(user);
}

export function publicUser(user) {
  if (!user) return null;
  return {
    id: String(user._id),
    email: user.email,
    displayName: user.displayName,
    firstName: user.firstName,
    photoURL: user.photoURL,
    language: user.language,
    theme: user.theme,
    location: user.location || {},
    prayerSettings: user.prayerSettings,
    quranPreferences: user.quranPreferences,
    createdAt: user.createdAt,
  };
}

export async function updateProfile(user, payload) {
  const allowed = ["language", "theme", "displayName", "firstName", "quranPreferences"];
  for (const key of allowed) {
    if (payload[key] !== undefined) user[key] = payload[key];
  }
  await user.save();
  return publicUser(user);
}

export async function updatePrayerSettings(user, payload) {
  user.prayerSettings = {
    ...user.prayerSettings.toObject?.() || user.prayerSettings,
    ...payload,
    adjustments: {
      ...(user.prayerSettings.adjustments?.toObject?.() || user.prayerSettings.adjustments || {}),
      ...(payload.adjustments || {}),
    },
  };
  await user.save();
  return publicUser(user);
}

export async function updateLocation(user, location) {
  user.location = location;
  await user.save();
  return publicUser(user);
}

export async function exportUserData(userId) {
  const { PrayerLog } = await import("../models/PrayerLog.js");
  const { FastingLog } = await import("../models/FastingLog.js");
  const { QuranBookmark } = await import("../models/QuranBookmark.js");
  const { QuranProgress } = await import("../models/QuranProgress.js");
  const { HadithBookmark } = await import("../models/HadithBookmark.js");
  const { DuaBookmark } = await import("../models/DuaBookmark.js");
      const { TasbihSession } = await import("../models/TasbihSession.js");
      const { ReadingGoal } = await import("../models/ReadingGoal.js");

      const [prayerLogs, fastingLogs, quranBookmarks, quranProgress, hadithBookmarks, duaBookmarks, tasbih, readingGoal, preferences] =
        await Promise.all([
          PrayerLog.find({ userId }).lean(),
          FastingLog.find({ userId }).lean(),
          QuranBookmark.find({ userId }).lean(),
          QuranProgress.findOne({ userId }).lean(),
          HadithBookmark.find({ userId }).lean(),
          DuaBookmark.find({ userId }).lean(),
          TasbihSession.find({ userId }).lean(),
          ReadingGoal.findOne({ userId }).lean(),
          UserPreferences.findOne({ userId }).lean(),
        ]);

      return {
        exportedAt: new Date().toISOString(),
        prayerLogs,
        fastingLogs,
        quranBookmarks,
        quranProgress,
        hadithBookmarks,
        duaBookmarks,
        tasbih,
        readingGoal,
        ramadanProgress: preferences?.ramadanProgress || null,
      };
}

export async function deleteAccount(user) {
  user.deletedAt = new Date();
  user.fcmTokens = [];
  user.email = "";
  user.photoURL = "";
  user.displayName = "Deleted user";
  await user.save();
}
