import { Router } from "express";
import { requireAuth, optionalAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import * as schemas from "../validators/schemas.js";
import * as authController from "../controllers/authController.js";
import * as usersController from "../controllers/usersController.js";
import * as prayersController from "../controllers/prayersController.js";
import * as prayerLogsController from "../controllers/prayerLogsController.js";
import * as fastingController from "../controllers/fastingController.js";
import * as quranController from "../controllers/quranController.js";
import * as contentController from "../controllers/contentController.js";
import * as toolsController from "../controllers/toolsController.js";
import * as ramadanController from "../controllers/ramadanController.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ success: true, data: { ok: true, service: "daily-islam-api" } });
});
router.get("/jobs/notifications", toolsController.runNotificationJob);

router.post("/auth/sync", authController.sync);
router.get("/auth/me", requireAuth, authController.me);

router.get("/users/me", requireAuth, usersController.getMe);
router.patch("/users/me", requireAuth, validate(schemas.profileBody), usersController.patchMe);
router.patch("/users/me/location", requireAuth, validate(schemas.locationBody), usersController.patchLocation);
router.patch(
  "/users/me/prayer-settings",
  requireAuth,
  validate(schemas.prayerSettingsBody),
  usersController.patchPrayerSettings
);
router.get("/users/me/export", requireAuth, usersController.exportData);
router.delete("/users/me", requireAuth, usersController.destroy);

router.get("/prayers/today", optionalAuth, prayersController.today);
router.get("/prayers/month", optionalAuth, prayersController.month);
router.get("/prayers/methods", prayersController.methods);
router.get("/prayers/cities", prayersController.searchCity);
router.get("/prayers/reverse", prayersController.reverse);

router.get("/prayer-logs", requireAuth, prayerLogsController.getDay);
router.get("/prayer-logs/range", requireAuth, prayerLogsController.range);
router.post("/prayer-logs", requireAuth, validate(schemas.prayerLogBody), prayerLogsController.upsert);

router.get("/fasting", requireAuth, fastingController.list);
router.post("/fasting", requireAuth, validate(schemas.fastingBody), fastingController.upsert);
router.delete("/fasting", requireAuth, fastingController.remove);

router.get("/ramadan/progress", requireAuth, ramadanController.getProgress);
router.patch(
  "/ramadan/progress",
  requireAuth,
  validate(schemas.ramadanProgressBody),
  ramadanController.patchProgress
);

router.get("/quran/surahs", quranController.surahs);
router.get("/quran/juz", quranController.juz);
router.get("/quran/surahs/:id", quranController.surah);
router.get("/quran/juz/:id", quranController.juzVerses);
router.get("/quran/search", quranController.search);
router.get("/quran/reciters", quranController.reciters);
router.get("/quran/surahs/:id/audio", quranController.chapterAudio);
router.get("/quran/surahs/:id/verse-audio", quranController.verseAudio);
router.get("/quran/tafsirs", quranController.tafsirs);
router.get("/quran/tafsir", quranController.tafsirQuery);
router.get("/quran/tafsirs/:tafsirId/:verseKey", quranController.tafsir);
router.get("/quran/progress", requireAuth, quranController.progress);
router.post("/quran/progress", requireAuth, validate(schemas.quranProgressBody), quranController.saveProgress);

router.get("/hadith/collections", contentController.hadithCollections);
router.get("/hadith/search", contentController.hadithSearch);
router.get("/hadith/:id", contentController.hadithList);
router.get("/hadith/:id/:number", contentController.hadithOne);

router.get("/duas/categories", contentController.duaCategories);
router.get("/duas", contentController.duaList);
router.get("/duas/:id", contentController.duaOne);

router.get("/names", contentController.names);
router.get("/names/:number", contentController.nameOne);
router.get("/daily", contentController.daily);

router.get("/bookmarks/quran", requireAuth, toolsController.quranBookmarks);
router.post("/bookmarks/quran", requireAuth, validate(schemas.quranBookmarkBody), toolsController.addQuranBookmark);
router.delete("/bookmarks/quran", requireAuth, toolsController.removeQuranBookmark);
router.get("/bookmarks/hadith", requireAuth, toolsController.hadithBookmarks);
router.post("/bookmarks/hadith", requireAuth, toolsController.addHadithBookmark);
router.delete("/bookmarks/hadith", requireAuth, toolsController.removeHadithBookmark);
router.get("/bookmarks/duas", requireAuth, toolsController.duaBookmarks);
router.post("/bookmarks/duas", requireAuth, toolsController.addDuaBookmark);
router.delete("/bookmarks/duas", requireAuth, toolsController.removeDuaBookmark);
router.post("/bookmarks/names", requireAuth, toolsController.nameFavorite);

router.get("/tasbih", requireAuth, toolsController.tasbihList);
router.get("/tasbih/stats", requireAuth, toolsController.tasbihStats);
router.post("/tasbih", requireAuth, validate(schemas.tasbihBody), toolsController.tasbihSave);

router.get("/stats", requireAuth, prayerLogsController.stats);

router.get("/notifications", requireAuth, toolsController.notificationSettings);
router.patch("/notifications", requireAuth, toolsController.saveNotificationSettings);
router.post("/notifications/token", requireAuth, toolsController.registerFcm);

router.get("/qibla", optionalAuth, toolsController.qibla);
router.post("/zakat", toolsController.zakat);
router.get("/calendar/events", toolsController.calendarEvents);

router.get("/preferences", requireAuth, usersController.getMe);
router.patch("/preferences", requireAuth, validate(schemas.profileBody), usersController.patchMe);

export default router;
