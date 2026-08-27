import { NotificationSettings } from "../models/NotificationSettings.js";
import { User } from "../models/User.js";
import { getFirebaseAdmin, isFirebaseReady } from "../config/firebase.js";
import { getDailyPrayerTimes } from "./prayerService.js";
import { PRAYER_KEYS } from "../constants/islam.js";

export async function getSettings(userId) {
  return NotificationSettings.findOneAndUpdate(
    { userId },
    { $setOnInsert: { userId } },
    { new: true, upsert: true }
  );
}

const PRAYER_REMINDER_KEYS = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
const FLAG_PATHS = [
  "morningAdhkar.enabled",
  "morningAdhkar.time",
  "eveningAdhkar.enabled",
  "eveningAdhkar.time",
  "fridayKahf.enabled",
  "dailyQuran.enabled",
  "dailyAyah.enabled",
  "ramadanSehri.enabled",
  "ramadanSehri.offsetMinutes",
  "ramadanIftar.enabled",
  "ramadanIftar.offsetMinutes",
];

export async function updateSettings(userId, payload = {}) {
  const $set = {};
  if (payload.prayers && typeof payload.prayers === "object") {
    for (const key of PRAYER_REMINDER_KEYS) {
      const reminder = payload.prayers[key];
      if (!reminder) continue;
      if (typeof reminder.enabled === "boolean") $set[`prayers.${key}.enabled`] = reminder.enabled;
      if (reminder.offsetMinutes != null) $set[`prayers.${key}.offsetMinutes`] = reminder.offsetMinutes;
    }
  }
  for (const [key, value] of Object.entries(payload)) {
    if (/^prayers\.(fajr|dhuhr|asr|maghrib|isha)\.(enabled|offsetMinutes)$/.test(key)) {
      $set[key] = value;
    }
    if (FLAG_PATHS.includes(key)) $set[key] = value;
  }
  if (!Object.keys($set).length) return getSettings(userId);
  return NotificationSettings.findOneAndUpdate({ userId }, { $set }, { new: true, upsert: true });
}

export async function registerToken(user, token, platform = "web") {
  const tokens = user.fcmTokens.filter((t) => t.token !== token);
  tokens.push({ token, platform, updatedAt: new Date() });
  user.fcmTokens = tokens.slice(-8);
  await user.save();
}

function currentHm(timezone) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone || "UTC",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    weekday: "short",
  }).formatToParts(new Date());
}

function hmFromParts(parts) {
  const hour = parts.find((p) => p.type === "hour")?.value;
  const minute = parts.find((p) => p.type === "minute")?.value;
  return `${hour}:${minute}`;
}

export async function dispatchDueNotifications() {
  if (!isFirebaseReady()) return { sent: 0, skipped: "firebase" };

  const users = await User.find({
    deletedAt: null,
    "fcmTokens.0": { $exists: true },
    "location.latitude": { $ne: null },
  })
    .select("location prayerSettings fcmTokens language")
    .lean();

  let sent = 0;
  for (const user of users) {
    try {
      const settings = await NotificationSettings.findOne({ userId: user._id }).lean();
      if (!settings) continue;
      const times = await getDailyPrayerTimes({
        latitude: user.location.latitude,
        longitude: user.location.longitude,
        calculationMethod: user.prayerSettings?.calculationMethod,
        madhab: user.prayerSettings?.madhab,
        adjustments: user.prayerSettings?.adjustments || {},
      });
      const parts = currentHm(times.timezone);
      const nowHm = hmFromParts(parts);
      const weekday = parts.find((p) => p.type === "weekday")?.value;

      const messages = [];
      for (const key of PRAYER_KEYS) {
        const reminder = settings.prayers?.[key];
        if (!reminder?.enabled) continue;
        if (matchesOffset(times.timings[key], nowHm, reminder.offsetMinutes)) {
          messages.push({
            title: prayerTitle(key, user.language),
            body:
              reminder.offsetMinutes === 0
                ? `It is time for ${capitalize(key)}.`
                : `${capitalize(key)} begins in ${reminder.offsetMinutes} minutes.`,
          });
        }
      }

      if (settings.morningAdhkar?.enabled && settings.morningAdhkar.time === nowHm) {
        messages.push({ title: "Morning Adhkar", body: "A gentle reminder for your morning remembrance." });
      }
      if (settings.eveningAdhkar?.enabled && settings.eveningAdhkar.time === nowHm) {
        messages.push({ title: "Evening Adhkar", body: "A gentle reminder for your evening remembrance." });
      }
      if (settings.fridayKahf?.enabled && weekday === "Fri" && nowHm === "08:00") {
        messages.push({ title: "Jumu'ah", body: "Reminder to recite Surah Al-Kahf." });
      }
      if (times.ramadan && settings.ramadanSehri?.enabled) {
        if (matchesOffset(times.ramadan.sehriEnd, nowHm, settings.ramadanSehri.offsetMinutes)) {
          messages.push({ title: "Sehri", body: "Sehri will end soon." });
        }
      }
      if (times.ramadan && settings.ramadanIftar?.enabled) {
        if (matchesOffset(times.ramadan.iftar, nowHm, settings.ramadanIftar.offsetMinutes)) {
          messages.push({ title: "Iftar", body: "Time for Iftar is near." });
        }
      }
      if (settings.dailyAyah?.enabled && nowHm === "09:00") {
        messages.push({ title: "Ayah of the day", body: "A short reminder to read today's ayah." });
      }
      if (settings.dailyQuran?.enabled && nowHm === "20:00") {
        messages.push({ title: "Quran goal", body: "A gentle reminder for your daily Quran reading." });
      }

      for (const message of messages) {
        await sendToUser(user, message);
        sent += 1;
      }
    } catch (error) {
      console.warn("[notifications]", String(user._id), error.message);
    }
  }

  return { sent };
}

function matchesOffset(prayerHm, nowHm, offsetMinutes = 0) {
  const prayer = toMins(prayerHm);
  const now = toMins(nowHm);
  const target = (prayer - offsetMinutes + 24 * 60) % (24 * 60);
  return now === target;
}

function toMins(hhmm) {
  const [h, m] = String(hhmm)
    .split(":")
    .map((n) => Number(n));
  return h * 60 + m;
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function prayerTitle(key, language) {
  if (language === "bn") {
    return { fajr: "ফজর", dhuhr: "যোহর", asr: "আসর", maghrib: "মাগরিব", isha: "এশা" }[key];
  }
  return capitalize(key);
}

async function sendToUser(user, { title, body }) {
  const tokens = (user.fcmTokens || []).map((t) => t.token).filter(Boolean);
  if (!tokens.length) return;
  await getFirebaseAdmin().messaging().sendEachForMulticast({
    tokens,
    notification: { title, body },
    webpush: {
      fcmOptions: { link: "/" },
      notification: { icon: "/icons/icon-192.png" },
    },
  });
}
