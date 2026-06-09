import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
} from "react-native";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";

interface Character {
  id: number;
  name: string;
  species: string;
  personality: string;
  catchphrase?: string | null;
  tone: string;
  traits: string;
  avatarEmoji: string;
}

interface CharacterCardProps {
  character: Character;
  onPress: () => void;
  selected?: boolean;
  compact?: boolean;
}

export function CharacterCard({ character, onPress, selected = false, compact = false }: CharacterCardProps) {
  const colors = useColors();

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
        styles.card,
        {
          backgroundColor: selected ? colors.primary : colors.card,
          borderColor: selected ? colors.primary : colors.border,
          opacity: pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.97 : 1 }],
          padding: compact ? 12 : 16,
        },
      ]}
    >
      <Text style={[styles.emoji, compact && styles.emojiCompact]}>
        {character.avatarEmoji}
      </Text>
      <View style={styles.info}>
        <Text
          style={[
            styles.name,
            { color: selected ? "#ffffff" : colors.foreground },
            compact && styles.nameCompact,
          ]}
          numberOfLines={1}
        >
          {character.name}
        </Text>
        {!compact && (
          <Text
            style={[styles.species, { color: selected ? "#e9d5ff" : colors.mutedForeground }]}
            numberOfLines={1}
          >
            {character.species} · {character.tone}
          </Text>
        )}
        {!compact && character.catchphrase && (
          <Text
            style={[styles.catchphrase, { color: selected ? "#e9d5ff" : colors.accent }]}
            numberOfLines={1}
          >
            "{character.catchphrase}"
          </Text>
        )}
      </View>
      {selected && (
        <View style={[styles.checkBadge, { backgroundColor: "#ffffff30" }]}>
          <Text style={styles.checkText}>✓</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1.5,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  emoji: {
    fontSize: 36,
    width: 48,
    textAlign: "center",
  },
  emojiCompact: {
    fontSize: 28,
    width: 36,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  nameCompact: {
    fontSize: 15,
  },
  species: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  catchphrase: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    fontStyle: "italic",
  },
  checkBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  checkText: {
    color: "#ffffff",
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
});
