import { env } from "../config/env.js";
import { cache, TTL } from "../config/cache.js";
import { createHttpClient } from "../utils/httpClient.js";
import { CALCULATION_METHODS, EXTENDED_TIMING_KEYS, PRAYER_KEYS } from "../constants/islam.js";
import { AppError } from "../utils/asyncHandler.js";

const aladhan = createHttpClient(env.aladhanBase, { timeout: 10000 });

const TIMING_MAP = {
  Imsak: "imsak",
  Fajr: "fajr",
  Sunrise: "sunrise",
  Dhuhr: "dhuhr",
  Asr: "asr",
  Sunset: "sunset",
  Maghrib: "maghrib",
  Isha: "isha",
  Midnight: "midnight",
  Firstthird: "firstthird",
  Lastthird: "lastthird",
};

function schoolFromMadhab(madhab) {
  return madhab === "hanafi" ? 1 : 0;
}

function parseHm(value) {
  const match = String(value || "").match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;
  return { hours: Number(match[1]), minutes: Number(match[2]) };
}

function formatHm({ hours, minutes }) {
  const h = ((hours % 24) + 24) % 24;
  const m = ((minutes % 60) + 60) % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function addMinutes(hhmm, delta) {
  const parsed = parseHm(hhmm);
  if (!parsed || !delta) return hhmm;
  const total = parsed.hours * 60 + parsed.minutes + Number(delta);
  const normalized = ((total % (24 * 60)) + 24 * 60) % (24 * 60);
  return formatHm({ hours: Math.floor(normalized / 60), minutes: normalized % 60 });
}

function applyAdjustments(timings, adjustments = {}) {
  const next = { ...timings };
  for (const key of EXTENDED_TIMING_KEYS) {
    if (adjustments[key]) next[key] = addMinutes(next[key], adjustments[key]);
  }
  return next;
}

function toMinutes(hhmm) {
  const parsed = parseHm(hhmm);
  if (!parsed) return 0;
  return parsed.hours * 60 + parsed.minutes;
}

function currentMinutesInZone(timezone, now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone || "UTC",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const hour = Number(parts.find((p) => p.type === "hour")?.value || 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value || 0);
  return hour * 60 + minute;
}

export function resolveNextPrayer(timings, timezone, now = new Date()) {
  const nowMins = currentMinutesInZone(timezone, now);
  for (const key of PRAYER_KEYS) {
    const t = toMinutes(timings[key]);
    if (t > nowMins) {
      return { key, time: timings[key], remainingMinutes: t - nowMins, isTomorrow: false };
    }
  }
  const fajr = toMinutes(timings.fajr);
  return {
    key: "fajr",
    time: timings.fajr,
    remainingMinutes: 24 * 60 - nowMins + fajr,
    isTomorrow: true,
  };
}

const NEXT_PRAYER = {
  fajr: "dhuhr",
  dhuhr: "asr",
  asr: "maghrib",
  maghrib: "isha",
  isha: "fajr",
};

export function resolveCurrentPrayer(timings, timezone, now = new Date()) {
  const nowMins = currentMinutesInZone(timezone, now);
  const fajr = toMinutes(timings.fajr);
  const dhuhr = toMinutes(timings.dhuhr);
  const asr = toMinutes(timings.asr);
  const maghrib = toMinutes(timings.maghrib);
  const isha = toMinutes(timings.isha);

  let key = "isha";
  let startMins = isha - 24 * 60;
  let endMins = fajr;
  let wrapsMidnight = true;

  if (nowMins >= isha) {
    key = "isha";
    startMins = isha;
    endMins = fajr + 24 * 60;
    wrapsMidnight = true;
  } else if (nowMins >= maghrib) {
    key = "maghrib";
    startMins = maghrib;
    endMins = isha;
    wrapsMidnight = false;
  } else if (nowMins >= asr) {
    key = "asr";
    startMins = asr;
    endMins = maghrib;
    wrapsMidnight = false;
  } else if (nowMins >= dhuhr) {
    key = "dhuhr";
    startMins = dhuhr;
    endMins = asr;
    wrapsMidnight = false;
  } else if (nowMins >= fajr) {
    key = "fajr";
    startMins = fajr;
    endMins = dhuhr;
    wrapsMidnight = false;
  }

  const duration = Math.max(endMins - startMins, 1);
  const elapsed = nowMins - startMins;
  const remaining = endMins - nowMins;
  const endKey = NEXT_PRAYER[key];

  return {
    key,
    start: timings[key],
    end: timings[endKey],
    endKey,
    remainingMinutes: remaining,
    elapsedMinutes: elapsed,
    durationMinutes: duration,
    progress: Math.min(1, Math.max(0, elapsed / duration)),
    isOngoing: remaining > 0,
    wrapsMidnight,
  };
}

function periodFromMinutes(mins, timings) {
  const sunrise = toMinutes(timings.sunrise);
  const dhuhr = toMinutes(timings.dhuhr);
  const maghrib = toMinutes(timings.maghrib);
  if (mins < sunrise) return "night";
  if (mins < dhuhr) return "morning";
  if (mins < maghrib) return "day";
  return "evening";
}

function sunProgress(timings, timezone, now = new Date()) {
  const nowMins = currentMinutesInZone(timezone, now);
  const sunrise = toMinutes(timings.sunrise);
  const sunset = toMinutes(timings.sunset || timings.maghrib);
  const span = Math.max(sunset - sunrise, 1);
  const raw = (nowMins - sunrise) / span;
  return {
    sunrise: timings.sunrise,
    sunset: timings.sunset || timings.maghrib,
    progress: Math.min(1, Math.max(0, raw)),
    isDaytime: nowMins >= sunrise && nowMins <= sunset,
    period: periodFromMinutes(nowMins, timings),
  };
}

function normalizeHijri(hijri) {
  if (!hijri) return null;
  return {
    day: Number(hijri.day),
    month: {
      number: Number(hijri.month?.number),
      en: hijri.month?.en,
      ar: hijri.month?.ar,
    },
    year: Number(hijri.year),
    weekday: hijri.weekday,
    designation: hijri.designation?.abbreviated || "AH",
    holidays: hijri.holidays || [],
    formatted: `${Number(hijri.day)} ${hijri.month?.en} ${hijri.year} AH`,
    isRamadan: Number(hijri.month?.number) === 9,
  };
}

function normalizeGregorian(gregorian) {
  if (!gregorian) return null;
  return {
    day: Number(gregorian.day),
    month: gregorian.month,
    year: Number(gregorian.year),
    weekday: gregorian.weekday,
    formatted: gregorian.date,
  };
}

export function getCalculationMethods() {
  return CALCULATION_METHODS;
}

export async function getDailyPrayerTimes({
  latitude,
  longitude,
  date,
  calculationMethod = 1,
  madhab = "hanafi",
  adjustments = {},
}) {
  if (!Number.isFinite(Number(latitude)) || !Number.isFinite(Number(longitude))) {
    throw new AppError("A valid location is required for prayer times.", 400, "LOCATION_REQUIRED");
  }

  const isoDate = date || new Date().toISOString().slice(0, 10);
  const [year, month, day] = isoDate.split("-");
  const aladhanDate = `${day}-${month}-${year}`;
  const school = schoolFromMadhab(madhab);
  const latKey = Number(latitude).toFixed(3);
  const lngKey = Number(longitude).toFixed(3);
  const cacheKey = `prayer:${latKey}:${lngKey}:${calculationMethod}:${school}:${isoDate}`;

  const raw = await cache.wrap(cacheKey, TTL.sixHours, async () => {
    const { data } = await aladhan.get(`/timings/${aladhanDate}`, {
      params: {
        latitude,
        longitude,
        method: calculationMethod,
        school,
      },
    });
    if (data?.code !== 200 || !data?.data) {
      throw new AppError("Prayer times are temporarily unavailable.", 502, "PRAYER_UPSTREAM");
    }
    return data.data;
  });

  const timings = {};
  for (const [from, to] of Object.entries(TIMING_MAP)) {
    timings[to] = String(raw.timings?.[from] || "").replace(/\s*\(.*\)$/, "");
  }

  const adjusted = applyAdjustments(timings, adjustments);
  const timezone = raw.meta?.timezone || "UTC";
  const hijri = normalizeHijri(raw.date?.hijri);
  const nextPrayer = resolveNextPrayer(adjusted, timezone);
  const currentPrayer = resolveCurrentPrayer(adjusted, timezone);

  return {
    date: isoDate,
    timezone,
    timings: adjusted,
    unadjusted: timings,
    adjustments,
    nextPrayer,
    currentPrayer,
    sun: sunProgress(adjusted, timezone),
    hijri,
    gregorian: normalizeGregorian(raw.date?.gregorian),
    meta: {
      method: {
        id: raw.meta?.method?.id,
        name: raw.meta?.method?.name,
      },
      madhab,
      latitude: raw.meta?.latitude,
      longitude: raw.meta?.longitude,
      disclaimer:
        "Calculated times can differ from a local mosque. Use prayer adjustments if needed.",
    },
    ramadan: hijri?.isRamadan
      ? {
          day: hijri.day,
          sehriEnd: adjusted.imsak || adjusted.fajr,
          fajr: adjusted.fajr,
          iftar: adjusted.maghrib,
        }
      : null,
  };
}

export async function getMonthlyCalendar({ latitude, longitude, month, year, calculationMethod, madhab, adjustments }) {
  const school = schoolFromMadhab(madhab);
  const key = `prayer-month:${Number(latitude).toFixed(3)}:${Number(longitude).toFixed(3)}:${year}:${month}:${calculationMethod}:${school}`;
  const raw = await cache.wrap(key, TTL.day, async () => {
    const { data } = await aladhan.get("/calendar", {
      params: { latitude, longitude, method: calculationMethod, school, month, year },
    });
    return data?.data || [];
  });

  return raw.map((day) => {
    const timings = {};
    for (const [from, to] of Object.entries(TIMING_MAP)) {
      timings[to] = String(day.timings?.[from] || "").replace(/\s*\(.*\)$/, "");
    }
    return {
      gregorian: normalizeGregorian(day.date?.gregorian),
      hijri: normalizeHijri(day.date?.hijri),
      timings: applyAdjustments(timings, adjustments),
    };
  });
}
