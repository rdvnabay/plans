import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, TextInput, View } from "react-native";
import { MOODS } from "@/features/today/dayRituals";
import { mobileTheme, themedStyles } from "@/theme";

type EveningReflectionCardProps = {
  mood: number | undefined;
  onSelectMood: (value: number) => void;
  note: string;
  onChangeNote: (text: string) => void;
  dayClosed: boolean;
  savedFeedback: string | null;
  onSaveSummary: () => void;
};

export function EveningReflectionCard({
  mood,
  onSelectMood,
  note,
  onChangeNote,
  dayClosed,
  savedFeedback,
  onSaveSummary,
}: EveningReflectionCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.iconCircle}>
          <Ionicons name="journal-outline" size={18} color={mobileTheme.colors.primaryDeep} />
        </View>
        <View style={styles.headerTexts}>
          <Text style={styles.title}>Günün İzi & Kapanış</Text>
          <Text style={styles.subtitle}>Zihinsel kapanış ve günün kısa notu</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Bugün Enerjin Nasıldı?</Text>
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
                <Text style={[styles.moodScore, active && styles.moodTextActive]}>{option.value}</Text>
                <Text style={[styles.moodLabel, active && styles.moodTextActive]}>{option.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Günün Notu (İsteğe Bağlı)</Text>
        <TextInput
          value={note}
          onChangeText={onChangeNote}
          placeholder="Bugünden aklında kalan bir cümle..."
          placeholderTextColor={mobileTheme.colors.textMuted}
          maxLength={300}
          multiline
          style={styles.noteInput}
        />
      </View>

      {savedFeedback && (
        <View style={styles.feedbackBanner}>
          <Ionicons name="checkmark-circle" size={18} color={mobileTheme.colors.success} />
          <Text style={styles.feedbackText}>{savedFeedback}</Text>
        </View>
      )}

      <Pressable
        onPress={onSaveSummary}
        accessibilityRole="button"
        accessibilityLabel={dayClosed ? "Günün özetini güncelle" : "Günü tamamla ve kapat"}
        style={styles.saveButton}
      >
        <Ionicons name={dayClosed ? "checkmark-done" : "moon"} size={18} color={mobileTheme.colors.surface} />
        <Text style={styles.saveButtonText}>{dayClosed ? "Günü Güncelle" : "Günü Tamamla & Kapat"}</Text>
      </Pressable>
    </View>
  );
}

const styles = themedStyles(() => ({
  card: {
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.lg,
    padding: mobileTheme.spacing.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: mobileTheme.spacing.md,
    ...mobileTheme.shadow.card,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTexts: {
    flex: 1,
  },
  title: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  subtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    marginTop: 2,
  },
  section: {
    gap: mobileTheme.spacing.xs,
  },
  sectionLabel: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
    letterSpacing: 0.5,
  },
  moodRow: {
    flexDirection: "row",
    gap: mobileTheme.spacing.xs,
  },
  moodOption: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    paddingVertical: mobileTheme.spacing.xs,
  },
  moodOptionActive: {
    backgroundColor: mobileTheme.colors.primaryDeep,
    borderColor: mobileTheme.colors.primaryDeep,
  },
  moodScore: {
    ...mobileTheme.type.body,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  moodLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    marginTop: 2,
  },
  moodTextActive: {
    color: mobileTheme.colors.surface,
  },
  noteInput: {
    ...mobileTheme.type.body,
    color: mobileTheme.colors.text,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: mobileTheme.radius.md,
    padding: mobileTheme.spacing.sm,
    minHeight: 72,
    textAlignVertical: "top",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  feedbackBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xs,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    padding: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.md,
  },
  feedbackText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
    fontWeight: "600",
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: mobileTheme.spacing.xs,
    backgroundColor: mobileTheme.colors.primaryDeep,
    borderRadius: mobileTheme.radius.md,
    minHeight: mobileTheme.touchTarget.min,
    paddingHorizontal: mobileTheme.spacing.md,
  },
  saveButtonText: {
    ...mobileTheme.type.body,
    fontWeight: "700",
    color: mobileTheme.colors.surface,
  },
}));
