import * as quranService from "../services/quranService.js";
import * as bookmarkService from "../services/bookmarkService.js";
import { asyncHandler, sendOk, AppError } from "../utils/asyncHandler.js";

export const surahs = asyncHandler(async (req, res) => {
  sendOk(res, await quranService.listSurahs(req.query.lang));
});

export const juz = asyncHandler(async (_req, res) => {
  sendOk(res, await quranService.listJuz());
});

export const surah = asyncHandler(async (req, res) => {
  sendOk(
    res,
    await quranService.getSurah(req.params.id, {
      language: req.query.lang,
      includeTransliteration: req.query.transliteration === "1",
    })
  );
});

export const juzVerses = asyncHandler(async (req, res) => {
  sendOk(res, await quranService.getJuzVerses(req.params.id));
});

export const search = asyncHandler(async (req, res) => {
  sendOk(res, await quranService.searchQuran(req.query.q, req.query.lang));
});

export const reciters = asyncHandler(async (_req, res) => {
  sendOk(res, await quranService.listReciters());
});

export const chapterAudio = asyncHandler(async (req, res) => {
  sendOk(res, await quranService.getChapterAudio(req.query.reciter, req.params.id));
});

export const verseAudio = asyncHandler(async (req, res) => {
  sendOk(res, await quranService.getVerseAudio(req.query.reciter, req.params.id));
});

export const tafsirs = asyncHandler(async (req, res) => {
  sendOk(res, await quranService.listTafsirs(req.query.lang));
});

export const tafsir = asyncHandler(async (req, res) => {
  sendOk(res, await quranService.getAyahTafsir(req.params.tafsirId, req.params.verseKey));
});

export const tafsirQuery = asyncHandler(async (req, res) => {
  sendOk(res, await quranService.getAyahTafsir(req.query.tafsirId, req.query.verseKey));
});

export const progress = asyncHandler(async (req, res) => {
  sendOk(res, await bookmarkService.getQuranProgress(req.user._id));
});

export const saveProgress = asyncHandler(async (req, res) => {
  sendOk(res, await bookmarkService.saveQuranProgress(req.user._id, req.body));
});

export const notFoundChapter = asyncHandler(async () => {
  throw new AppError("Surah not found.", 404, "SURAH_NOT_FOUND");
});
