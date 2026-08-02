import React, { useState } from "react";
import { View, Text } from "react-native";
import { BottomSheet } from "@/shared/ui/BottomSheet";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { Chip } from "@/shared/ui/Chip";
import type { MealLogFormData } from "./types";

const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack", "pre_workout", "post_workout", "before_bed"] as const;

interface MealLogFormProps {
  visible: boolean;
  onClose: () => void;
  onSave: (data: MealLogFormData) => void;
}

export function MealLogForm({ visible, onClose, onSave }: MealLogFormProps) {
  const [type, setType] = useState<string>("lunch");
  const [foodName, setFoodName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [notes, setNotes] = useState("");

  const handleSave = () => {
    onSave({
      type,
      foods: [
        {
          name: foodName,
          calories: Number(calories) || 0,
          proteinG: Number(protein) || 0,
          carbsG: 0,
          fatG: 0,
          servings: 1,
        },
      ],
      notes,
      eatenAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Log Meal" height={500}>
      <View className="gap-3 py-2">
        <View>
          <Text className="text-text-secondary text-sm mb-2">Meal Type</Text>
          <View className="flex-row flex-wrap gap-2">
            {MEAL_TYPES.map((t) => (
              <Chip
                key={t}
                label={t.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                selected={type === t}
                onPress={() => setType(t)}
              />
            ))}
          </View>
        </View>

        <Input label="Food" value={foodName} onChangeText={setFoodName} placeholder="e.g., Chicken breast" />
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Input label="Calories" value={calories} onChangeText={setCalories} placeholder="0" keyboardType="numeric" />
          </View>
          <View className="flex-1">
            <Input label="Protein (g)" value={protein} onChangeText={setProtein} placeholder="0" keyboardType="numeric" />
          </View>
        </View>

        <Input label="Notes" value={notes} onChangeText={setNotes} placeholder="Optional..." multiline />

        <Button label="Save Meal" onPress={handleSave} className="mt-2" />
      </View>
    </BottomSheet>
  );
}
