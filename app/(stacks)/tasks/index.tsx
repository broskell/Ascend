import React, { useState, useCallback, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { TaskRepo } from "@/db/repositories/life-repo";
import { Card } from "@/shared/ui/Card";
import { Button } from "@/shared/ui/Button";
import { BottomSheet } from "@/shared/ui/BottomSheet";
import { Input } from "@/shared/ui/Input";
import { Chip } from "@/shared/ui/Chip";

const CATEGORIES = ["daily", "college", "projects", "shopping", "personal"] as const;
const PRIORITIES = ["low", "medium", "high", "urgent"] as const;

export default function TasksScreen() {
  const [tasks, setTasks] = useState<{ id: string; title: string; category: string; priority: string; status: string; dueDate: string | null }[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [showNew, setShowNew] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState<string>("medium");
  const [newCategory, setNewCategory] = useState<string>("daily");
  const [newDueDate, setNewDueDate] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const t = selectedCategory === "all"
      ? await TaskRepo.getAll()
      : await TaskRepo.getByCategory(selectedCategory);
    setTasks(t.map(t => ({ id: t.id, title: t.title, category: t.category, priority: t.priority, status: t.status, dueDate: t.dueDate })));
  }, [selectedCategory]);

  useEffect(() => { loadData(); }, [loadData]);

  const onRefresh = async () => { setRefreshing(true); await loadData(); setRefreshing(false); };

  const completeTask = async (id: string) => {
    await TaskRepo.complete(id);
    await loadData();
  };

  const deleteTask = async (id: string) => {
    await TaskRepo.delete(id);
    await loadData();
  };

  const createTask = async () => {
    if (!newTitle.trim()) return;
    await TaskRepo.create({
      title: newTitle,
      priority: newPriority,
      category: newCategory,
      dueDate: newDueDate || null,
    });
    setNewTitle(""); setShowNew(false);
    await loadData();
  };

  const priorityColor = (p: string) => p === "urgent" ? "#ff453a" : p === "high" ? "#ff9f0a" : p === "medium" ? "#3b82f6" : "#636366";

  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
      <View className="flex-row items-center px-5 pt-2 pb-4">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Text className="text-accent text-sm">← Back</Text>
        </TouchableOpacity>
        <Text className="text-white text-3xl font-bold tracking-tight flex-1">Tasks</Text>
        <Button label="+ New" variant="ghost" size="sm" onPress={() => setShowNew(true)} />
      </View>

      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />}>

        <View className="flex-row px-5 mb-4 gap-2">
          {["all", ...CATEGORIES].map(c => (
            <Chip
              key={c}
              label={c === "all" ? "All" : c.charAt(0).toUpperCase() + c.slice(1)}
              selected={selectedCategory === c}
              onPress={() => setSelectedCategory(c)}
            />
          ))}
        </View>

        <View className="px-5 gap-2">
          {tasks.length === 0 ? (
            <Text className="text-text-tertiary text-sm text-center py-8">No tasks. Tap + New to add one.</Text>
          ) : (
            tasks.map(t => (
              <Card key={t.id}>
                <View className="flex-row items-start gap-3">
                  <TouchableOpacity onPress={() => completeTask(t.id)} className="mt-1">
                    <View className="w-5 h-5 rounded-full border-2 border-text-tertiary" />
                  </TouchableOpacity>
                  <View className="flex-1">
                    <Text className="text-white font-medium">{t.title}</Text>
                    <View className="flex-row items-center gap-2 mt-1">
                      <View className="w-2 h-2 rounded-full" style={{ backgroundColor: priorityColor(t.priority) }} />
                      <Text className="text-text-tertiary text-xs">{t.priority}</Text>
                      <Text className="text-text-tertiary text-xs">•</Text>
                      <Text className="text-text-tertiary text-xs">{t.category}</Text>
                      {t.dueDate && (
                        <>
                          <Text className="text-text-tertiary text-xs">•</Text>
                          <Text className="text-text-tertiary text-xs">Due: {t.dueDate}</Text>
                        </>
                      )}
                    </View>
                  </View>
                  <TouchableOpacity onPress={() => deleteTask(t.id)}>
                    <Text className="text-danger text-xs">Del</Text>
                  </TouchableOpacity>
                </View>
              </Card>
            ))
          )}
        </View>
      </ScrollView>

      <BottomSheet visible={showNew} onClose={() => setShowNew(false)} title="New Task" height={380}>
        <View className="gap-3 py-2">
          <Input label="Title" value={newTitle} onChangeText={setNewTitle} placeholder="What needs to be done?" />
          <Input label="Due Date (optional)" value={newDueDate} onChangeText={setNewDueDate} placeholder="YYYY-MM-DD" />
          <View>
            <Text className="text-text-secondary text-sm mb-2">Priority</Text>
            <View className="flex-row gap-2">
              {PRIORITIES.map(p => (
                <Chip key={p} label={p.charAt(0).toUpperCase() + p.slice(1)} selected={newPriority === p} onPress={() => setNewPriority(p)} />
              ))}
            </View>
          </View>
          <View>
            <Text className="text-text-secondary text-sm mb-2">Category</Text>
            <View className="flex-row flex-wrap gap-2">
              {CATEGORIES.map(c => (
                <Chip key={c} label={c.charAt(0).toUpperCase() + c.slice(1)} selected={newCategory === c} onPress={() => setNewCategory(c)} />
              ))}
            </View>
          </View>
          <Button label="Create Task" onPress={createTask} />
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}
