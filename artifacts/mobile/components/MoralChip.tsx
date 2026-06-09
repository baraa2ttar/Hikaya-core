import React from "react";
import { Text, StyleSheet, Pressable, Platform } from "react-native";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";

const CATEGORY_COLORS: Record<string, string> = {
  Character: "#7c3aed",
  Relationships: "#0d9488",
  Growth: "#f59e0b",
  Learning: "#3b82f6",
  World: "#22c55e",
};

interface MoralChipProps {
  id: string;
  label: string;
  category: string;
  selected: boolean;
  onPress: () => void;
}

export function MoralChip({ label, category, selected, onPress }: MoralChipProps) {
  const colors = useColors();
  const categoryColor = CATEGORY_COLORS[category] ?? colors.primary;

  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? categoryColor : colors.card,
          borderColor: selected ? categoryColor : colors.border,
          opacity: pressed ? 0.8 : 1,
          transform: [{ scale: pressed ? 0.96 : 1 }],
        },
      ]}
    >
      <Text
        style={[
          styles.label,
          { color: selected ? "#ffffff" : colors.foreground },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 24,
    borderWidth: 1.5,
    margin: 4,
  },
  label: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
});
