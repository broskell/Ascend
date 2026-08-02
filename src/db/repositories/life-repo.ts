import { db, schema } from "@/db";
import { eq, desc, and, gte, lte } from "drizzle-orm";
import { uid, nowISO } from "@/shared/utils/ids";
const now = nowISO;

export const HabitRepo = {
  getAll: () => db.select().from(schema.habits).where(eq(schema.habits.isArchived, false)).orderBy(schema.habits.name).all(),
  getById: (id: string) => db.select().from(schema.habits).where(eq(schema.habits.id, id)).get(),
  create: async (data: Partial<typeof schema.habits.$inferInsert>) => {
    const id = uid(); await db.insert(schema.habits).values({
      id, name: data.name!, frequencyType: data.frequencyType ?? "daily",
      description: data.description, color: data.color, icon: data.icon,
      category: data.category, frequencyConfig: data.frequencyConfig,
      createdAt: now(), updatedAt: now(),
    }).run(); return id;
  },
  archive: (id: string) => db.update(schema.habits).set({ isArchived: true, updatedAt: now() }).where(eq(schema.habits.id, id)).run(),
  delete: (id: string) => db.delete(schema.habits).where(eq(schema.habits.id, id)).run(),
};

export const HabitLogRepo = {
  getForDate: (date: string) => db.select().from(schema.habitLogs).where(eq(schema.habitLogs.loggedDate, date)).all(),
  getForHabit: (habitId: string, limit = 90) =>
    db.select().from(schema.habitLogs).where(eq(schema.habitLogs.habitId, habitId)).orderBy(desc(schema.habitLogs.loggedDate)).limit(limit).all(),
  getDateRange: (start: string, end: string) => db.select().from(schema.habitLogs).where(
    and(gte(schema.habitLogs.loggedDate, start), lte(schema.habitLogs.loggedDate, end))
  ).all(),
  toggle: async (habitId: string, date: string) => {
    const existing = await db.select().from(schema.habitLogs).where(
      and(eq(schema.habitLogs.habitId, habitId), eq(schema.habitLogs.loggedDate, date))
    ).get();
    if (existing) {
      await db.update(schema.habitLogs).set({ completed: !existing.completed }).where(eq(schema.habitLogs.id, existing.id)).run();
    } else {
      const id = uid(); await db.insert(schema.habitLogs).values({
        id, habitId, loggedDate: date, completed: true, createdAt: now(),
      }).run();
    }
  },
  delete: (id: string) => db.delete(schema.habitLogs).where(eq(schema.habitLogs.id, id)).run(),
};

export const TaskRepo = {
  getAll: () => db.select().from(schema.tasks).where(eq(schema.tasks.status, "pending")).orderBy(desc(schema.tasks.priority)).all(),
  getByCategory: (category: string) => db.select().from(schema.tasks).where(
    and(eq(schema.tasks.category, category), eq(schema.tasks.status, "pending"))
  ).orderBy(desc(schema.tasks.priority)).all(),
  getCompleted: (limit = 50) => db.select().from(schema.tasks).where(eq(schema.tasks.status, "completed")).orderBy(desc(schema.tasks.completedAt)).limit(limit).all(),
  getById: (id: string) => db.select().from(schema.tasks).where(eq(schema.tasks.id, id)).get(),
  create: async (data: Partial<typeof schema.tasks.$inferInsert>) => {
    const id = uid(); await db.insert(schema.tasks).values({
      id, title: data.title!, priority: data.priority ?? "medium", category: data.category ?? "personal",
      status: "pending", description: data.description, dueDate: data.dueDate,
      isRecurring: data.isRecurring ?? false, sortOrder: data.sortOrder ?? 0,
      estimatedMinutes: data.estimatedMinutes, energyLevelRequired: data.energyLevelRequired,
      recurringRule: data.recurringRule, createdAt: now(), updatedAt: now(),
    }).run(); return id;
  },
  complete: (id: string) => db.update(schema.tasks).set({ status: "completed", completedAt: now(), updatedAt: now() }).where(eq(schema.tasks.id, id)).run(),
  update: (id: string, data: Partial<typeof schema.tasks.$inferInsert>) =>
    db.update(schema.tasks).set({ ...data, updatedAt: now() }).where(eq(schema.tasks.id, id)).run(),
  delete: (id: string) => db.delete(schema.tasks).where(eq(schema.tasks.id, id)).run(),
};

