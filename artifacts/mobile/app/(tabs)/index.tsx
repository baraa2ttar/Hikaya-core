import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useListCharacters, useListEpisodes } from "@workspace/api-client-react";
import { useColors } from "@/hooks/useColors";
import { EpisodeCard } from "@/components/EpisodeCard";

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data: characters } = useListCharacters();
  const { data: episodes } = useListEpisodes();

  const recentEpisodes = episodes?.slice(0, 5) ?? [];
  const totalEpisodes = episodes?.length ?? 0;
  const totalCharacters = characters?.length ?? 0;

  const handleGenerate = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/generate");
  };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.container,
        { paddingTop: topPadding + 16, paddingBottom: bottomPadding + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.appName, { color: colors.primary }]}>HikayaCore</Text>
          <Text style={[styles.tagline, { color: colors.mutedForeground }]}>
            Infinite stories. Endless lessons.
          </Text>
        </View>
        <Pressable
          onPress={handleGenerate}
          style={({ pressed }) => [
            styles.generateBtn,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Feather name="zap" size={18} color="#ffffff" />
          <Text style={styles.generateBtnText}>Generate</Text>
        </Pressable>
      </View>

      {/* Hero image */}
      <View style={[styles.heroCard, { backgroundColor: colors.secondary }]}>
        <Image
          source={require("@/assets/images/story_hero.png")}
          style={styles.heroImage}
          resizeMode="cover"
        />
        <View style={[styles.heroOverlay, { backgroundColor: colors.primary + "cc" }]}>
          <Text style={styles.heroTitle}>Ready for a new adventure?</Text>
          <Text style={styles.heroSub}>Pick a character, choose a lesson, and let the magic begin.</Text>
        </View>
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.statNum, { color: colors.primary }]}>{totalCharacters}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Characters</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.statNum, { color: colors.accent }]}>{totalEpisodes}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Episodes</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.statNum, { color: colors.teal }]}>∞</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Stories</Text>
        </View>
      </View>

      {/* Recent episodes */}
      {recentEpisodes.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Episodes</Text>
            <Pressable onPress={() => router.push("/(tabs)/episodes")}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
            </Pressable>
          </View>
          {recentEpisodes.map((ep) => (
            <EpisodeCard
              key={ep.id}
              episode={ep}
              onPress={() => router.push(`/episode/${ep.id}`)}
            />
          ))}
        </View>
      )}

      {/* Empty state */}
      {totalEpisodes === 0 && (
        <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="book-open" size={40} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No episodes yet</Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            {totalCharacters === 0
              ? "Add a character to the registry first, then generate your first episode."
              : "Tap Generate to create your first story episode."}
          </Text>
          <Pressable
            onPress={totalCharacters === 0 ? () => router.push("/(tabs)/characters") : handleGenerate}
            style={({ pressed }) => [
              styles.emptyBtn,
              { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Text style={styles.emptyBtnText}>
              {totalCharacters === 0 ? "Add Characters" : "Generate Episode"}
            </Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  appName: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  generateBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
  },
  generateBtnText: {
    color: "#ffffff",
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  heroCard: {
    borderRadius: 20,
    overflow: "hidden",
    height: 200,
    marginBottom: 20,
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
  },
  heroTitle: {
    color: "#ffffff",
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  heroSub: {
    color: "#ffffffcc",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 28,
  },
  statCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 14,
    alignItems: "center",
  },
  statNum: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
  seeAll: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  emptyState: {
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 32,
    alignItems: "center",
    gap: 10,
    marginTop: 10,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
  emptyBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    marginTop: 8,
  },
  emptyBtnText: {
    color: "#ffffff",
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
});
