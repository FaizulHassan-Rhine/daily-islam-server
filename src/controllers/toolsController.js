import * as bookmarkService from "../services/bookmarkService.js";
import * as tasbihService from "../services/tasbihService.js";
import * as notificationService from "../services/notificationService.js";
import * as qiblaService from "../services/qiblaService.js";
import * as zakatService from "../services/zakatService.js";
import * as calendarService from "../services/calendarService.js";
import { AppError, asyncHandler, sendOk } from "../utils/asyncHandler.js";

export const quranBookmarks = asyncHandler(async (req, res) => {
  sendOk(res, await bookmarkService.listQuranBookmarks(req.user._id));
});
export const addQuranBookmark = asyncHandler(async (req, res) => {
  sendOk(res, await bookmarkService.addQuranBookmark(req.user._id, req.body));
});
export const removeQuranBookmark = asyncHandler(async (req, res) => {
  await bookmarkService.removeQuranBookmark(req.user._id, Number(req.query.surah), Number(req.query.ayah));
  sendOk(res, { deleted: true });
});

export const hadithBookmarks = asyncHandler(async (req, res) => {
  sendOk(res, await bookmarkService.listHadithBookmarks(req.user._id));
});
export const addHadithBookmark = asyncHandler(async (req, res) => {
  sendOk(res, await bookmarkService.addHadithBookmark(req.user._id, req.body));
});
export const removeHadithBookmark = asyncHandler(async (req, res) => {
  await bookmarkService.removeHadithBookmark(req.user._id, req.query.collectionId, req.query.hadithNumber);
  sendOk(res, { deleted: true });
});

export const duaBookmarks = asyncHandler(async (req, res) => {
  sendOk(res, await bookmarkService.listDuaBookmarks(req.user._id));
});
export const addDuaBookmark = asyncHandler(async (req, res) => {
  sendOk(res, await bookmarkService.addDuaBookmark(req.user._id, req.body.duaId));
});
export const removeDuaBookmark = asyncHandler(async (req, res) => {
  await bookmarkService.removeDuaBookmark(req.user._id, req.query.duaId);
  sendOk(res, { deleted: true });
});

export const nameFavorite = asyncHandler(async (req, res) => {
  sendOk(res, { favorites: await bookmarkService.toggleNameFavorite(req.user._id, Number(req.body.number)) });
});

export const tasbihSave = asyncHandler(async (req, res) => {
  sendOk(res, await tasbihService.saveSession(req.user._id, req.body));
});
export const tasbihList = asyncHandler(async (req, res) => {
  sendOk(res, await tasbihService.listSessions(req.user._id));
});
export const tasbihStats = asyncHandler(async (req, res) => {
  const today = req.query.date || new Date().toISOString().slice(0, 10);
  sendOk(res, await tasbihService.tasbihStats(req.user._id, today));
});

export const notificationSettings = asyncHandler(async (req, res) => {
  sendOk(res, await notificationService.getSettings(req.user._id));
});
export const saveNotificationSettings = asyncHandler(async (req, res) => {
  sendOk(res, await notificationService.updateSettings(req.user._id, req.body));
});
export const registerFcm = asyncHandler(async (req, res) => {
  await notificationService.registerToken(req.user, req.body.token, req.body.platform);
  sendOk(res, { saved: true });
});

export const qibla = asyncHandler(async (req, res) => {
  const latitude = Number(req.query.latitude ?? req.user?.location?.latitude);
  const longitude = Number(req.query.longitude ?? req.user?.location?.longitude);
  sendOk(res, qiblaService.qiblaFrom(latitude, longitude));
});

export const zakat = asyncHandler(async (req, res) => {
  sendOk(res, zakatService.calculateZakat(req.body));
});

export const calendarEvents = asyncHandler(async (req, res) => {
  if (req.query.month) sendOk(res, calendarService.eventsForHijriMonth(req.query.month));
  else sendOk(res, calendarService.allEvents());
});

export const runNotificationJob = asyncHandler(async (req, res) => {
  const secret = process.env.CRON_SECRET;
  const provided = req.headers.authorization?.replace("Bearer ", "") || req.query.secret;
  if (secret && provided !== secret) {
    throw new AppError("Unauthorized.", 401, "CRON_UNAUTHORIZED");
  }
  sendOk(res, await notificationService.dispatchDueNotifications());
});
