import React, { useState, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { PhotoRepo } from "@/db/repositories/life-repo";
import { Card } from "@/shared/ui/Card";
import { Button } from "@/shared/ui/Button";
import { todayDateString, relativeDate } from "@/shared/utils/dates";

const PHOTO_TYPES = [
  { type: "progress_front", label: "Front" },
  { type: "progress_side", label: "Side" },
  { type: "progress_back", label: "Back" },
];

export default function PhotosScreen() {
  const [photos, setPhotos] = useState<{ id: string; type: string; uri: string; takenAt: string; notes: string | null }[]>([]);
  const [selectedType, setSelectedType] = useState<string>("all");
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const p = selectedType === "all" ? await PhotoRepo.getAll() : await PhotoRepo.getByType(selectedType);
    setPhotos(p.map(p => ({ id: p.id, type: p.type, uri: p.uri, takenAt: p.takenAt, notes: p.notes })));
  }, [selectedType]);

  React.useEffect(() => { loadData(); }, [loadData]);

  const onRefresh = async () => { setRefreshing(true); await loadData(); setRefreshing(false); };

  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
      <View className="flex-row items-center px-5 pt-2 pb-4">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Text className="text-accent text-sm">← Back</Text>
        </TouchableOpacity>
        <Text className="text-white text-3xl font-bold tracking-tight flex-1">Photos</Text>
      </View>

      <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />}>
        <View className="flex-row mb-4 gap-2">
          <TouchableOpacity onPress={() => setSelectedType("all")} className={`px-4 py-2 rounded-full ${selectedType === "all" ? "bg-white" : "bg-surface-secondary"}`}>
            <Text className={`text-sm font-medium ${selectedType === "all" ? "text-black" : "text-text-secondary"}`}>All</Text>
          </TouchableOpacity>
          {PHOTO_TYPES.map(pt => (
            <TouchableOpacity key={pt.type} onPress={() => setSelectedType(pt.type)} className={`px-4 py-2 rounded-full ${selectedType === pt.type ? "bg-white" : "bg-surface-secondary"}`}>
              <Text className={`text-sm font-medium ${selectedType === pt.type ? "text-black" : "text-text-secondary"}`}>{pt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {photos.length === 0 ? (
          <View className="py-12 items-center">
            <Text className="text-text-tertiary text-sm text-center">No photos yet.</Text>
            <Text className="text-text-tertiary text-xs text-center mt-2">
              Use your camera app and add photos manually. Photos are stored locally.
            </Text>
          </View>
        ) : (
          <View className="gap-3">
            {photos.map(p => (
              <Card key={p.id}>
                <View className="flex-row items-center gap-3">
                  <View className="w-16 h-24 bg-surface-secondary rounded-lg items-center justify-center">
                    <Text className="text-2xl">
                      {p.type.includes("front") ? "🧍" : p.type.includes("side") ? "🧍‍➡️" : "🔙"}
                    </Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-white font-medium">{p.type.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}</Text>
                    <Text className="text-text-tertiary text-xs">{relativeDate(p.takenAt)}</Text>
                    {p.notes && <Text className="text-text-secondary text-xs mt-1">{p.notes}</Text>}
                  </View>
                </View>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
