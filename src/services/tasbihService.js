import { TasbihSession } from "../models/TasbihSession.js";

export async function saveSession(userId, payload) {
  return TasbihSession.create({
    userId,
    dhikr: payload.dhikr,
    count: payload.count,
    target: payload.target,
    date: payload.date,
  });
}

export async function listSessions(userId, { limit = 30 } = {}) {
  return TasbihSession.find({ userId }).sort({ createdAt: -1 }).limit(limit).lean();
}

export async function tasbihStats(userId, today) {
  const sessions = await TasbihSession.find({ userId }).sort({ date: 1 }).lean();
  const todayTotal = sessions.filter((s) => s.date === today).reduce((n, s) => n + s.count, 0);
  const byDate = new Map();
  for (const s of sessions) byDate.set(s.date, (byDate.get(s.date) || 0) + s.count);

  let streak = 0;
  let cursor = today;
  while ((byDate.get(cursor) || 0) > 0) {
    streak += 1;
    const d = new Date(`${cursor}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - 1);
    cursor = d.toISOString().slice(0, 10);
  }

  return { todayTotal, streak, sessionCount: sessions.length };
}
