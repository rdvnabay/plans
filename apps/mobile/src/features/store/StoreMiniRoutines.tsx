import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { StoreSectionHeader } from "@/features/store/StoreSectionHeader";
import { resolveStoreTone, STORE_MINI_ROUTINES, type StoreMiniRoutine } from "@/features/store/storeCatalog";
import { mobileTheme, themedStyles } from "@/theme";

type StoreMiniRoutinesProps = {
  addedIds: ReadonlySet<string>;
  pendingIds: ReadonlySet<string>;
  onToggleRoutine: (routine: StoreMiniRoutine) => void;
  onGoToToday: () => void;
};

/** "Küçük adımlarla başla" bölümü: bugünün gün içi planına tek dokunuşla eklenebilen kısa rutinler. */
export function StoreMiniRoutines({ addedIds, pendingIds, onToggleRoutine, onGoToToday }: StoreMiniRoutinesProps) {
  return (
    <View style={styles.section}>
      <StoreSectionHeader
        title="Küçük adımlarla başla"
        subtitle="Kısa ve sürdürülebilir rutin önerileri. Dokunarak bugüne ekleyebilirsin."
        actionLabel="Akışa git →"
        onAction={onGoToToday}
      />

      <View style={styles.list}>
        {STORE_MINI_ROUTINES.map(routine => {
          const isAdded = addedIds.has(routine.id);
          const isPending = pendingIds.has(routine.id);
          const tone = resolveStoreTone(routine.tone);

          return (
            <Pressable
              key={routine.id}
              accessibilityRole="button"
              accessibilityLabel={
                isAdded ? `${routine.title} bugünkü plandan kaldır` : `${routine.title} bugünkü plana ekle`
              }
              accessibilityState={{ selected: isAdded, disabled: isPending }}
              disabled={isPending}
              onPress={() => onToggleRoutine(routine)}
              style={({ pressed }) => [
                styles.item,
                isAdded && styles.itemAdded,
                pressed && styles.pressed,
                isPending && styles.itemDisabled,
              ]}
            >
              <View style={[styles.iconBox, { backgroundColor: tone.tint }]}>
                <Ionicons name={routine.icon} size={20} color={tone.color} />
              </View>

              <View style={styles.copy}>
                <Text style={styles.title}>{routine.title}</Text>
                <Text style={styles.subtitleText}>{routine.subtitle}</Text>
              </View>

              <View style={[styles.statusBadge, isAdded && styles.statusBadgeAdded]}>
                <Ionicons
                  name={isAdded ? "checkmark" : "add"}
                  size={18}
                  color={isAdded ? mobileTheme.colors.onPrimary : mobileTheme.colors.primaryDeep}
                />
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  section: {
    gap: mobileTheme.spacing.md,
  },
  list: {
    gap: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
  },
  item: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    padding: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  itemAdded: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  copy: {
    flex: 1,
    gap: mobileTheme.spacing.xxs,
  },
  title: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  subtitleText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  statusBadge: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  statusBadgeAdded: {
    backgroundColor: mobileTheme.colors.primary,
  },
  pressed: {
    opacity: 0.84,
  },
  itemDisabled: {
    opacity: 0.5,
  },
}));
