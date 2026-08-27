import { PrayerLog } from "../models/PrayerLog.js";
import { PRAYER_KEYS } from "../constants/islam.js";

export async function getLog(userId, date) {
  const log = await PrayerLog.findOne({ userId, date });
  return log || { userId, date, prayers: emptyPrayers() };
}

export async function upsertPrayer(userId, date, prayer, status, timezone) {
  const path = `prayers.${prayer}`;
  const log = await PrayerLog.findOneAndUpdate(
    { userId, date },
    {
      $set: {
        timezone,
        [path]: { status, recordedAt: status === "none" ? null : new Date() },
      },
      $setOnInsert: { userId, date },
    },
    { new: true, upsert: true }
  );
  return log;
}

export async function listRange(userId, from, to) {
  return PrayerLog.find({ userId, date: { $gte: from, $lte: to } }).sort({ date: 1 }).lean();
}

export function emptyPrayers() {
  return PRAYER_KEYS.reduce((acc, key) => {
    acc[key] = { status: "none" };
    return acc;
  }, {});
}

export function summarize(logs) {
  let completed = 0;
  let total = logs.length * PRAYER_KEYS.length;
  const perPrayer = Object.fromEntries(PRAYER_KEYS.map((k) => [k, 0]));
  const daily = logs.map((log) => {
    const prayers = log.prayers || {};
    let dayCount = 0;
    for (const key of PRAYER_KEYS) {
      const status = prayers[key]?.status;
      if (status && status !== "none" && status !== "missed") {
        dayCount += 1;
        perPrayer[key] += 1;
        completed += 1;
      }
    }
    return { date: log.date, completed: dayCount, total: 5 };
  });
  return { completed, total, percent: total ? Math.round((completed / total) * 100) : 0, perPrayer, daily };
}

export function computeStreaks(logs, today) {
  const map = new Map(logs.map((l) => [l.date, l]));
  const isComplete = (date) => {
    const log = map.get(date);
    if (!log) return false;
    return PRAYER_KEYS.every((k) => {
      const s = log.prayers?.[k]?.status;
      return s && s !== "none" && s !== "missed";
    });
  };

  let current = 0;
  let cursor = today;
  while (isComplete(cursor)) {
    current += 1;
    cursor = shiftDate(cursor, -1);
  }

  let best = 0;
  let run = 0;
  const dates = [...map.keys()].sort();
  let prev = null;
  for (const date of dates) {
    if (!isComplete(date)) {
      run = 0;
      prev = date;
      continue;
    }
    if (prev && shiftDate(prev, 1) === date) run += 1;
    else run = 1;
    best = Math.max(best, run);
    prev = date;
  }

  return { current, best };
}

export function mostConsistent(perPrayer) {
  return PRAYER_KEYS.reduce((best, key) => (perPrayer[key] > (perPrayer[best] || 0) ? key : best), PRAYER_KEYS[0]);
}

export function shiftDate(iso, days) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function dateDaysAgo(iso, days) {
  return shiftDate(iso, -days);
}
