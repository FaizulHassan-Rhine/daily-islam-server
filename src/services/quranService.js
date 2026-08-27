import { env } from "../config/env.js";
import { cache, TTL } from "../config/cache.js";
import { createHttpClient } from "../utils/httpClient.js";
import { DEFAULT_RECITER_ID, QURAN_TRANSLATION } from "../constants/islam.js";
import { AppError } from "../utils/asyncHandler.js";

const quran = createHttpClient(env.quranBase, { timeout: 12000 });

async function resolveBanglaTranslationId() {
  return cache.wrap("quran:bn-translation-id", TTL.week, async () => {
    const { data } = await quran.get("/resources/translations");
    const list = data?.translations || [];
    const bangla =
      list.find((t) => t.id === QURAN_TRANSLATION.bn) ||
      list.find((t) => String(t.language_name).toLowerCase() === "bengali") ||
      list.find((t) => String(t.iso_code).toLowerCase() === "bn");
    return bangla?.id || QURAN_TRANSLATION.bn;
  });
}

export async function listSurahs(language = "en") {
  const lang = language === "bn" ? "bn" : "en";
  return cache.wrap(`quran:chapters:${lang}`, TTL.week, async () => {
    const { data } = await quran.get("/chapters", { params: { language: lang } });
    return (data?.chapters || []).map((c) => ({
      id: c.id,
      revelationPlace: c.revelation_place,
      revelationOrder: c.revelation_order,
      bismillahPre: c.bismillah_pre,
      nameArabic: c.name_arabic,
      nameSimple: c.name_simple,
      nameComplex: c.name_complex,
      translatedName: c.translated_name?.name,
      versesCount: c.verses_count,
      pages: c.pages,
    }));
  });
}

export async function listJuz() {
  return cache.wrap("quran:juzs", TTL.week, async () => {
    const { data } = await quran.get("/juzs");
    return (data?.juzs || []).map((j) => ({
      id: j.id,
      juzNumber: j.juz_number,
      verseMapping: j.verse_mapping,
      firstVerse: j.first_verse_id,
      lastVerse: j.last_verse_id,
      versesCount: j.verses_count,
    }));
  });
}

export async function getSurah(id, { language = "en", includeTransliteration = false } = {}) {
  const bnId = await resolveBanglaTranslationId();
  const translationIds = [QURAN_TRANSLATION.en, bnId].filter(Boolean).join(",");
  const cacheKey = `quran:surah:${id}:${translationIds}:${includeTransliteration ? "tr" : "plain"}`;

  return cache.wrap(cacheKey, TTL.day, async () => {
    const [metaList, versesRes] = await Promise.all([
      listSurahs(language),
      quran.get(`/verses/by_chapter/${id}`, {
        params: {
          language: language === "bn" ? "bn" : "en",
          translations: translationIds,
          fields: "text_uthmani,verse_key,verse_number,juz_number,page_number,hizb_number",
          word_fields: includeTransliteration ? "text_uthmani,transliteration" : undefined,
          words: includeTransliteration,
          per_page: 300,
        },
      }),
    ]);

    const chapter = metaList.find((s) => s.id === Number(id));
    const verses = (versesRes.data?.verses || []).map((v) => {
      const translations = {};
      for (const t of v.translations || []) {
        if (t.resource_id === QURAN_TRANSLATION.en) translations.en = decodeHtml(t.text);
        if (t.resource_id === bnId) translations.bn = decodeHtml(t.text);
      }
      return {
        id: v.id,
        verseNumber: v.verse_number,
        verseKey: v.verse_key,
        juzNumber: v.juz_number,
        pageNumber: v.page_number,
        textUthmani: v.text_uthmani,
        translations,
        transliteration: includeTransliteration
          ? (v.words || []).map((w) => w.transliteration?.text).filter(Boolean).join(" ")
          : null,
      };
    });

    return { chapter, verses, translationMeta: { en: QURAN_TRANSLATION.en, bn: bnId } };
  });
}

export async function getJuzVerses(juzNumber, options) {
  const bnId = await resolveBanglaTranslationId();
  const translationIds = [QURAN_TRANSLATION.en, bnId].join(",");
  return cache.wrap(`quran:juz:${juzNumber}:${translationIds}`, TTL.day, async () => {
    const { data } = await quran.get(`/verses/by_juz/${juzNumber}`, {
      params: {
        translations: translationIds,
        fields: "text_uthmani,verse_key,verse_number,chapter_id,juz_number,page_number",
        per_page: 700,
      },
    });
    return (data?.verses || []).map((v) => ({
      id: v.id,
      chapterId: v.chapter_id,
      verseNumber: v.verse_number,
      verseKey: v.verse_key,
      juzNumber: v.juz_number,
      textUthmani: v.text_uthmani,
      translations: mapTranslations(v.translations || [], bnId),
    }));
  });
}

