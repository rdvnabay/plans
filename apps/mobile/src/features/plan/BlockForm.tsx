import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import {
  findOverlappingBlock,
  formatClock,
  formatDuration,
  parseClock,
  type PlanBlock,
} from "@personalhub/shared";
import { Chip } from "@/components/ui/Chip";
import { TimeStepper } from "@/components/ui/TimeStepper";
import { mobileTheme } from "@/theme";

const durationOptions = [15, 30, 45, 60, 90, 120] as const;

export type BlockDraft = Omit<PlanBlock, "id">;

type BlockFormProps = {
  /** Gün içindeki dakika. */
  initialStart: number;
  initialDuration?: number;
  initialTitle?: string;
  initialCategory?: string;
  categories: readonly string[];
  existingBlocks: readonly PlanBlock[];
  /** Düzenlenen bloğun kimliği (çakışma kontrolünde hariç tutulur). */
  editingId?: string;
  submitLabel: string;
  autoFocus?: boolean;
  onSubmit: (draft: BlockDraft) => void;
  onDelete?: () => void;
};

export function BlockForm({
  initialStart,
  initialDuration = 30,
  initialTitle = "",
  initialCategory = "Genel",
  categories,
  existingBlocks,
  editingId,
  submitLabel,
  autoFocus = false,
  onSubmit,
  onDelete,
}: BlockFormProps) {
  const [title, setTitle] = useState(initialTitle);
  const [start, setStart] = useState(initialStart);
  const [duration, setDuration] = useState(initialDuration);
  const [category, setCategory] = useState(initialCategory);
  const [submitted, setSubmitted] = useState(false);

  const end = Math.min(start + duration, 24 * 60 - 1);
  const overlap = findOverlappingBlock(existingBlocks, start, end, editingId);
  const titleMissing = title.trim().length === 0;
  const categoryOptions = categories.includes(category) ? categories : [category, ...categories];

  const submit = () => {
    setSubmitted(true);
    if (titleMissing || overlap) return;
    onSubmit({ title: title.trim(), start: formatClock(start), end: formatClock(end), category });
  };

  return (
    <View style={styles.form}>
      <View style={styles.field}>
        <Text nativeID="block-title-label" style={styles.label}>
          Ne yapacaksın?
        </Text>
        <TextInput
          accessibilityLabelledBy="block-title-label"
          accessibilityLabel="Ne yapacaksın?"
          value={title}
          onChangeText={setTitle}
          autoFocus={autoFocus}
          placeholder="Örn. Paragraf çalış, 20 sayfa oku"
          placeholderTextColor={mobileTheme.colors.textMuted}
          returnKeyType="done"
          onSubmitEditing={submit}
          style={[styles.input, submitted && titleMissing && styles.inputError]}
        />
        {submitted && titleMissing ? <Text style={styles.error}>Kısa bir başlık yaz.</Text> : null}
      </View>

      <TimeStepper label="Başlangıç" value={start} onChange={setStart} />

      <View style={styles.field}>
        <Text style={styles.label}>Süre</Text>
        <View style={styles.chips}>
          {durationOptions.map(option => (
            <Chip
              key={option}
              label={formatDuration(option)}
              selected={duration === option}
              onPress={() => setDuration(option)}
            />
          ))}
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Alan</Text>
        <View style={styles.chips}>
          {categoryOptions.map(option => (
            <Chip key={option} label={option} selected={category === option} onPress={() => setCategory(option)} />
          ))}
        </View>
      </View>

      <View style={styles.summary} accessibilityLiveRegion="polite">
        <Text style={styles.summaryText}>
          {formatClock(start)} – {formatClock(end)} · {formatDuration(end - start)}
        </Text>
        {overlap ? (
          <Text style={styles.error}>
            “{overlap.title}” ({overlap.start}–{overlap.end}) ile çakışıyor. Saati değiştir.
          </Text>
        ) : null}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={submit}
        style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
      >
        <Text style={styles.primaryText}>{submitLabel}</Text>
      </Pressable>
      {onDelete ? (
        <Pressable accessibilityRole="button" onPress={onDelete} style={styles.secondary}>
          <Text style={styles.deleteText}>Bloğu sil</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Kayıtlı bir bloğun süresini (dakika) form başlangıç değeri olarak döndürür. */
export function getInitialDuration(block: Pick<PlanBlock, "start" | "end">): number {
  const start = parseClock(block.start) ?? 0;
  const end = parseClock(block.end) ?? start + 30;
  return Math.max(15, end - start);
}

const styles = StyleSheet.create({
  form: { gap: 18 },
  field: { gap: 8 },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  input: {
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    color: mobileTheme.colors.text,
    ...mobileTheme.type.body,
  },
  inputError: { borderColor: mobileTheme.colors.danger },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  summary: { gap: 4 },
  summaryText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  error: { ...mobileTheme.type.caption, color: mobileTheme.colors.danger },
  primary: {
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primary,
  },
  primaryText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.onPrimary },
  pressed: { opacity: 0.85 },
  secondary: { minHeight: mobileTheme.touchTarget.min, alignItems: "center", justifyContent: "center" },
  deleteText: { ...mobileTheme.type.label, color: mobileTheme.colors.danger },
});
