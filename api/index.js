import { connectDb } from "../src/config/db.js";
import { env } from "../src/config/env.js";
import app from "../src/app.js";

let dbPromise;

async function ensureDb() {
  if (!dbPromise) {
    dbPromise = connectDb().catch((error) => {
      dbPromise = undefined;
      throw error;
    });
  }
  await dbPromise;
}

export default async function handler(req, res) {
  try {
    await ensureDb();
  } catch (error) {
    if (env.isProd) {
      res.status(503).json({
        success: false,
        error: { message: "Database unavailable.", code: "DB_UNAVAILABLE" },
      });
      return;
    }
  }
  return app(req, res);
}
