import React, { useState } from "react";
import { View, Text, Switch } from "react-native";
import { BottomSheet } from "@/shared/ui/BottomSheet";
import { Button } from "@/shared/ui/Button";
import { Chip } from "@/shared/ui/Chip";

interface NightCheckInProps {
  visible: boolean;
  onClose: () => void;
  onSave: (data: NightCheckInData) => void;
}

export interface NightCheckInData {
  workoutDone: boolean;
  mealsDone: boolean;
  proteinGoal: boolean;
  waterGoal: boolean;
  creatineTaken: boolean;
  supplementsTaken: boolean;
  journalText: string;
  dayRating: number;
}

export function NightCheckIn({ visible, onClose, onSave }: NightCheckInProps) {
  const [workoutDone, setWorkoutDone] = useState(false);
  const [mealsDone, setMealsDone] = useState(false);
  const [proteinGoal, setProteinGoal] = useState(false);
  const [waterGoal, setWaterGoal] = useState(false);
  const [creatineTaken, setCreatineTaken] = useState(false);
  const [supplementsTaken, setSupplementsTaken] = useState(false);
  const [dayRating, setDayRating] = useState(7);

  const handleSave = () => {
    onSave({
      workoutDone,
      mealsDone,
      proteinGoal,
      waterGoal,
      creatineTaken,
      supplementsTaken,
      journalText: "",
      dayRating,
    });
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Night Check-in" height={500}>
      <View className="gap-3 py-2">
        <ToggleRow label="Workout done" value={workoutDone} onChange={setWorkoutDone} />
        <ToggleRow label="All meals eaten" value={mealsDone} onChange={setMealsDone} />
        <ToggleRow label="Protein goal hit" value={proteinGoal} onChange={setProteinGoal} />
        <ToggleRow label="Water goal hit" value={waterGoal} onChange={setWaterGoal} />
        <ToggleRow label="Creatine taken" value={creatineTaken} onChange={setCreatineTaken} />
        <ToggleRow label="Supplements taken" value={supplementsTaken} onChange={setSupplementsTaken} />

        <View className="mt-2">
          <Text className="text-text-secondary text-sm mb-2">Rate Today</Text>
          <View className="flex-row gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => (
              <Chip key={v} label={String(v)} selected={dayRating === v} onPress={() => setDayRating(v)} />
            ))}
          </View>
        </View>

        <Button label="Save Check-in" onPress={handleSave} className="mt-4" />
      </View>
    </BottomSheet>
  );
}

function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View className="flex-row items-center justify-between py-2">
      <Text className="text-white text-base">{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: "#3a3a3c", true: "#34c759" }}
        thumbColor="#ffffff"
      />
    </View>
  );
}
