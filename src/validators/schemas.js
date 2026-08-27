import { z } from "zod";

export const locationBody = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  source: z.enum(["geo", "manual"]).optional(),
  city: z.string().max(80).optional(),
  country: z.string().max(80).optional(),
  countryCode: z.string().max(8).optional(),
  timezone: z.string().max(80).optional(),
});

export const prayerSettingsBody = z.object({
  calculationMethod: z.number().int().min(0).max(20).optional(),
  madhab: z.enum(["hanafi", "shafi"]).optional(),
  highLatitudeRule: z.number().int().min(0).max(3).optional(),
  adjustments: z
    .object({
      fajr: z.number().int().min(-30).max(30).optional(),
      sunrise: z.number().int().min(-30).max(30).optional(),
      dhuhr: z.number().int().min(-30).max(30).optional(),
      asr: z.number().int().min(-30).max(30).optional(),
      maghrib: z.number().int().min(-30).max(30).optional(),
      isha: z.number().int().min(-30).max(30).optional(),
      imsak: z.number().int().min(-30).max(30).optional(),
    })
    .optional(),
});

export const profileBody = z.object({
  language: z.enum(["en", "bn"]).optional(),
  theme: z.enum(["light", "dark", "system"]).optional(),
  displayName: z.string().max(80).optional(),
  firstName: z.string().max(40).optional(),
  quranPreferences: z
    .object({
      translationIds: z.array(z.number()).optional(),
      reciterId: z.number().optional(),
      arabicFontSize: z.number().min(18).max(56).optional(),
      translationFontSize: z.number().min(12).max(28).optional(),
      showTranslation: z.boolean().optional(),
      showTransliteration: z.boolean().optional(),
      arabicOnly: z.boolean().optional(),
    })
    .optional(),
});

export const prayerLogBody = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  prayer: z.enum(["fajr", "dhuhr", "asr", "maghrib", "isha"]),
  status: z.enum(["none", "performed", "jamaah", "late", "missed"]),
  timezone: z.string().max(80).optional(),
});

export const fastingBody = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  type: z.enum([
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
  ]),
  completed: z.boolean().optional(),
  note: z.string().max(280).optional(),
});

export const quranProgressBody = z.object({
  surah: z.number().int().min(1).max(114),
  ayah: z.number().int().min(1).max(286),
});

export const quranBookmarkBody = quranProgressBody.extend({
  note: z.string().max(500).optional(),
});

export const tasbihBody = z.object({
  dhikr: z.string().min(1).max(120),
  count: z.number().int().min(1).max(100000),
  target: z.number().int().min(1).max(100000).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const ramadanProgressBody = z.object({
  tarawihDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  khatmJuz: z.number().int().min(0).max(30).optional(),
  dailyTarget: z.number().int().min(1).max(1000).optional(),
  ramadanKhatmTarget: z.number().int().min(1).max(30).optional(),
});

export const zakatBody = z.object({
  cash: z.number().min(0).optional(),
  bank: z.number().min(0).optional(),
  goldGrams: z.number().min(0).optional(),
  goldPricePerGram: z.number().min(0).optional(),
  silverGrams: z.number().min(0).optional(),
  silverPricePerGram: z.number().min(0).optional(),
  investments: z.number().min(0).optional(),
  businessAssets: z.number().min(0).optional(),
  receivables: z.number().min(0).optional(),
  debts: z.number().min(0).optional(),
  nisab: z.enum(["gold", "silver"]).optional(),
});
