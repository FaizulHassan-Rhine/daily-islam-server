export const PRAYER_KEYS = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

export const EXTENDED_TIMING_KEYS = [
  "imsak",
  "fajr",
  "sunrise",
  "dhuhr",
  "asr",
  "sunset",
  "maghrib",
  "isha",
  "midnight",
  "firstthird",
  "lastthird",
];

export const PRAYER_STATUSES = ["none", "performed", "jamaah", "late", "missed"];

export const FASTING_TYPES = [
  "ramadan",
  "monday",
  "thursday",
  "ayyam_al_beed",
  "shawwal",
  "arafah",
  "ashura",
  "qada",
  "nafl",
  "other",
];

export const CALCULATION_METHODS = [
  { id: 1, name: "University of Islamic Sciences, Karachi" },
  { id: 2, name: "Islamic Society of North America (ISNA)" },
  { id: 3, name: "Muslim World League" },
  { id: 4, name: "Umm Al-Qura University, Makkah" },
  { id: 5, name: "Egyptian General Authority of Survey" },
  { id: 7, name: "Institute of Geophysics, University of Tehran" },
  { id: 8, name: "Gulf Region" },
  { id: 9, name: "Kuwait" },
  { id: 10, name: "Qatar" },
  { id: 11, name: "Majlis Ugama Islam Singapura, Singapore" },
  { id: 12, name: "Union Organization islamic de France" },
  { id: 13, name: "Diyanet İşleri Başkanlığı, Turkey" },
  { id: 14, name: "Spiritual Administration of Muslims of Russia" },
  { id: 15, name: "Moonsighting Committee Worldwide" },
  { id: 16, name: "Dubai (unofficial)" },
];

export const KAABA = { latitude: 21.422487, longitude: 39.826206 };

export const QURAN_TRANSLATION = {
  en: 20, // Saheeh International
  bn: 161, // Taisirul Quran (Bangla) — verified via Quran.com resources
};

export const DEFAULT_RECITER_ID = 7; // Mishari Rashid al-Afasy