export const JournalRepo = {
  getAll: () => db.select().from(schema.journalEntries).orderBy(desc(schema.journalEntries.entryDate)).all(),
  getById: (id: string) => db.select().from(schema.journalEntries).where(eq(schema.journalEntries.id, id)).get(),
  getForDate: (date: string) => db.select().from(schema.journalEntries).where(eq(schema.journalEntries.entryDate, date)).all(),
  search: async (query: string) => {
    const all = await db.select().from(schema.journalEntries).all();
    return all.filter(e => e.content.toLowerCase().includes(query.toLowerCase()) || (e.title?.toLowerCase().includes(query.toLowerCase())));
  },
  create: async (data: Partial<typeof schema.journalEntries.$inferInsert>) => {
    const id = uid(); await db.insert(schema.journalEntries).values({
      id, content: data.content!, entryDate: data.entryDate!, title: data.title,
      mood: data.mood, tags: data.tags ?? "[]", category: data.category,
      createdAt: now(), updatedAt: now(),
    }).run(); return id;
  },
  update: (id: string, data: Partial<typeof schema.journalEntries.$inferInsert>) =>
    db.update(schema.journalEntries).set({ ...data, updatedAt: now() }).where(eq(schema.journalEntries.id, id)).run(),
  delete: (id: string) => db.delete(schema.journalEntries).where(eq(schema.journalEntries.id, id)).run(),
};

export const GoalRepo = {
  getAll: () => db.select().from(schema.goals).orderBy(schema.goals.category).all(),
  getActive: () => db.select().from(schema.goals).where(eq(schema.goals.status, "active")).all(),
  getById: (id: string) => db.select().from(schema.goals).where(eq(schema.goals.id, id)).get(),
  create: async (data: Partial<typeof schema.goals.$inferInsert>) => {
    const id = uid(); await db.insert(schema.goals).values({
      id, title: data.title!, category: data.category!, startDate: data.startDate!,
      status: "active", description: data.description, targetValue: data.targetValue,
      currentValue: data.currentValue, unit: data.unit, targetDate: data.targetDate,
      createdAt: now(), updatedAt: now(),
    }).run(); return id;
  },
  updateProgress: (id: string, value: number) =>
    db.update(schema.goals).set({ currentValue: value, updatedAt: now() }).where(eq(schema.goals.id, id)).run(),
  complete: (id: string) => db.update(schema.goals).set({ status: "completed", updatedAt: now() }).where(eq(schema.goals.id, id)).run(),
  delete: (id: string) => db.delete(schema.goals).where(eq(schema.goals.id, id)).run(),
};

export const GoalProgressRepo = {
  getByGoal: (goalId: string) => db.select().from(schema.goalProgress).where(eq(schema.goalProgress.goalId, goalId)).orderBy(schema.goalProgress.date).all(),
  create: async (data: { goalId: string; date: string; value?: number; note?: string }) => {
    const id = uid(); await db.insert(schema.goalProgress).values({ ...data, id, createdAt: now() }).run(); return id;
  },
};

export const PhotoRepo = {
  getAll: () => db.select().from(schema.photos).orderBy(desc(schema.photos.takenAt)).all(),
  getByType: (type: string) => db.select().from(schema.photos).where(eq(schema.photos.type, type)).orderBy(desc(schema.photos.takenAt)).all(),
  create: async (data: { type: string; uri: string; thumbnailUri?: string; takenAt: string; notes?: string }) => {
    const id = uid(); await db.insert(schema.photos).values({ ...data, id, createdAt: now() }).run(); return id;
  },
  delete: (id: string) => db.delete(schema.photos).where(eq(schema.photos.id, id)).run(),
};

export const AssessmentRepo = {
  getWeekly: () => db.select().from(schema.weeklyAssessments).orderBy(desc(schema.weeklyAssessments.weekStartDate)).all(),
  getWeeklyByDate: (date: string) => db.select().from(schema.weeklyAssessments).where(eq(schema.weeklyAssessments.weekStartDate, date)).get(),
  createWeekly: async (data: Partial<typeof schema.weeklyAssessments.$inferInsert>) => {
    const id = uid(); await db.insert(schema.weeklyAssessments).values({
      id, weekStartDate: data.weekStartDate!, createdAt: now(), updatedAt: now(), ...data,
    }).run(); return id;
  },
  getMonthly: () => db.select().from(schema.monthlyReviews).orderBy(desc(schema.monthlyReviews.monthStartDate)).all(),
  createMonthly: async (data: Partial<typeof schema.monthlyReviews.$inferInsert>) => {
    const id = uid(); await db.insert(schema.monthlyReviews).values({
      id, monthStartDate: data.monthStartDate!, createdAt: now(), updatedAt: now(), ...data,
    }).run(); return id;
  },
};

export const NotificationRepo = {
  getPending: () => db.select().from(schema.notifications).where(eq(schema.notifications.isSent, false)).all(),
  getRecent: (limit = 20) => db.select().from(schema.notifications).orderBy(desc(schema.notifications.createdAt)).limit(limit).all(),
  create: async (data: Partial<typeof schema.notifications.$inferInsert>) => {
    const id = uid(); await db.insert(schema.notifications).values({
      id, type: data.type!, title: data.title!, body: data.body!,
      scheduledFor: data.scheduledFor, createdAt: now(),
    }).run(); return id;
  },
  markSent: (id: string) => db.update(schema.notifications).set({ isSent: true }).where(eq(schema.notifications.id, id)).run(),
  markRead: (id: string) => db.update(schema.notifications).set({ isRead: true }).where(eq(schema.notifications.id, id)).run(),
};
