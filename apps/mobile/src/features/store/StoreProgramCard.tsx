import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { StoreProgramCover } from "@/features/store/StoreProgramCover";
import type { StoreProgram } from "@/features/store/storeCatalog";
import { mobileTheme, themedStyles } from "@/theme";

type StoreProgramCardProps = {
  program: StoreProgram;
  isAdded: boolean;
  isPending?: boolean;
  onOpenDetail: (program: StoreProgram) => void;
  onToggleAdd: (program: StoreProgram) => void;
};

/** Keşfet program kartı: detay açma alanı ile plan ekleme düğmesi erişilebilirlik için kardeş öğelerdir. */
export function StoreProgramCard({
  program,
  isAdded,
  isPending = false,
  onOpenDetail,
  onToggleAdd,
}: StoreProgramCardProps) {
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${program.title} programı ayrıntılarını aç`}
        accessibilityHint={`${program.category}, ${program.level}, ${program.durationDetailLabel}`}
        onPress={() => onOpenDetail(program)}
        style={({ pressed }) => [pressed && styles.cardPressed]}
      >
        <StoreProgramCover program={program} />

        <View style={styles.body}>
          <View style={styles.metaRow}>
            <Text style={styles.metaText}>{program.levelBadge}</Text>
            <Text style={styles.durationText}>{program.durationLabel}</Text>
          </View>

          <Text style={styles.title}>{program.title}</Text>
          <Text style={styles.description}>{program.description}</Text>
        </View>
      </Pressable>

      <View style={styles.footer}>
        <View style={styles.facts}>
          <View style={styles.factItem}>
            <Ionicons name="calendar-outline" size={14} color={mobileTheme.colors.textMuted} />
            <Text style={styles.factText}>{program.frequencyLabel}</Text>
          </View>
          <View style={styles.factItem}>
            <Ionicons name="time-outline" size={14} color={mobileTheme.colors.textMuted} />
            <Text style={styles.factText}>{program.sessionDurationLabel}</Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isAdded ? `${program.title} planından çıkar` : `${program.title} planıma ekle`}
          accessibilityState={{ selected: isAdded, disabled: isPending }}
          disabled={isPending}
          onPress={() => onToggleAdd(program)}
          style={({ pressed }) => [
            styles.addButton,
            isAdded && styles.addButtonAdded,
            pressed && styles.buttonPressed,
            isPending && styles.buttonDisabled,
          ]}
        >
          <Ionicons
            name={isAdded ? "checkmark" : "add"}
            size={15}
            color={isAdded ? mobileTheme.colors.onPrimary : mobileTheme.colors.primaryDeep}
          />
          <Text style={[styles.addButtonText, isAdded && styles.addButtonTextAdded]}>
            {isAdded ? "Planına eklendi" : "Planıma ekle"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  card: {
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    overflow: "hidden",
    ...mobileTheme.shadow.card,
  },
  cardPressed: {
    opacity: 0.92,
  },
  body: {
    paddingHorizontal: mobileTheme.spacing.md,
    paddingTop: mobileTheme.spacing.md,
    paddingBottom: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    gap: mobileTheme.spacing.xs + mobileTheme.spacing.xxs,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
  },
  metaText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textMuted,
    flexShrink: 1,
  },
  durationText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  title: {
    ...mobileTheme.type.subheading,
    color: mobileTheme.colors.text,
  },
  description: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  footer: {
    marginHorizontal: mobileTheme.spacing.md,
    paddingTop: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    paddingBottom: mobileTheme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm,
  },
  facts: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
  },
  factItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xs,
  },
  factText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  addButton: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: mobileTheme.spacing.xs,
    paddingHorizontal: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    paddingVertical: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  addButtonAdded: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  addButtonText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
  },
  addButtonTextAdded: {
    color: mobileTheme.colors.onPrimary,
  },
  buttonPressed: {
    opacity: 0.82,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
}));
