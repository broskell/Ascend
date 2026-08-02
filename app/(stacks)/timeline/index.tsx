import React, { useState, useCallback, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Card } from "@/shared/ui/Card";
import { WorkoutRepo } from "@/db/repositories/fitness-repo";
import { MealRepo } from "@/db/repositories/health-repo";
import { TaskRepo, HabitLogRepo, HabitRepo } from "@/db/repositories/life-repo";
import { todayDateString, formatTime, relativeDate } from "@/shared/utils/dates";

interface TimelineEntry {
  id: string;
  time: string;
  title: string;
  subtitle: string;
  type: "workout" | "meal" | "task" | "habit" | "checkin" | "sleep";
  completed: boolean;
}

export default function TimelineScreen() {
  const [entries, setEntries] = useState<TimelineEntry[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const today = todayDateString();

  const loadData = useCallback(async () => {
    const items: TimelineEntry[] = [];
    const now = new Date();

    // Morning check-in placeholder
    items.push({
      id: "morning_checkin",
      time: "08:00",
      title: "Morning Check-in",
      subtitle: "Log mood, energy, sleep quality",
      type: "checkin",
      completed: false,
    });

    // Workouts
    const workouts = await WorkoutRepo.getForDate(today);
    for (const w of workouts) {
      items.push({
        id: w.id,
        time: w.startedAt ? formatTime(w.startedAt) : "TBD",
        title: w.name,
        subtitle: w.type,
        type: "workout",
        completed: !!w.completedAt,
      });
    }

    // Meals
    const meals = await MealRepo.getForDate(today);
    for (const m of meals) {
      items.push({
        id: m.id,
        time: formatTime(m.eatenAt),
        title: m.type.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()),
        subtitle: m.notes || "Meal logged",
        type: "meal",
        completed: true,
      });
    }

    // Tasks
    const tasks = await TaskRepo.getAll();
    for (const t of tasks.slice(0, 5)) {
      items.push({
        id: t.id,
        time: t.dueDate || "Today",
        title: t.title,
        subtitle: `${t.priority} • ${t.category}`,
        type: "task",
        completed: t.status === "completed",
      });
    }

    // Habits
    const habits = await HabitRepo.getAll();
    const habitLogs = await HabitLogRepo.getForDate(today);
    for (const h of habits.slice(0, 5)) {
      const log = habitLogs.find(l => l.habitId === h.id);
      items.push({
        id: `habit_${h.id}`,
        time: "Daily",
        title: h.name,
        subtitle: log?.completed ? "Done ✓" : "Pending",
        type: "habit",
        completed: !!log?.completed,
      });
    }

    // Night check-in
    items.push({
      id: "night_checkin",
      time: "21:00",
      title: "Night Check-in",
      subtitle: "Rate your day, log supplements",
      type: "checkin",
      completed: false,
    });

    // Sleep
    items.push({
      id: "sleep",
      time: "22:30",
      title: "Sleep",
      subtitle: "Target: 7-8 hours",
      type: "sleep",
      completed: false,
    });

    // Sort by time
    items.sort((a, b) => {
      const timeA = a.time.includes(":") ? a.time : "99:99";
      const timeB = b.time.includes(":") ? b.time : "99:99";
      return timeA.localeCompare(timeB);
    });

    setEntries(items);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const onRefresh = async () => { setRefreshing(true); await loadData(); setRefreshing(false); };

  const typeColor = (type: string) => {
    switch (type) {
      case "workout": return "#ff9f0a";
      case "meal": return "#3b82f6";
      case "task": return "#34c759";
      case "habit": return "#a1a1a6";
      case "checkin": return "#ff453a";
      case "sleep": return "#3b82f6";
      default: return "#636366";
    }
  };

  const typeIcon = (type: string) => {
    switch (type) {
      case "workout": return "🏋️";
      case "meal": return "🍽";
      case "task": return "✅";
      case "habit": return "🔄";
      case "checkin": return "📋";
      case "sleep": return "😴";
      default: return "•";
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
      <View className="flex-row items-center px-5 pt-2 pb-4">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Text className="text-accent text-sm">← Back</Text>
        </TouchableOpacity>
        <Text className="text-white text-3xl font-bold tracking-tight flex-1">Timeline</Text>
      </View>

      <Text className="text-text-secondary text-xs px-5 mb-4 uppercase tracking-wide">
        {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
      </Text>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />}
      >
        <View className="px-5">
          {/* Timeline line */}
          {entries.map((entry, i) => (
            <View key={entry.id} className="flex-row">
              {/* Time column */}
              <View className="w-16 items-end pr-3 pt-1">
                <Text className="text-text-tertiary text-xs">{entry.time}</Text>
              </View>

              {/* Timeline indicator */}
              <View className="items-center mr-3">
                <View className="w-8 h-8 rounded-full items-center justify-center" style={{ backgroundColor: `${typeColor(entry.type)}20` }}>
                  <Text className="text-sm">{typeIcon(entry.type)}</Text>
                </View>
                {i < entries.length - 1 && (
                  <View className="w-0.5 flex-1 bg-border" />
                )}
              </View>

              {/* Content */}
              <View className="flex-1 pb-6">
                <Card variant="subtle" className={entry.completed ? "opacity-60" : ""}>
                  <View className="flex-row items-center justify-between">
                    <View className="flex-1">
                      <Text className={`text-sm font-medium ${entry.completed ? "text-text-tertiary line-through" : "text-white"}`}>
                        {entry.title}
                      </Text>
                      <Text className="text-text-tertiary text-xs mt-1">{entry.subtitle}</Text>
                    </View>
                    {entry.completed && (
                      <Text className="text-success text-xs">✓</Text>
                    )}
                  </View>
                </Card>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
