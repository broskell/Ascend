import React, { useState } from "react";
import { View, Text } from "react-native";
import { BottomSheet } from "@/shared/ui/BottomSheet";
import { Button } from "@/shared/ui/Button";
import { Chip } from "@/shared/ui/Chip";

interface MorningCheckInProps {
  visible: boolean;
  onClose: () => void;
  onSave: (data: MorningCheckInData) => void;
}

export interface MorningCheckInData {
  mood: number;
  energy: number;
  stress: number;
  soreness: number;
  appetite: number;
  sleepQuality: number;
}

export function MorningCheckIn({ visible, onClose, onSave }: MorningCheckInProps) {
  const [mood, setMood] = useState(5);
  const [energy, setEnergy] = useState(5);
  const [stress, setStress] = useState(5);
  const [soreness, setSoreness] = useState(3);
  const [appetite, setAppetite] = useState(5);
  const [sleepQuality, setSleepQuality] = useState(3);

  const handleSave = () => {
    onSave({ mood, energy, stress, soreness, appetite, sleepQuality });
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Morning Check-in" height={520}>
      <View className="gap-4 py-2">
        <RatingRow label="Mood" value={mood} onChange={setMood} />
        <RatingRow label="Energy" value={energy} onChange={setEnergy} />
        <RatingRow label="Stress" value={stress} onChange={setStress} inverted />
        <RatingRow label="Soreness" value={soreness} onChange={setSoreness} />
        <RatingRow label="Appetite" value={appetite} onChange={setAppetite} />
        <RatingRow label="Sleep Quality" value={sleepQuality} onChange={setSleepQuality} max={5} />
        <Button label="Save Check-in" onPress={handleSave} className="mt-4" />
      </View>
    </BottomSheet>
  );
}

function RatingRow({
  label,
  value,
  onChange,
  max = 10,
  inverted = false,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  max?: number;
  inverted?: boolean;
}) {
  const values = Array.from({ length: max }, (_, i) => i + 1);
  const display = inverted ? value : value;

  return (
    <View>
      <Text className="text-text-secondary text-sm mb-2">{label}</Text>
      <View className="flex-row gap-2">
        {values.map((v) => (
          <Chip
            key={v}
            label={String(v)}
            selected={value === v}
            onPress={() => onChange(v)}
          />
        ))}
      </View>
    </View>
  );
}
