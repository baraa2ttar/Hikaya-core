import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  ActivityIndicator,
  Platform,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useQueryClient } from "@tanstack/react-query";
import { fetch } from "expo/fetch";

import {
  useListCharacters,
  useListMorals,
  getListEpisodesQueryKey,
} from "@workspace/api-client-react";
import { useColors } from "@/hooks/useColors";
import { CharacterCard } from "@/components/CharacterCard";
import { MoralChip } from "@/components/MoralChip";

export default function GenerateScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { characterId: qCharId } = useLocalSearchParams<{ characterId?: string }>();

  const [selectedCharId, setSelectedCharId] = useState<number | null>(
    qCharId ? parseInt(qCharId, 10) : null
  );
  const [selectedMoral, setSelectedMoral] = useState<string | null>(null);
  const [customTheme, setCustomTheme] = useState("");
  const [generating, setGenerating] = useState(false);
  const [streamedText, setStreamedText] = useState("");
  const [done, setDone] = useState(false);
  const [generatedEpisodeId, setGeneratedEpisodeId] = useState<number | null>(null);
  const scrollRef = useRef<ScrollView>(null);

  const { data: characters } = useListCharacters();
  const { data: morals } = useListMorals();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const moralsByCategory = morals?.reduce<Record<string, typeof morals>>((acc, m) => {
    if (!acc[m.category]) acc[m.category] = [];
    acc[m.category]!.push(m);
    return acc;
  }, {}) ?? {};

  const handleGenerate = async () => {
    if (!selectedCharId || !selectedMoral) {
      Alert.alert("Required", "Please select a character and a moral theme.");
      return;
    }
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setGenerating(true);
    setStreamedText("");
    setDone(false);
    setGeneratedEpisodeId(null);

    try {
      const domain = process.env.EXPO_PUBLIC_DOMAIN;
      const response = await fetch(`https://${domain}/api/episodes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          characterId: selectedCharId,
          moral: selectedMoral,
          customTheme: customTheme.trim() || null,
        }),
      });

      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done: readerDone, value } = await reader.read();
        if (readerDone) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const parsed = JSON.parse(line.slice(6));
            if (parsed.content) {
              setStreamedText((prev) => prev + parsed.content);
              scrollRef.current?.scrollToEnd({ animated: false });
            }
            if (parsed.done) {
              setDone(true);
              setGeneratedEpisodeId(parsed.episodeId ?? null);
              await queryClient.invalidateQueries({ queryKey: getListEpisodesQueryKey() });
              if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
            if (parsed.error) {
              throw new Error(parsed.error);
            }
          } catch (e) {
            if (e instanceof SyntaxError) continue;
            throw e;
          }
        }
      }
    } catch (err) {
      Alert.alert("Generation failed", "Something went wrong. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const handleViewEpisode = () => {
    if (generatedEpisodeId) {
      router.replace(`/episode/${generatedEpisodeId}`);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View
        style={[
          styles.header,
          { paddingTop: topPadding + 12, borderBottomColor: colors.border, backgroundColor: colors.background },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="x" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Generate Episode</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* Show stream while generating */}
      {(generating || streamedText) ? (
        <View style={{ flex: 1 }}>
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={[styles.streamContent, { paddingBottom: bottomPadding + 100 }]}
            showsVerticalScrollIndicator={false}
          >
            {generating && !streamedText && (
              <View style={styles.generatingHint}>
                <ActivityIndicator color={colors.primary} />
                <Text style={[styles.generatingText, { color: colors.mutedForeground }]}>
                  Crafting your story...
                </Text>
              </View>
            )}
            {streamedText && (
              <Text style={[styles.scriptText, { color: colors.foreground }]}>
                {streamedText}
                {generating && <Text style={{ color: colors.primary }}>▌</Text>}
              </Text>
            )}
          </ScrollView>
          {done && (
            <View style={[styles.doneBar, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: bottomPadding + 12 }]}>
              <Pressable
                onPress={handleViewEpisode}
                style={({ pressed }) => [
                  styles.viewBtn,
                  { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
                ]}
              >
                <Feather name="book-open" size={18} color="#ffffff" />
                <Text style={styles.viewBtnText}>View Episode</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setStreamedText("");
                  setDone(false);
                }}
                style={({ pressed }) => [
                  styles.newBtn,
                  { borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <Text style={[styles.newBtnText, { color: colors.foreground }]}>Generate Another</Text>
              </Pressable>
            </View>
          )}
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: bottomPadding + 40 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Characters */}
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Select Character</Text>
          {!characters || characters.length === 0 ? (
            <View style={[styles.noCharsWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="users" size={28} color={colors.mutedForeground} />
              <Text style={[styles.noCharsText, { color: colors.mutedForeground }]}>
                No characters in the registry yet.
              </Text>
              <Pressable onPress={() => router.replace("/character/new")} style={[styles.addCharBtn, { borderColor: colors.primary }]}>
                <Text style={[styles.addCharText, { color: colors.primary }]}>Add a Character</Text>
              </Pressable>
            </View>
          ) : (
            characters.map((char) => (
              <CharacterCard
                key={char.id}
                character={char}
                onPress={() => setSelectedCharId(char.id)}
                selected={selectedCharId === char.id}
              />
            ))
          )}

          {/* Morals */}
          <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 24 }]}>
            Choose Moral / Theme
          </Text>
          {Object.entries(moralsByCategory).map(([category, items]) => (
            <View key={category} style={styles.categoryWrap}>
              <Text style={[styles.categoryLabel, { color: colors.mutedForeground }]}>{category}</Text>
              <View style={styles.chipsRow}>
                {items.map((m) => (
                  <MoralChip
                    key={m.id}
                    id={m.id}
                    label={m.label}
                    category={m.category}
                    selected={selectedMoral === m.label}
                    onPress={() => setSelectedMoral(m.label)}
                  />
                ))}
              </View>
            </View>
          ))}

          {/* Custom theme */}
          <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 24 }]}>
            Custom Theme / Setting (optional)
          </Text>
          <TextInput
            style={[
              styles.customInput,
              { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground },
            ]}
            placeholder="e.g. A space adventure on the moon..."
            placeholderTextColor={colors.mutedForeground}
            value={customTheme}
            onChangeText={setCustomTheme}
            multiline
            numberOfLines={2}
          />

          <Pressable
            onPress={handleGenerate}
            disabled={!selectedCharId || !selectedMoral}
            style={({ pressed }) => [
              styles.genBtn,
              {
                backgroundColor:
                  !selectedCharId || !selectedMoral ? colors.muted : colors.primary,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Feather name="zap" size={20} color={!selectedCharId || !selectedMoral ? colors.mutedForeground : "#ffffff"} />
            <Text
              style={[
                styles.genBtnText,
                { color: !selectedCharId || !selectedMoral ? colors.mutedForeground : "#ffffff" },
              ]}
            >
              Generate Story
            </Text>
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 12,
  },
  categoryWrap: {
    marginBottom: 12,
  },
  categoryLabel: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -4,
  },
  customInput: {
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    marginBottom: 24,
    textAlignVertical: "top",
    height: 72,
  },
  genBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
    marginBottom: 20,
  },
  genBtnText: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  noCharsWrap: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 24,
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  noCharsText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  addCharBtn: {
    borderWidth: 1.5,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  addCharText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  streamContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  generatingHint: {
    alignItems: "center",
    paddingTop: 60,
    gap: 12,
  },
  generatingText: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
  },
  scriptText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 26,
  },
  doneBar: {
    padding: 20,
    borderTopWidth: 1,
    gap: 10,
  },
  viewBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  viewBtnText: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  newBtn: {
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  newBtnText: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
});
