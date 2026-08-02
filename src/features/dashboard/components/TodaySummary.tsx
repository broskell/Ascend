import React from "react";
import { View, Text } from "react-native";
import { Card } from "@/shared/ui/Card";

interface StatItem {
  label: string;
  value: string;
  progress?: number;
  color?: string;
}

interface TodaySummaryProps {
  stats: StatItem[];
}

export function TodaySummary({ stats }: TodaySummaryProps) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {stats.map((stat) => (
        <Card key={stat.label} className="flex-1 min-w-[45%]">
          <Text className="text-text-secondary text-xs font-medium mb-1">{stat.label}</Text>
          <Text
            className="text-white text-xl font-bold"
            style={stat.color ? { color: stat.color } : undefined}
          >
            {stat.value}
          </Text>
          {stat.progress !== undefined && (
            <View className="mt-2 h-1 rounded-full bg-border overflow-hidden">
              <View
                className="h-full rounded-full"
                style={{
                  width: `${Math.min(100, stat.progress)}%`,
                  backgroundColor: stat.color ?? "#3b82f6",
                }}
              />
            </View>
          )}
        </Card>
      ))}
    </View>
  );
}
