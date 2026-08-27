import { listRange, summarize, computeStreaks, mostConsistent, dateDaysAgo } from "./prayerLogService.js";
import { listFasts, fastingStats } from "./fastingService.js";
import { tasbihStats } from "./tasbihService.js";
import { getQuranProgress } from "./bookmarkService.js";

export async function getDashboardStats(userId, today) {
  const fromYear = `${today.slice(0, 4)}-01-01`;
  const logs = await listRange(userId, fromYear, today);
  const weekFrom = dateDaysAgo(today, 6);
  const monthFrom = dateDaysAgo(today, 29);
  const weekLogs = logs.filter((l) => l.date >= weekFrom);
  const monthLogs = logs.filter((l) => l.date >= monthFrom);
  const todayLogs = logs.filter((l) => l.date === today);

  const todaySummary = summarize(todayLogs);
  const weekSummary = summarize(weekLogs);
  const monthSummary = summarize(monthLogs);
  const yearSummary = summarize(logs);
  const streaks = computeStreaks(logs, today);

  const [fasts, tasbih, quran] = await Promise.all([
    listFasts(userId, { from: fromYear, to: today }),
    tasbihStats(userId, today),
    getQuranProgress(userId),
  ]);

  return {
    today: { completed: todaySummary.completed, total: 5 },
    week: { completed: weekSummary.completed, total: 35 },
    month: monthSummary,
    year: yearSummary,
    streaks,
    mostConsistent: mostConsistent(monthSummary.perPrayer),
    fasting: fastingStats(fasts),
    tasbih,
    quranProgress: quran ? { surah: quran.surah, ayah: quran.ayah } : null,
  };
}
