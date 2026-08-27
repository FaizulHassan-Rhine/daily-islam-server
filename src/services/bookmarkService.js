import { QuranBookmark } from "../models/QuranBookmark.js";
import { QuranProgress } from "../models/QuranProgress.js";
import { HadithBookmark } from "../models/HadithBookmark.js";
import { DuaBookmark } from "../models/DuaBookmark.js";
import { UserPreferences } from "../models/UserPreferences.js";

export async function listQuranBookmarks(userId) {
  return QuranBookmark.find({ userId }).sort({ createdAt: -1 }).lean();
}

export async function addQuranBookmark(userId, { surah, ayah, note }) {
  return QuranBookmark.findOneAndUpdate(
    { userId, surah, ayah },
    { $set: { note: note || "" }, $setOnInsert: { userId, surah, ayah } },
    { new: true, upsert: true }
  );
}

export async function removeQuranBookmark(userId, surah, ayah) {
  await QuranBookmark.deleteOne({ userId, surah, ayah });
}

export async function getQuranProgress(userId) {
  return QuranProgress.findOne({ userId }).lean();
}

export async function saveQuranProgress(userId, { surah, ayah }) {
  const doc = await QuranProgress.findOneAndUpdate(
    { userId },
    {
      $set: { surah, ayah },
      $setOnInsert: { userId },
      $push: { history: { $each: [{ surah, ayah, readAt: new Date() }], $slice: -50 } },
    },
    { new: true, upsert: true }
  );
  return doc;
}

export async function listHadithBookmarks(userId) {
  return HadithBookmark.find({ userId }).sort({ createdAt: -1 }).lean();
}

export async function addHadithBookmark(userId, payload) {
  return HadithBookmark.findOneAndUpdate(
    { userId, collectionId: payload.collectionId, hadithNumber: String(payload.hadithNumber) },
    { $set: { reference: payload.reference || "" }, $setOnInsert: { userId, collectionId: payload.collectionId, hadithNumber: String(payload.hadithNumber) } },
    { new: true, upsert: true }
  );
}

export async function removeHadithBookmark(userId, collectionId, hadithNumber) {
  await HadithBookmark.deleteOne({ userId, collectionId, hadithNumber: String(hadithNumber) });
}

export async function listDuaBookmarks(userId) {
  return DuaBookmark.find({ userId }).sort({ createdAt: -1 }).lean();
}

export async function addDuaBookmark(userId, duaId) {
  return DuaBookmark.findOneAndUpdate(
    { userId, duaId },
    { $setOnInsert: { userId, duaId } },
    { new: true, upsert: true }
  );
}

export async function removeDuaBookmark(userId, duaId) {
  await DuaBookmark.deleteOne({ userId, duaId });
}

export async function toggleNameFavorite(userId, number) {
  const prefs = await UserPreferences.findOneAndUpdate(
    { userId },
    { $setOnInsert: { userId } },
    { new: true, upsert: true }
  );
  const has = prefs.nameFavorites.includes(number);
  prefs.nameFavorites = has
    ? prefs.nameFavorites.filter((n) => n !== number)
    : [...prefs.nameFavorites, number];
  await prefs.save();
  return prefs.nameFavorites;
}
