import * as prayerLogService from "../services/prayerLogService.js";
import * as statsService from "../services/statsService.js";
import { asyncHandler, sendOk } from "../utils/asyncHandler.js";

function todayIso(timezone) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone || "UTC",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export const getDay = asyncHandler(async (req, res) => {
  const date = req.query.date || todayIso(req.user.location?.timezone);
  const log = await prayerLogService.getLog(req.user._id, date);
  sendOk(res, log);
});

export const upsert = asyncHandler(async (req, res) => {
  const { date, prayer, status, timezone } = req.body;
  const log = await prayerLogService.upsertPrayer(
    req.user._id,
    date,
    prayer,
    status,
    timezone || req.user.location?.timezone
  );
  sendOk(res, log);
});

export const range = asyncHandler(async (req, res) => {
  const to = req.query.to || todayIso(req.user.location?.timezone);
  const from = req.query.from || prayerLogService.dateDaysAgo(to, 30);
  const logs = await prayerLogService.listRange(req.user._id, from, to);
  sendOk(res, { logs, summary: prayerLogService.summarize(logs) });
});

export const stats = asyncHandler(async (req, res) => {
  const today = req.query.date || todayIso(req.user.location?.timezone);
  const data = await statsService.getDashboardStats(req.user._id, today);
  sendOk(res, data);
});
