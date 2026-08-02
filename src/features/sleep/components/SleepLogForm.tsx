import React, { useState } from "react";
import { View, Text } from "react-native";
import { BottomSheet } from "@/shared/ui/BottomSheet";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { Chip } from "@/shared/ui/Chip";
import type { SleepLogFormData } from "./types";

interface SleepLogFormProps {
  visible: boolean;
  onClose: () => void;
  onSave: (data: SleepLogFormData) => void;
}

export function SleepLogForm({ visible, onClose, onSave }: SleepLogFormProps) {
  const [bedTime, setBedTime] = useState("23:00");
  const [wakeTime, setWakeTime] = useState("07:00");
  const [quality, setQuality] = useState(3);
  const [notes, setNotes] = useState("");

  const handleSave = () => {
    const today = new Date().toISOString().split("T")[0];
    const bed = new Date(`${today}T${bedTime}:00`);
    const wake = new Date(`${today}T${wakeTime}:00`);
    if (wake <= bed) wake.setDate(wake.getDate() + 1);
    const durationMinutes = Math.round((wake.getTime() - bed.getTime()) / 60000);

    onSave({
      bedTime: bed.toISOString(),
      wakeTime: wake.toISOString(),
      durationMinutes,
      quality,
      notes,
      createdDate: today,
    });
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Log Sleep" height={420}>
      <View className="gap-3 py-2">
        <Input label="Bed Time" value={bedTime} onChangeText={setBedTime} placeholder="23:00" />
        <Input label="Wake Time" value={wakeTime} onChangeText={setWakeTime} placeholder="07:00" />

        <View>
          <Text className="text-text-secondary text-sm mb-2">Sleep Quality</Text>
          <View className="flex-row gap-2">
            {[1, 2, 3, 4, 5].map((v) => (
              <Chip
                key={v}
                label={["Poor", "Fair", "Good", "Great", "Excellent"][v - 1]}
                selected={quality === v}
                onPress={() => setQuality(v)}
              />
            ))}
          </View>
        </View>

        <Input label="Dreams / Notes" value={notes} onChangeText={setNotes} placeholder="Optional..." multiline />

        <Button label="Save Sleep Log" onPress={handleSave} className="mt-2" />
      </View>
    </BottomSheet>
  );
}
