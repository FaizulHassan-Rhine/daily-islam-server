import cron from "node-cron";
import { env } from "../config/env.js";
import { dispatchDueNotifications } from "../services/notificationService.js";

export function startJobs() {
  cron.schedule("* * * * *", async () => {
    try {
      const result = await dispatchDueNotifications();
      if (result.sent) console.info(`[cron] sent ${result.sent} reminders`);
    } catch (error) {
      console.warn("[cron]", error.message);
    }
  });

  if (!env.isProd) {
    console.info("[cron] reminder dispatcher scheduled every minute");
  }
}
