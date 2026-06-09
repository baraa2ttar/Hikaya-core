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
  useGetEpisode,
  useDeleteEpisode,
  getListEpisodesQueryKey,
} from "@workspace/api-client-react";
import { useColors } from "@/hooks/useColors";

export default function EpisodeDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [deleting, setDeleting] = useState(false);

  const epId = parseInt(id ?? "0", 10);
  const { data: episode, isLoading } = useGetEpisode(epId);
  const { mutateAsync: deleteEpisode } = useDeleteEpisode();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const handleDelete = () => {
    Alert.alert(
      "Delete Episode",
      "Remove this episode permanently?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            setDeleting(true);
            try {
              await deleteEpisode({ id: epId });
              await queryClient.invalidateQueries({ queryKey: getListEpisodesQueryKey() });
              router.back();
            } catch {
              Alert.alert("Error", "Failed to delete episode.");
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

  if (!episode) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <Text style={{ color: colors.mutedForeground }}>Episode not found</Text>
      </View>
    );
  }

  const date = new Date(episode.createdAt).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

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
          Episode {episode.episodeNumber}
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
        {/* Meta */}
        <View style={[styles.metaCard, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
          <View style={styles.metaRow}>
            <View style={[styles.epBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.epText}>EP {episode.episodeNumber}</Text>
            </View>
            <View style={styles.metaInfo}>
              <Text style={[styles.character, { color: colors.primary }]}>{episode.characterName}</Text>
              <Text style={[styles.date, { color: colors.mutedForeground }]}>{date}</Text>
            </View>
          </View>
          <View style={[styles.moralBadge, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="heart" size={14} color={colors.accent} />
            <Text style={[styles.moralText, { color: colors.foreground }]}>{episode.moral}</Text>
          </View>
        </View>

        {/* Title */}
        <Text style={[styles.title, { color: colors.foreground }]}>{episode.title}</Text>

        {/* Script */}
        <View style={[styles.scriptCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.script, { color: colors.foreground }]}>{episode.script}</Text>
        </View>

        {/* Generate another */}
        <Pressable
          onPress={() => router.push(`/generate?characterId=${episode.characterId}`)}
          style={({ pressed }) => [
            styles.moreBtn,
            { borderColor: colors.primary, opacity: pressed ? 0.75 : 1 },
          ]}
        >
          <Feather name="zap" size={16} color={colors.primary} />
          <Text style={[styles.moreBtnText, { color: colors.primary }]}>Generate Another Episode</Text>
        </Pressable>
      </ScrollView>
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
  metaCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
    marginBottom: 16,
    gap: 12,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  epBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  epText: {
    color: "#ffffff",
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  metaInfo: {
    flex: 1,
  },
  character: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  date: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  moralBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
    alignSelf: "flex-start",
  },
  moralText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  title: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    lineHeight: 30,
    marginBottom: 16,
  },
  scriptCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 18,
    marginBottom: 20,
  },
  script: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 26,
  },
  moreBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    marginBottom: 10,
  },
  moreBtnText: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
});
