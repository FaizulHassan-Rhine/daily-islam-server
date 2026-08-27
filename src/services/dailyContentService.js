import { getAyahOfDay } from "./quranService.js";
import { getHadithOfDay } from "./hadithService.js";
import { getDuaOfDay } from "./duaService.js";
import { getNameOfDay } from "./namesService.js";
import { cache, TTL } from "../config/cache.js";

export async function getDailyContent(date = new Date()) {
  const key = `daily:${date.toISOString().slice(0, 10)}`;
  return cache.wrap(key, TTL.day, async () => {
    const [ayah, hadith, dua, name] = await Promise.all([
      getAyahOfDay(date).catch(() => null),
      getHadithOfDay(date).catch(() => null),
      Promise.resolve(getDuaOfDay(date)),
      Promise.resolve(getNameOfDay(date)),
    ]);
    return { ayah, hadith, dua, name, date: date.toISOString().slice(0, 10) };
  });
}
