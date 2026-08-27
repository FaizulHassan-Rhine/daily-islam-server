import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

function requiredInProduction(name, fallback = "") {
  const value = process.env[name] ?? fallback;
  if (process.env.NODE_ENV === "production" && !value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  isProd: process.env.NODE_ENV === "production",
  port: Number(process.env.PORT) || 5000,
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
  mongodbUri: requiredInProduction("MONGODB_URI", "mongodb://127.0.0.1:27017/daily-islam"),
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID || "",
  firebaseClientEmail: process.env.FIREBASE_CLIENT_EMAIL || "",
  firebasePrivateKey: (process.env.FIREBASE_PRIVATE_KEY || "").replace(/\\n/g, "\n"),
  aladhanBase: process.env.ALADHAN_API_BASE || "https://api.aladhan.com/v1",
  quranBase: process.env.QURAN_API_BASE || "https://api.quran.com/api/v4",
  sunnahBase: process.env.SUNNAH_API_BASE || "https://api.sunnah.com/v1",
  sunnahApiKey: process.env.SUNNAH_API_KEY || "",
  geocoderUserAgent: process.env.GEOCODER_USER_AGENT || "DailyIslam/1.0",
};
