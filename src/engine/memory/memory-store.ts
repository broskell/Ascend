import { db, schema } from "@/db";
import { eq, desc, and, lt } from "drizzle-orm";
import type { MemoryEntry, MemoryType, MemorySource } from "./types";

function generateId(): string {
  return `mem_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export const MemoryStore = {
  async upsert(params: {
    type: MemoryType;
    key: string;
    value: unknown;
    source: MemorySource;
    confidence?: number;
  }): Promise<void> {
    const now = new Date().toISOString();
    const existing = await db
      .select()
      .from(schema.memoryEntries)
      .where(and(eq(schema.memoryEntries.type, params.type), eq(schema.memoryEntries.key, params.key)))
      .get();

    if (existing) {
      const newCount = existing.occurrenceCount + 1;
      const newConfidence = params.confidence ?? Math.min(1, existing.confidence + 0.1);
      await db
        .update(schema.memoryEntries)
        .set({
          value: JSON.stringify(params.value),
          confidence: newConfidence,
          occurrenceCount: newCount,
          lastObservedAt: now,
          updatedAt: now,
          source: params.source,
        })
        .where(eq(schema.memoryEntries.id, existing.id))
        .run();
    } else {
      await db
        .insert(schema.memoryEntries)
        .values({
          id: generateId(),
          type: params.type,
          key: params.key,
          value: JSON.stringify(params.value),
          confidence: params.confidence ?? 0.5,
          source: params.source,
          lastObservedAt: now,
          occurrenceCount: 1,
          createdAt: now,
          updatedAt: now,
        })
        .run();
    }
  },

  async get(type: MemoryType, key: string): Promise<MemoryEntry | null> {
    const row = await db
      .select()
      .from(schema.memoryEntries)
      .where(and(eq(schema.memoryEntries.type, type), eq(schema.memoryEntries.key, key)))
      .get();

    if (!row) return null;
    return {
      ...row,
      value: JSON.parse(row.value as string),
    } as MemoryEntry;
  },

  async getAllByType(type: MemoryType): Promise<MemoryEntry[]> {
    const rows = await db
      .select()
      .from(schema.memoryEntries)
      .where(eq(schema.memoryEntries.type, type))
      .orderBy(desc(schema.memoryEntries.confidence))
      .all();

    return rows.map((row) => ({ ...row, value: JSON.parse(row.value as string) })) as MemoryEntry[];
  },

  async getTopMemories(minConfidence = 0.5, limit = 10): Promise<MemoryEntry[]> {
    const rows = await db
      .select()
      .from(schema.memoryEntries)
      .orderBy(desc(schema.memoryEntries.confidence))
      .limit(limit)
      .all();

    return rows
      .filter((row) => row.confidence >= minConfidence)
      .map((row) => ({ ...row, value: JSON.parse(row.value as string) })) as MemoryEntry[];
  },

  async getContextBlock(maxTokens = 200): Promise<string> {
    const memories = await this.getTopMemories(0.4, 8);
    if (memories.length === 0) return "";

    const lines = memories.map(
      (m) => `- ${formatMemoryValue(m.key, m.value)} (confidence: ${m.confidence.toFixed(1)})`
    );
    return `MEMORY (learned over time):\n${lines.join("\n")}`;
  },

  async delete(key: string): Promise<void> {
    await db.delete(schema.memoryEntries).where(eq(schema.memoryEntries.key, key)).run();
  },

  async cleanupStale(minConfidence = 0.2, olderThanDays = 60): Promise<void> {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - olderThanDays);
    await db
      .delete(schema.memoryEntries)
      .where(
        and(lt(schema.memoryEntries.confidence, minConfidence), lt(schema.memoryEntries.lastObservedAt, cutoff.toISOString()))
      )
      .run();
  },
};

function formatMemoryValue(key: string, value: unknown): string {
  const readableKey = key.replace(/_/g, " ");
  if (typeof value === "string") return `${readableKey}: ${value}`;
  if (typeof value === "number") return `${readableKey}: ${value}`;
  if (typeof value === "boolean") return `${readableKey}: ${value ? "yes" : "no"}`;
  return `${readableKey}: ${JSON.stringify(value)}`;
}
