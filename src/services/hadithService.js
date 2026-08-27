import { env } from "../config/env.js";
import { cache, TTL } from "../config/cache.js";
import { createHttpClient } from "../utils/httpClient.js";
import { AppError } from "../utils/asyncHandler.js";

const jsdelivr = createHttpClient(
  "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1",
  { timeout: 12000 }
);

const sunnah = env.sunnahApiKey
  ? createHttpClient(env.sunnahBase, {
      timeout: 12000,
      headers: { "X-API-Key": env.sunnahApiKey },
    })
  : null;

export const HADITH_COLLECTIONS = [
  { id: "bukhari", name: "Sahih al-Bukhari", edition: "eng-bukhari", arabicEdition: "ara-bukhari", banglaEdition: "ben-bukhari" },
  { id: "muslim", name: "Sahih Muslim", edition: "eng-muslim", arabicEdition: "ara-muslim", banglaEdition: "ben-muslim" },
  { id: "abudawud", name: "Sunan Abu Dawud", edition: "eng-abudawud", arabicEdition: "ara-abudawud", banglaEdition: "ben-abudawud" },
  { id: "tirmidhi", name: "Jami at-Tirmidhi", edition: "eng-tirmidhi", arabicEdition: "ara-tirmidhi", banglaEdition: "ben-tirmidhi" },
  { id: "nasai", name: "Sunan an-Nasa'i", edition: "eng-nasai", arabicEdition: "ara-nasai", banglaEdition: "ben-nasai" },
  { id: "ibnmajah", name: "Sunan Ibn Majah", edition: "eng-ibnmajah", arabicEdition: "ara-ibnmajah", banglaEdition: "ben-ibnmajah" },
  { id: "nawawi40", name: "40 Hadith Nawawi", edition: "eng-nawawi", arabicEdition: "ara-nawawi", banglaEdition: "ben-nawawi" },
  { id: "malik", name: "Muwatta Malik", edition: "eng-malik", arabicEdition: "ara-malik", banglaEdition: "ben-malik" },
];

function collectionOrThrow(id) {
  const found = HADITH_COLLECTIONS.find((c) => c.id === id);
  if (!found) throw new AppError("Unknown Hadith collection.", 404, "HADITH_COLLECTION");
  return found;
}

async function mapPool(items, concurrency, fn) {
  const out = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const index = next;
      next += 1;
      out[index] = await fn(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => worker()));
  return out;
}

export function listCollections() {
  return HADITH_COLLECTIONS.map(({ id, name }) => ({ id, name }));
}

export async function getCollectionInfo(id) {
  const col = collectionOrThrow(id);
  return { id: col.id, name: col.name };
}

export async function listHadiths(id, { page = 1, limit = 20 } = {}) {
  const col = collectionOrThrow(id);
  const start = (page - 1) * limit + 1;
  const numbers = Array.from({ length: limit }, (_, i) => start + i);
  const items = (await mapPool(numbers, 4, (n) => getHadith(id, n).catch(() => null))).filter(Boolean);
  return {
    collection: { id: col.id, name: col.name },
    page,
    limit,
    total: items.length < limit && page === 1 ? items.length : undefined,
    items,
  };
}

export async function getHadith(id, number) {
  const col = collectionOrThrow(id);
  const key = `hadith:one:${id}:${number}`;
  return cache.wrap(key, TTL.week, async () => {
    const [eng, ara, ben] = await Promise.all([
      jsdelivr.get(`/editions/${col.edition}/${number}.min.json`),
      jsdelivr.get(`/editions/${col.arabicEdition}/${number}.min.json`).catch(() => ({ data: { hadiths: [] } })),
      col.banglaEdition
        ? jsdelivr.get(`/editions/${col.banglaEdition}/${number}.min.json`).catch(() => ({ data: { hadiths: [] } }))
        : Promise.resolve({ data: { hadiths: [] } }),
    ]);
    const english = pickHadith(eng.data);
    const arabic = pickHadith(ara.data);
    const bangla = pickHadith(ben.data);
    if (!english?.text) {
      throw new AppError("Hadith not found.", 404, "HADITH_NOT_FOUND");
    }
    return normalizeHadith(col, english, arabic, bangla);
  });
}

export async function searchHadiths(query, collectionId) {
  const q = String(query || "").trim().toLowerCase();
  if (q.length < 3) return { items: [], total: 0 };
  const id = collectionId || "nawawi40";
  const listed = await listHadiths(id, { page: 1, limit: id === "nawawi40" ? 42 : 25 });
  const items = listed.items.filter(
    (h) =>
      h.text?.en?.toLowerCase().includes(q) ||
      h.text?.ar?.includes(query) ||
      h.text?.bn?.toLowerCase().includes(q) ||
      String(h.hadithNumber).includes(q)
  );
  return { items, total: items.length };
}

export async function getHadithOfDay(date = new Date()) {
  const day = Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86400000);
  const number = (day % 42) + 1;
  try {
    return await getHadith("nawawi40", number);
  } catch {
    return getHadith("nawawi40", 1);
  }
}

function pickHadith(payload = {}) {
  if (Array.isArray(payload.hadiths) && payload.hadiths[0]) return payload.hadiths[0];
  if (payload.text) return payload;
  return null;
}

function normalizeHadith(col, english = {}, arabic = {}, bangla = {}) {
  const grades = Array.isArray(english.grades)
    ? english.grades.map((g) => ({ name: g.name, grade: g.grade })).filter((g) => g.grade)
    : [];
  return {
    collectionId: col.id,
    collectionName: col.name,
    hadithNumber: english.hadithnumber ?? english.hadithNumber,
    arabicNumber: english.arabicnumber ?? english.arabicNumber,
    text: {
      en: english.text || "",
      ar: arabic?.text || "",
      bn: bangla?.text || null,
    },
    grades,
    reference: english.reference
      ? {
          book: english.reference.book,
          hadith: english.reference.hadith,
        }
      : null,
    sourceNote:
      "Text is from the open hadith-api dataset compiled from Sunnah.com collections. Grades and references are shown only when the source provides them.",
  };
}

export async function getSunnahCollectionFallback(name) {
  if (!sunnah) return null;
  const { data } = await sunnah.get(`/collections/${name}/hadiths`);
  return data;
}
