import { env } from "./config/env.js";
import { connectDb } from "./config/db.js";
import app from "./app.js";
import { startJobs } from "./jobs/notifications.js";

async function main() {
  try {
    await connectDb();
    console.info("[db] connected");
  } catch (error) {
    console.error("[db] connection failed:", error.message);
    if (env.isProd) process.exit(1);
    console.warn("[db] continuing without MongoDB — authenticated features will fail until it is available.");
  }

  if (!process.env.VERCEL) {
    startJobs();
  }

  app.listen(env.port, () => {
    console.info(`[api] listening on http://localhost:${env.port}/api/v1/health`);
  });
}

main();
