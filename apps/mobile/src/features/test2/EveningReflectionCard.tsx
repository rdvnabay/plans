import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, TextInput, View } from "react-native";
import { MOODS } from "@/features/today/dayRituals";
import { mobileTheme, themedStyles } from "@/theme";
import { REFLECTION_TAG_OPTIONS } from "./scenarioPresets";

type EveningReflectionCardProps = {
  mood: number | undefined;
  onSelectMood: (value: number) => void;
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
  note: string;
  onChangeNote: (text: string) => void;
  dayClosed: boolean;
  savedFeedback: string | null;
  onSaveSummary: () => void;
};

export function EveningReflectionCard({
  mood,
  onSelectMood,
  selectedTags,
  onToggleTag,
  note,
  onChangeNote,
  dayClosed,
  savedFeedback,
  onSaveSummary,
}: EveningReflectionCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.iconBadge}>
          <Ionicons name="journal-outline" size={18} color={mobileTheme.colors.primaryDeep} />
        </View>
        <View style={styles.headerTextCol}>
          <Text style={styles.cardTitle}>Günün İzi & Kapanış Ritüeli</Text>
          <Text style={styles.cardSubtitle}>Zihinsel kapanış, enerji durumu ve yarına bırakılan not</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Bugün Enerjin ve Ruh Halin Nasıldı?</Text>
        <View style={styles.moodRow}>
          {MOODS.map(option => {
            const active = mood === option.value;
            return (
              <Pressable
                key={option.value}
                onPress={() => onSelectMood(option.value)}
                accessibilityRole="button"
                accessibilityLabel={`Ruh hali ${option.label}`}
                accessibilityState={{ selected: active }}
                style={[styles.moodOption, active && styles.moodOptionActive]}
              >
                <Text style={[styles.moodScore, active && styles.moodTextActive]}>{option.value}/5</Text>
                <Text style={[styles.moodLabel, active && styles.moodTextActive]}>{option.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Günü Özetleyen Etiketler (İsteğe Bağlı)</Text>
        <View style={styles.tagsWrap}>
          {REFLECTION_TAG_OPTIONS.map(tag => {
            const active = selectedTags.includes(tag);
            return (
              <Pressable
                key={tag}
                onPress={() => onToggleTag(tag)}
                accessibilityRole="button"
                accessibilityLabel={`${tag} etiketini seç`}
                accessibilityState={{ selected: active }}
                style={[styles.tagChip, active && styles.tagChipActive]}
              >
                <Ionicons
                  name={active ? "checkmark-circle" : "add-circle-outline"}
                  size={15}
                  color={active ? mobileTheme.colors.primaryDeep : mobileTheme.colors.textSecondary}
                />
                <Text style={[styles.tagText, active && styles.tagTextActive]}>{tag}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Kısa Gün Notu</Text>
        <TextInput
          value={note}
          onChangeText={onChangeNote}
          placeholder="Bugünden yarına ne taşıyorsun? (en fazla 500 karakter)"
          placeholderTextColor={mobileTheme.colors.textMuted}
          multiline
          maxLength={500}
          accessibilityLabel="Gün sonu değerlendirme notu"
          style={styles.noteInput}
        />
      </View>

      {savedFeedback && (
        <View style={styles.feedbackBanner}>
          <Ionicons name="checkmark-circle" size={16} color={mobileTheme.colors.success} />
          <Text style={styles.feedbackText}>{savedFeedback}</Text>
        </View>
      )}

      <Pressable
        onPress={onSaveSummary}
        accessibilityRole="button"
        accessibilityLabel={dayClosed ? "Gün özetini güncelle" : "Günü özetiyle kaydet ve kapat"}
        style={styles.saveButton}
      >
        <Ionicons name="checkmark-done-outline" size={18} color={mobileTheme.colors.onPrimary} />
        <Text style={styles.saveButtonText}>{dayClosed ? "Gün Özetini Güncelle" : "Günü Özetiyle Kaydet & Kapat"}</Text>
      </Pressable>
    </View>
  );
}

const styles = themedStyles(() => ({
  card: {
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.lg,
    padding: mobileTheme.spacing.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: mobileTheme.spacing.md,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTextCol: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  section: {
    gap: mobileTheme.spacing.xs,
  },
  sectionLabel: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  moodRow: {
    flexDirection: "row",
    gap: mobileTheme.spacing.xs,
  },
  moodOption: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: mobileTheme.spacing.xs,
    gap: 2,
  },
  moodOptionActive: {
    backgroundColor: mobileTheme.colors.primaryDeep,
    borderColor: mobileTheme.colors.primaryDeep,
  },
  moodScore: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  moodLabel: {
    ...mobileTheme.type.caption,
    fontWeight: "800",
    color: mobileTheme.colors.text,
  },
  moodTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  tagsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: mobileTheme.spacing.xs,
  },
  tagChip: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: mobileTheme.spacing.md,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  tagChipActive: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderColor: mobileTheme.colors.primaryDeep,
  },
  tagText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  tagTextActive: {
    color: mobileTheme.colors.primaryDeep,
    fontWeight: "700",
  },
  noteInput: {
    minHeight: 76,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    paddingHorizontal: mobileTheme.spacing.md,
    paddingVertical: mobileTheme.spacing.sm,
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    textAlignVertical: "top",
  },
  feedbackBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xs,
    backgroundColor: mobileTheme.colors.primarySoft,
    borderRadius: mobileTheme.radius.md,
    padding: mobileTheme.spacing.sm,
  },
  feedbackText: {
    flex: 1,
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.success,
  },
  saveButton: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: mobileTheme.spacing.xs,
    backgroundColor: mobileTheme.colors.primaryDeep,
    borderRadius: mobileTheme.radius.md,
    paddingHorizontal: mobileTheme.spacing.lg,
  },
  saveButtonText: {
    ...mobileTheme.type.label,
    fontWeight: "800",
    color: mobileTheme.colors.onPrimary,
  },
}));
