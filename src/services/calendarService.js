export const ISLAMIC_EVENTS = [
  { hijriMonth: 1, hijriDay: 1, id: "islamic_new_year", name: { en: "Islamic New Year", bn: "হিজরি নববর্ষ" } },
  { hijriMonth: 1, hijriDay: 10, id: "ashura", name: { en: "Day of Ashura", bn: "আশুরা" } },
  { hijriMonth: 3, hijriDay: 12, id: "mawlid", name: { en: "Mawlid (observed by some communities)", bn: "ঈদে মিলাদুন্নবী (কিছু সমাজে পালিত)" } },
  { hijriMonth: 7, hijriDay: 27, id: "isra", name: { en: "Isra and Mi'raj (often observed)", bn: "শাব-এ-মিরাজ (প্রচলিত তারিখ)" } },
  { hijriMonth: 8, hijriDay: 15, id: "shaban", name: { en: "Mid-Sha'ban (Nisf Sha'ban)", bn: "শবে বরাত (নিসফ শাবান)" } },
  { hijriMonth: 9, hijriDay: 1, id: "ramadan_start", name: { en: "Ramadan begins (moon-sighting dependent)", bn: "রমজান শুরু (চাঁদ দেখার উপর নির্ভরশীল)" } },
  { hijriMonth: 9, hijriDay: 27, id: "laylatul_qadr", name: { en: "Laylatul Qadr (odd nights, 27th commonly hoped)", bn: "লাইলাতুল কদর (বেজোড় রাত, ২৭ তারিখ প্রচলিত)" } },
  { hijriMonth: 10, hijriDay: 1, id: "eid_fitr", name: { en: "Eid al-Fitr (moon-sighting dependent)", bn: "ঈদুল ফিতর (চাঁদ দেখার উপর নির্ভরশীল)" } },
  { hijriMonth: 12, hijriDay: 9, id: "arafah", name: { en: "Day of Arafah", bn: "আরাফার দিন" } },
  { hijriMonth: 12, hijriDay: 10, id: "eid_adha", name: { en: "Eid al-Adha", bn: "ঈদুল আজহা" } },
];

export function eventsForHijriMonth(month) {
  return ISLAMIC_EVENTS.filter((e) => e.hijriMonth === Number(month)).map((e) => ({
    ...e,
    moonSightingNote:
      "Civil Hijri calendars are estimates. Local moon sighting can shift dates by a day.",
  }));
}

export function allEvents() {
  return ISLAMIC_EVENTS.map((e) => ({
    ...e,
    moonSightingNote:
      "Civil Hijri calendars are estimates. Local moon sighting can shift dates by a day.",
  }));
}
