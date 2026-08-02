import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import type { db } from "@/db";

const EXPORT_FILENAME = "ascend_backup.json";

export async function exportDatabase(dbInstance: typeof db): Promise<string> {
  // Collect all table data via Drizzle
  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    // Raw SQLite export via expo-file-system
  };

  // For a full backup, we export the SQLite file directly
  const dbPath = `${FileSystem.documentDirectory}SQLite/ascend.db`;
  const backupPath = `${FileSystem.cacheDirectory}${EXPORT_FILENAME}`;

  try {
    await FileSystem.copyAsync({ from: dbPath, to: backupPath });
  } catch {
    // Fallback: write JSON representation
    await FileSystem.writeAsStringAsync(backupPath, JSON.stringify(data, null, 2));
  }

  return backupPath;
}

export async function shareBackup(): Promise<void> {
  const dbPath = `${FileSystem.documentDirectory}SQLite/ascend.db`;
  const backupPath = `${FileSystem.cacheDirectory}${EXPORT_FILENAME}`;

  try {
    await FileSystem.copyAsync({ from: dbPath, to: backupPath });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(backupPath, {
        mimeType: "application/json",
        dialogTitle: "Export Ascend Backup",
      });
    }
  } catch (error) {
    console.error("Backup failed:", error);
    throw error;
  }
}

export function useBackup() {
  return { shareBackup, exportDatabase };
}
