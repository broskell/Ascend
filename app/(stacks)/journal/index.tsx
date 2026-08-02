import React, { useState, useCallback, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { JournalRepo } from "@/db/repositories/life-repo";
import { Card } from "@/shared/ui/Card";
import { Button } from "@/shared/ui/Button";
import { BottomSheet } from "@/shared/ui/BottomSheet";
import { Input } from "@/shared/ui/Input";
import { Chip } from "@/shared/ui/Chip";
import { todayDateString, relativeDate } from "@/shared/utils/dates";

export default function JournalScreen() {
  const [entries, setEntries] = useState<{ id: string; title: string | null; content: string; mood: number | null; category: string | null; entryDate: string }[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newMood, setNewMood] = useState<number | undefined>();
  const [newCategory, setNewCategory] = useState<string>("daily");
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const e = searchQuery.length > 0 ? await JournalRepo.search(searchQuery) : await JournalRepo.getAll();
    setEntries(e.map((entry: { id: string; title: string | null; content: string; mood: number | null; category: string | null; entryDate: string }) => ({ id: entry.id, title: entry.title, content: entry.content, mood: entry.mood, category: entry.category, entryDate: entry.entryDate })));
  }, [searchQuery]);

  useEffect(() => { loadData(); }, [loadData]);

  const onRefresh = async () => { setRefreshing(true); await loadData(); setRefreshing(false); };

  const createEntry = async () => {
    if (!newContent.trim()) return;
    await JournalRepo.create({
      title: newTitle || undefined,
      content: newContent,
      mood: newMood,
      category: newCategory,
      entryDate: todayDateString(),
      tags: "[]",
    });
    setNewContent(""); setNewTitle(""); setShowNew(false);
    await loadData();
  };

  const moodEmoji = (m: number | null) => {
    if (!m) return "";
    if (m >= 8) return "😄"; if (m >= 6) return "🙂"; if (m >= 4) return "😐"; if (m >= 2) return "😔";
    return "😢";
  };

  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
      <View className="flex-row items-center px-5 pt-2 pb-4">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Text className="text-accent text-sm">← Back</Text>
        </TouchableOpacity>
        <Text className="text-white text-3xl font-bold tracking-tight flex-1">Journal</Text>
        <Button label="+ New" variant="ghost" size="sm" onPress={() => setShowNew(true)} />
      </View>

      <View className="px-5 mb-4">
        <TextInput
          className="bg-surface rounded-lg px-4 py-2 text-white text-sm"
          placeholder="Search entries..." placeholderTextColor="#636366"
          value={searchQuery} onChangeText={setSearchQuery}
        />
      </View>

      <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />}>
        {entries.length === 0 ? (
          <Text className="text-text-tertiary text-sm text-center py-12">No journal entries yet. Start writing.</Text>
        ) : (
          <View className="gap-3">
            {entries.map(e => (
              <Card key={e.id}>
                {e.title && <Text className="text-white font-semibold text-base mb-1">{e.title}</Text>}
                <Text className="text-text-secondary text-sm" numberOfLines={4}>{e.content}</Text>
                <View className="flex-row items-center gap-2 mt-2">
                  {e.mood && <Text>{moodEmoji(e.mood)}</Text>}
                  <Text className="text-text-tertiary text-xs">{relativeDate(e.entryDate)}</Text>
                  {e.category && <Text className="text-text-tertiary text-xs">• {e.category}</Text>}
                </View>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      <BottomSheet visible={showNew} onClose={() => setShowNew(false)} title="New Entry" height={450}>
        <View className="gap-3 py-2">
          <Input label="Title (optional)" value={newTitle} onChangeText={setNewTitle} placeholder="What's on your mind?" />
          <Input label="Content" value={newContent} onChangeText={setNewContent} placeholder="Write your thoughts..." multiline />
          <View>
            <Text className="text-text-secondary text-sm mb-2">Mood</Text>
            <View className="flex-row gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(m => (
                <Chip key={m} label={String(m)} selected={newMood === m} onPress={() => setNewMood(m)} />
              ))}
            </View>
          </View>
          <View>
            <Text className="text-text-secondary text-sm mb-2">Category</Text>
            <View className="flex-row gap-2">
              {["daily", "workout", "college", "life"].map(c => (
                <Chip key={c} label={c.charAt(0).toUpperCase() + c.slice(1)} selected={newCategory === c} onPress={() => setNewCategory(c)} />
              ))}
            </View>
          </View>
          <Button label="Save Entry" onPress={createEntry} />
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}
