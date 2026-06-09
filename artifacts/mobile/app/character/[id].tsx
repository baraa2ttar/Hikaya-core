import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useQueryClient } from "@tanstack/react-query";

import {
  useGetCharacter,
  useDeleteCharacter,
  useListEpisodes,
  getListCharactersQueryKey,
  getListEpisodesQueryKey,
} from "@workspace/api-client-react";
import { useColors } from "@/hooks/useColors";
import { EpisodeCard } from "@/components/EpisodeCard";

export default function CharacterDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [deleting, setDeleting] = useState(false);

  const charId = parseInt(id ?? "0", 10);
  const { data: character, isLoading } = useGetCharacter(charId);
  const { data: episodes } = useListEpisodes({ characterId: charId });
  const { mutateAsync: deleteCharacter } = useDeleteCharacter();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const handleDelete = () => {
    Alert.alert(
      "Delete Character",
      `Remove ${character?.name ?? "this character"} from the registry?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            setDeleting(true);
            try {
              await deleteCharacter({ id: charId });
              await queryClient.invalidateQueries({ queryKey: getListCharactersQueryKey() });
              await queryClient.invalidateQueries({ queryKey: getListEpisodesQueryKey() });
              router.back();
            } catch {
              Alert.alert("Error", "Failed to delete character.");
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!character) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <Text style={{ color: colors.mutedForeground }}>Character not found</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View
        style={[
          styles.header,
          { paddingTop: topPadding + 12, borderBottomColor: colors.border, backgroundColor: colors.background },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]} numberOfLines={1}>
          {character.name}
        </Text>
        <Pressable onPress={handleDelete} disabled={deleting} style={styles.deleteBtn}>
          {deleting ? (
            <ActivityIndicator size="small" color={colors.destructive} />
          ) : (
            <Feather name="trash-2" size={20} color={colors.destructive} />
          )}
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottomPadding + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar & name */}
        <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={styles.avatar}>{character.avatarEmoji}</Text>
          <Text style={[styles.name, { color: colors.foreground }]}>{character.name}</Text>
          <Text style={[styles.species, { color: colors.mutedForeground }]}>{character.species}</Text>
          {character.catchphrase && (
            <View style={[styles.catchphraseWrap, { backgroundColor: colors.secondary }]}>
              <Text style={[styles.catchphrase, { color: colors.primary }]}>
                "{character.catchphrase}"
              </Text>
            </View>
          )}
        </View>

        {/* Tone badge */}
        <View style={[styles.toneBadge, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
          <Text style={[styles.toneLabel, { color: colors.mutedForeground }]}>Narrative Tone</Text>
          <Text style={[styles.toneValue, { color: colors.primary }]}>{character.tone}</Text>
        </View>

        <InfoSection title="Personality" value={character.personality} colors={colors} />
        <InfoSection title="Key Traits" value={character.traits} colors={colors} />
        <InfoSection title="Backstory" value={character.backstory} colors={colors} />

        {/* Generate button */}
        <Pressable
          onPress={() => router.push(`/generate?characterId=${character.id}`)}
          style={({ pressed }) => [
            styles.generateBtn,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Feather name="zap" size={18} color="#ffffff" />
          <Text style={styles.generateBtnText}>Generate Episode</Text>
        </Pressable>

        {/* Episodes */}
        {episodes && episodes.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {episodes.length} Episode{episodes.length !== 1 ? "s" : ""}
            </Text>
            {episodes.map((ep) => (
              <EpisodeCard
                key={ep.id}
                episode={ep}
                onPress={() => router.push(`/episode/${ep.id}`)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function InfoSection({ title, value, colors }: { title: string; value: string; colors: ReturnType<typeof import("@/hooks/useColors").useColors> }) {
  return (
    <View style={styles.infoSection}>
      <Text style={[styles.infoTitle, { color: colors.mutedForeground }]}>{title}</Text>
      <Text style={[styles.infoValue, { color: colors.foreground }]}>{value}</Text>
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
    flex: 1,
    textAlign: "center",
  },
  deleteBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  profileCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 24,
    alignItems: "center",
    marginBottom: 12,
  },
  avatar: {
    fontSize: 56,
    marginBottom: 8,
  },
  name: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
  },
  species: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    marginTop: 4,
  },
  catchphraseWrap: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  catchphrase: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    fontStyle: "italic",
  },
  toneBadge: {
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  toneLabel: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  toneValue: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  infoSection: {
    marginBottom: 16,
  },
  infoTitle: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  infoValue: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  generateBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    marginBottom: 24,
    marginTop: 8,
  },
  generateBtnText: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 12,
  },
});
