import { duas } from "../data/duas.js";
import { cache, TTL } from "../config/cache.js";

export const DUA_CATEGORIES = [
  "morning",
  "evening",
  "sleep",
  "wake",
  "food",
  "home",
  "mosque",
  "travel",
  "parents",
  "forgiveness",
  "protection",
  "hardship",
  "illness",
  "ramadan",
  "laylatul_qadr",
  "hajj",
  "umrah",
  "other",
];

export function listDuaCategories() {
  return DUA_CATEGORIES;
}

export function listDuas({ category, q } = {}) {
  let items = duas;
  if (category && category !== "all") {
    items = items.filter((d) => d.categories.includes(category));
  }
  if (q) {
    const needle = q.toLowerCase();
    items = items.filter(
      (d) =>
        d.title.en.toLowerCase().includes(needle) ||
        d.title.bn.includes(q) ||
        d.meaning.en.toLowerCase().includes(needle) ||
        d.arabic.includes(q)
    );
  }
  return items.map(summary);
}

export function getDua(id) {
  return duas.find((d) => d.id === id) || null;
}

export function getDuaOfDay(date = new Date()) {
  const day = Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86400000);
  const dua = duas[day % duas.length];
  return dua;
}

export function getRamadanDuas() {
  return duas.filter((d) => d.categories.includes("ramadan") || d.categories.includes("laylatul_qadr"));
}

function summary(d) {
  return {
    id: d.id,
    title: d.title,
    categories: d.categories,
    arabic: d.arabic,
    transliteration: d.transliteration,
    meaning: d.meaning,
    source: d.source,
  };
}

export async function cachedDuas() {
  return cache.wrap("duas:all", TTL.week, async () => listDuas());
}