export async function searchQuran(query, language = "en") {
  const q = String(query || "").trim();
  if (q.length < 2) return { results: [], total: 0 };
  const { data } = await quran.get("/search", {
    params: { q, size: 20, page: 1, language: language === "bn" ? "bn" : "en" },
  });
  const results = (data?.search?.results || []).map((r) => ({
    verseKey: r.verse_key,
    verseId: r.verse_id,
    text: decodeHtml(r.text),
    translations: (r.translations || []).map((t) => ({
      resourceId: t.resource_id,
      text: decodeHtml(t.text),
      name: t.resource_name,
    })),
  }));
  return { results, total: data?.search?.total_results || results.length };
}

export async function listReciters() {
  return cache.wrap("quran:reciters", TTL.week, async () => {
    const { data } = await quran.get("/resources/recitations");
    return (data?.recitations || []).map((r) => ({
      id: r.id,
      reciterName: r.reciter_name,
      style: r.style,
      translatedName: r.translated_name?.name,
    }));
  });
}

export async function getChapterAudio(reciterId = DEFAULT_RECITER_ID, chapterId) {
  const { data } = await quran.get(`/chapter_recitations/${reciterId}/${chapterId}`);
  const audio = data?.audio_file || {};
  return {
    reciterId: Number(reciterId),
    chapterId: Number(chapterId),
    url: audio.audio_url,
    format: audio.format,
    duration: audio.duration,
    fileSize: audio.file_size,
  };
}

export async function getVerseAudio(reciterId = DEFAULT_RECITER_ID, chapterId) {
  const { data } = await quran.get(`/recitations/${reciterId}/by_chapter/${chapterId}`);
  return (data?.audio_files || []).map((a) => ({
    verseKey: a.verse_key,
    url: a.url,
    duration: a.duration,
    segments: a.segments,
  }));
}

export async function listTafsirs(language = "en") {
  return cache.wrap(`quran:tafsirs:${language}`, TTL.week, async () => {
    const { data } = await quran.get("/resources/tafsirs", { params: { language } });
    return (data?.tafsirs || []).map((t) => ({
      id: t.id,
      name: t.name,
      slug: t.slug,
      languageName: t.language_name,
      authorName: t.author_name,
    }));
  });
}

export async function getAyahTafsir(tafsirId, verseKey) {
  if (!tafsirId || !verseKey) {
    throw new AppError("Tafsir id and verse key are required.", 400, "TAFSIR_PARAMS");
  }
  const key = `quran:tafsir:${tafsirId}:${verseKey}:v2`;
  return cache.wrap(key, TTL.day, async () => {
    const encoded = encodeURIComponent(String(tafsirId));
    const paths = [
      `/tafsirs/${encoded}/by_ayah/${verseKey}`,
      `/tafsir/${encoded}/by_ayah/${verseKey}`,
      `/quran/tafsirs/${encoded}/by_ayah/${verseKey}`,
    ];
    for (const path of paths) {
      try {
        const { data } = await quran.get(path);
        const tafsir = data?.tafsir || {};
        if (tafsir.text) {
          return {
            id: tafsir.id || tafsir.resource_id || tafsirId,
            verseKey,
            resourceName: tafsir.resource_name || tafsir.slug,
            text: decodeHtml(tafsir.text),
          };
        }
      } catch {
        /* try the next documented path */
      }
    }
    throw new AppError("Tafsir is temporarily unavailable.", 502, "TAFSIR_UPSTREAM");
  });
}

export async function getAyahOfDay(date = new Date()) {
  const chapters = await listSurahs();
  const total = chapters.reduce((sum, chapter) => sum + chapter.versesCount, 0);
  const day = Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86400000);
  let index = (Math.abs(day) % total) + 1;
  let chapter = chapters[0];
  for (const item of chapters) {
    if (index <= item.versesCount) {
      chapter = item;
      break;
    }
    index -= item.versesCount;
  }
  const verseKey = `${chapter.id}:${index}`;
  const bnId = await resolveBanglaTranslationId();
  return cache.wrap(`quran:daily:${verseKey}`, TTL.day, async () => {
    const { data } = await quran.get(`/verses/by_key/${verseKey}`, {
      params: {
        translations: `${QURAN_TRANSLATION.en},${bnId}`,
        fields: "text_uthmani,verse_key,verse_number,chapter_id",
      },
    });
    const verse = data?.verse;
    if (!verse) return null;
    return {
      verseKey: verse.verse_key,
      chapterId: verse.chapter_id,
      verseNumber: verse.verse_number,
      chapterName: chapter.nameSimple,
      textUthmani: verse.text_uthmani,
      translations: mapTranslations(verse.translations || [], bnId),
    };
  });
}

function mapTranslations(list, bnId) {
  const translations = {};
  for (const t of list) {
    if (t.resource_id === QURAN_TRANSLATION.en) translations.en = decodeHtml(t.text);
    if (t.resource_id === bnId || t.resource_id === QURAN_TRANSLATION.bn) {
      translations.bn = decodeHtml(t.text);
    }
  }
  return translations;
}

function decodeHtml(value = "") {
  return String(value)
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}
