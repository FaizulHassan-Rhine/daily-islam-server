import { FastingLog } from "../models/FastingLog.js";

export async function upsertFast(userId, { date, type, completed = true, note = "" }) {
  return FastingLog.findOneAndUpdate(
    { userId, date, type },
    { $set: { completed, note }, $setOnInsert: { userId, date, type } },
    { new: true, upsert: true }
  );
}

export async function removeFast(userId, date, type) {
  await FastingLog.deleteOne({ userId, date, type });
}

export async function listFasts(userId, { from, to, type } = {}) {
  const filter = { userId };
  if (from || to) filter.date = {};
  if (from) filter.date.$gte = from;
  if (to) filter.date.$lte = to;
  if (type) filter.type = type;
  return FastingLog.find(filter).sort({ date: -1 }).lean();
}

export function fastingStats(logs, ramadanDays = []) {
  const byType = {};
  for (const log of logs) {
    byType[log.type] = (byType[log.type] || 0) + (log.completed ? 1 : 0);
  }
  const completed = logs.filter((l) => l.completed);
  const ramadanCompleted = completed.filter((l) => l.type === "ramadan").length;
  const dates = [...new Set(completed.map((l) => l.date))].sort();
  let streak = 0;
  if (dates.length) {
    let cursor = dates[dates.length - 1];
    const set = new Set(dates);
    while (set.has(cursor)) {
      streak += 1;
      cursor = shiftIso(cursor, -1);
    }
  }
  return {
    total: completed.length,
    byType,
    streak,
    ramadan: {
      completed: ramadanCompleted,
      possible: ramadanDays.length || 30,
    },
  };
}

function shiftIso(iso, days) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
