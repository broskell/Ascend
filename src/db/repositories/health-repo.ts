import { db, schema } from "@/db";
import { eq, desc, and, gte, lte } from "drizzle-orm";
import { uid, nowISO } from "@/shared/utils/ids";
const now = nowISO;

export const FoodRepo = {
  getAll: () => db.select().from(schema.foods).orderBy(schema.foods.name).all(),
  getCommon: () => db.select().from(schema.foods).where(eq(schema.foods.isCommon, true)).all(),
  search: async (query: string) => {
    const all = await db.select().from(schema.foods).all();
    return all.filter(f => f.name.toLowerCase().includes(query.toLowerCase()));
  },
  getById: (id: string) => db.select().from(schema.foods).where(eq(schema.foods.id, id)).get(),
  create: async (data: Partial<typeof schema.foods.$inferInsert>) => {
    const id = uid(); await db.insert(schema.foods).values({
      id, name: data.name!, servingSizeG: data.servingSizeG ?? 100, caloriesPerServing: data.caloriesPerServing ?? 0,
      proteinG: data.proteinG ?? 0, carbsG: data.carbsG ?? 0, fatG: data.fatG ?? 0,
      fiberG: data.fiberG ?? 0, isCommon: data.isCommon ?? false, barcode: data.barcode,
      brand: data.brand, createdAt: now(), updatedAt: now(),
    }).run(); return id;
  },
  delete: (id: string) => db.delete(schema.foods).where(eq(schema.foods.id, id)).run(),
};

export const MealRepo = {
  getForDate: (date: string) => db.select().from(schema.meals).where(
    and(gte(schema.meals.eatenAt, `${date}T00:00:00`), lte(schema.meals.eatenAt, `${date}T23:59:59`))
  ).orderBy(schema.meals.eatenAt).all(),
  getById: (id: string) => db.select().from(schema.meals).where(eq(schema.meals.id, id)).get(),
  getRecent: (limit = 30) => db.select().from(schema.meals).orderBy(desc(schema.meals.eatenAt)).limit(limit).all(),
  create: async (data: Partial<typeof schema.meals.$inferInsert>) => {
    const id = uid(); await db.insert(schema.meals).values({
      id, type: data.type!, eatenAt: data.eatenAt!, notes: data.notes, createdAt: now(), updatedAt: now(),
    }).run(); return id;
  },
  delete: (id: string) => db.delete(schema.meals).where(eq(schema.meals.id, id)).run(),
};

export const MealFoodRepo = {
  getByMeal: (mealId: string) => db.select().from(schema.mealFoods).where(eq(schema.mealFoods.mealId, mealId)).all(),
  create: async (data: { mealId: string; foodId: string; servings?: number; gramsActual?: number }) => {
    const id = uid(); await db.insert(schema.mealFoods).values({
      ...data, id, servings: data.servings ?? 1, gramsActual: data.gramsActual, createdAt: now(), updatedAt: now(),
    }).run(); return id;
  },
  delete: (id: string) => db.delete(schema.mealFoods).where(eq(schema.mealFoods.id, id)).run(),
};

export const SleepRepo = {
  getForDate: (date: string) => db.select().from(schema.sleepLogs).where(eq(schema.sleepLogs.createdDate, date)).get(),
  getAll: () => db.select().from(schema.sleepLogs).orderBy(desc(schema.sleepLogs.createdDate)).all(),
  getRecent: (limit = 30) => db.select().from(schema.sleepLogs).orderBy(desc(schema.sleepLogs.createdDate)).limit(limit).all(),
  create: async (data: Partial<typeof schema.sleepLogs.$inferInsert>) => {
    const id = uid(); await db.insert(schema.sleepLogs).values({
      id, bedTime: data.bedTime!, wakeTime: data.wakeTime!, durationMinutes: data.durationMinutes!,
      quality: data.quality, notes: data.notes, createdDate: data.createdDate!,
      createdAt: now(), updatedAt: now(),
    }).run(); return id;
  },
  update: (id: string, data: Partial<typeof schema.sleepLogs.$inferInsert>) =>
    db.update(schema.sleepLogs).set({ ...data, updatedAt: now() }).where(eq(schema.sleepLogs.id, id)).run(),
  delete: (id: string) => db.delete(schema.sleepLogs).where(eq(schema.sleepLogs.id, id)).run(),
};

export const CheckInRepo = {
  getForDate: (date: string) => db.select().from(schema.checkIns).where(eq(schema.checkIns.date, date)).all(),
  getByType: (date: string, type: string) => db.select().from(schema.checkIns).where(
    and(eq(schema.checkIns.date, date), eq(schema.checkIns.type, type))
  ).get(),
  getAll: (limit = 90) => db.select().from(schema.checkIns).orderBy(desc(schema.checkIns.date)).limit(limit).all(),
  create: async (data: Partial<typeof schema.checkIns.$inferInsert>) => {
    const id = uid(); await db.insert(schema.checkIns).values({
      id, type: data.type!, date: data.date!, createdAt: now(), updatedAt: now(), ...data,
    }).run(); return id;
  },
  update: (id: string, data: Partial<typeof schema.checkIns.$inferInsert>) =>
    db.update(schema.checkIns).set({ ...data, updatedAt: now() }).where(eq(schema.checkIns.id, id)).run(),
};

export const MeasurementRepo = {
  getAll: () => db.select().from(schema.measurements).orderBy(desc(schema.measurements.date)).all(),
  getLatest: () => db.select().from(schema.measurements).orderBy(desc(schema.measurements.date)).limit(1).get(),
  getByDateRange: (start: string, end: string) => db.select().from(schema.measurements).where(
    and(gte(schema.measurements.date, start), lte(schema.measurements.date, end))
  ).orderBy(schema.measurements.date).all(),
  create: async (data: Partial<typeof schema.measurements.$inferInsert>) => {
    const id = uid(); await db.insert(schema.measurements).values({
      id, date: data.date!, createdAt: now(), updatedAt: now(), ...data,
    }).run(); return id;
  },
  delete: (id: string) => db.delete(schema.measurements).where(eq(schema.measurements.id, id)).run(),
};
