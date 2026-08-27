import { UserPreferences } from "../models/UserPreferences.js";
import { ReadingGoal } from "../models/ReadingGoal.js";

async function getPrefs(userId) {
  return UserPreferences.findOneAndUpdate(
    { userId },
    { $setOnInsert: { userId } },
    { new: true, upsert: true }
  );
}

async function getGoal(userId) {
  return ReadingGoal.findOneAndUpdate(
    { userId },
    { $setOnInsert: { userId } },
    { new: true, upsert: true }
  );
}

export async function getProgress(userId) {
  const [prefs, goal] = await Promise.all([getPrefs(userId), getGoal(userId)]);
  return {
    tarawihDates: prefs.ramadanProgress?.tarawihDates || [],
    khatmJuz: prefs.ramadanProgress?.khatmJuz || 0,
    dailyTarget: goal.dailyTarget,
    ramadanKhatmTarget: goal.ramadanKhatmTarget,
  };
}

export async function updateProgress(userId, payload = {}) {
  const prefs = await getPrefs(userId);
  const goal = await getGoal(userId);
  const progress = prefs.ramadanProgress || { tarawihDates: [], khatmJuz: 0 };

  if (payload.tarawihDate) {
    const date = String(payload.tarawihDate);
    const has = progress.tarawihDates.includes(date);
    progress.tarawihDates = has
      ? progress.tarawihDates.filter((d) => d !== date)
      : [...progress.tarawihDates, date].slice(-40);
  }
  if (payload.khatmJuz != null) {
    progress.khatmJuz = Math.min(30, Math.max(0, Number(payload.khatmJuz)));
  }
  prefs.ramadanProgress = progress;
  prefs.markModified("ramadanProgress");
  await prefs.save();

  if (payload.dailyTarget != null) goal.dailyTarget = Number(payload.dailyTarget);
  if (payload.ramadanKhatmTarget != null) goal.ramadanKhatmTarget = Number(payload.ramadanKhatmTarget);
  await goal.save();

  return getProgress(userId);
}
