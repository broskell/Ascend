import { NotificationRepo } from "@/db/repositories/life-repo";
import { RecommendationEngine } from "@/engine/recommendation/recommendation-engine";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

export async function requestNotificationPermissions(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

export async function scheduleSmartNotifications(): Promise<void> {
  const recs = await RecommendationEngine.generateAll();
  const criticalRecs = recs.filter(r => r.priority === "critical" || r.priority === "warning");
  const now = new Date().toISOString();

  for (const rec of criticalRecs.slice(0, 3)) {
    // Check if already notified today
    const recent = await NotificationRepo.getRecent(5);
    const alreadySent = recent.some(n =>
      n.type === "gap_alert" && n.title.includes(rec.title) &&
      new Date(n.createdAt).toDateString() === new Date().toDateString()
    );

    if (!alreadySent) {
      await NotificationRepo.create({
        type: "gap_alert",
        title: rec.title,
        body: rec.description,
        createdAt: now,
      });

      try {
        // Schedule for immediate delivery
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `Ascend: ${rec.title}`,
            body: rec.description,
          },
          trigger: { type: "timeInterval", seconds: 5, repeats: false } as Notifications.NotificationTriggerInput,
        });
      } catch {}
    }
  }
}

export async function scheduleFixedReminders(): Promise<void> {
  const notifications = [
    { title: "Workout Reminder", body: "Time for your workout! Check your split for today.", hour: 17, minute: 0 },
    { title: "Morning Check-in", body: "How did you sleep? Log your morning check-in.", hour: 8, minute: 0 },
    { title: "Night Check-in", body: "Review your day. Log your night check-in.", hour: 21, minute: 0 },
    { title: "Protein Reminder", body: "Don't forget to hit your protein target today.", hour: 19, minute: 0 },
    { title: "Sleep Reminder", body: "Time to wind down. Aim for 7-8 hours.", hour: 22, minute: 30 },
  ];

  // Cancel existing scheduled notifications
  await Notifications.cancelAllScheduledNotificationsAsync();

  for (const n of notifications) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Ascend: ${n.title}`,
        body: n.body,
      },
      trigger: {
        type: "calendar",
        hour: n.hour,
        minute: n.minute,
        repeats: true,
      } as Notifications.NotificationTriggerInput,
    });

    await NotificationRepo.create({
      type: "scheduled",
      title: n.title,
      body: n.body,
      scheduledFor: `${n.hour}:${String(n.minute).padStart(2, "0")}`,
      createdAt: new Date().toISOString(),
    });
  }
}
