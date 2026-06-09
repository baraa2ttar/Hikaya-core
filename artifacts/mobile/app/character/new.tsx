import React, { useState } from "react";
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
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useQueryClient } from "@tanstack/react-query";

import {
  useCreateCharacter,
  getListCharactersQueryKey,
} from "@workspace/api-client-react";
import { useColors } from "@/hooks/useColors";

const AVATAR_EMOJIS = ["🦁", "🐘", "🦊", "🐼", "🐬", "🦋", "🐉", "🦄", "🐸", "🦜", "🐺", "🦝", "🌟", "🧙", "🤖"];
const TONE_OPTIONS = ["Warm & Encouraging", "Playful & Funny", "Wise & Thoughtful", "Adventurous & Bold", "Calm & Gentle"];

interface FormData {
  name: string;
  species: string;
  personality: string;
  catchphrase: string;
  backstory: string;
  tone: string;
  traits: string;
  avatarEmoji: string;
}

export default function NewCharacterScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mutateAsync: createCharacter, isPending } = useCreateCharacter();

  const [form, setForm] = useState<FormData>({
    name: "",
    species: "",
    personality: "",
    catchphrase: "",
    backstory: "",
    tone: TONE_OPTIONS[0] ?? "Warm & Encouraging",
    traits: "",
    avatarEmoji: "🌟",
  });

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const handleSave = async () => {
    if (!form.name.trim() || !form.species.trim() || !form.personality.trim() || !form.backstory.trim() || !form.traits.trim()) {
      Alert.alert("Missing fields", "Please fill in all required fields.");
      return;
    }
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await createCharacter({
        data: {
          name: form.name.trim(),
          species: form.species.trim(),
          personality: form.personality.trim(),
          catchphrase: form.catchphrase.trim() || undefined,
          backstory: form.backstory.trim(),
          tone: form.tone,
          traits: form.traits.trim(),
          avatarEmoji: form.avatarEmoji,
        },
      });
      await queryClient.invalidateQueries({ queryKey: getListCharactersQueryKey() });
      router.back();
    } catch {
      Alert.alert("Error", "Failed to save character. Please try again.");
    }
  };

  const update = (key: keyof FormData, val: string) => setForm((f) => ({ ...f, [key]: val }));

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
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>New Character</Text>
        <Pressable
          onPress={handleSave}
          disabled={isPending}
          style={({ pressed }) => [
            styles.saveBtn,
            { backgroundColor: colors.primary, opacity: pressed || isPending ? 0.7 : 1 },
          ]}
        >
          {isPending ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Text style={styles.saveBtnText}>Save</Text>
          )}
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottomPadding + 40 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Avatar picker */}
        <Text style={[styles.label, { color: colors.foreground }]}>Choose Avatar</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.emojiScroll}>
          {AVATAR_EMOJIS.map((emoji) => (
            <Pressable
              key={emoji}
              onPress={() => update("avatarEmoji", emoji)}
              style={[
                styles.emojiBtn,
                {
                  backgroundColor: form.avatarEmoji === emoji ? colors.primary : colors.card,
                  borderColor: form.avatarEmoji === emoji ? colors.primary : colors.border,
                },
              ]}
            >
              <Text style={styles.emojiText}>{emoji}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <Field label="Name *" placeholder="e.g. Zara the Explorer" value={form.name} onChangeText={(v) => update("name", v)} colors={colors} />
        <Field label="Species *" placeholder="e.g. Snow Leopard, Robot, Human" value={form.species} onChangeText={(v) => update("species", v)} colors={colors} />
        <Field label="Personality *" placeholder="e.g. Curious, courageous, always optimistic" value={form.personality} onChangeText={(v) => update("personality", v)} colors={colors} multiline />
        <Field label="Catchphrase" placeholder="e.g. Every problem has a solution!" value={form.catchphrase} onChangeText={(v) => update("catchphrase", v)} colors={colors} />
        <Field label="Key Traits *" placeholder="e.g. Loves science, speaks to animals, hates lying" value={form.traits} onChangeText={(v) => update("traits", v)} colors={colors} multiline />
        <Field label="Backstory *" placeholder="Give the character a rich backstory..." value={form.backstory} onChangeText={(v) => update("backstory", v)} colors={colors} multiline tall />

        <Text style={[styles.label, { color: colors.foreground }]}>Narrative Tone</Text>
        <View style={styles.toneRow}>
          {TONE_OPTIONS.map((t) => (
            <Pressable
              key={t}
              onPress={() => update("tone", t)}
              style={[
                styles.toneChip,
                {
                  backgroundColor: form.tone === t ? colors.primary : colors.card,
                  borderColor: form.tone === t ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[styles.toneText, { color: form.tone === t ? "#ffffff" : colors.foreground }]}
              >
                {t}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function Field({
  label, placeholder, value, onChangeText, colors, multiline, tall,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (v: string) => void;
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
  multiline?: boolean;
  tall?: boolean;
}) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            color: colors.foreground,
            height: tall ? 100 : multiline ? 72 : 48,
            textAlignVertical: multiline || tall ? "top" : "center",
          },
        ]}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        value={value}
        onChangeText={onChangeText}
        multiline={multiline || tall}
        numberOfLines={tall ? 4 : multiline ? 3 : 1}
      />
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
  saveBtn: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 60,
    alignItems: "center",
  },
  saveBtnText: {
    color: "#ffffff",
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  emojiScroll: {
    marginBottom: 20,
  },
  emojiBtn: {
    width: 52,
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  emojiText: {
    fontSize: 26,
  },
  fieldWrap: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 8,
  },
  input: {
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  toneRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 20,
  },
  toneChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  toneText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
});
