import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { EXAM_DEFINITIONS, EXAM_KINDS, type ExamKind } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";

type ExamPickerProps = {
  selected: readonly ExamKind[];
  onToggle: (kind: ExamKind) => void;
};

/** Hazırlanılan sınavların çoklu seçimi; seçilmeyen sınavlar ekranda hiç görünmez. */
export function ExamPicker({ selected, onToggle }: ExamPickerProps) {
  return (
    <View style={styles.list}>
      {EXAM_KINDS.map(kind => {
        const definition = EXAM_DEFINITIONS[kind];
        const isSelected = selected.includes(kind);
        return (
          <Pressable
            key={kind}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isSelected }}
            accessibilityLabel={`${definition.label}, ${definition.title}`}
            accessibilityHint={definition.audience}
            onPress={() => onToggle(kind)}
            style={({ pressed }) => [styles.option, isSelected && styles.optionSelected, pressed && styles.pressed]}
          >
            <View style={[styles.badge, isSelected && styles.badgeSelected]}>
              <Text style={[styles.badgeText, isSelected && styles.badgeTextSelected]}>{definition.label}</Text>
            </View>
            <View style={styles.copy}>
              <Text style={styles.title}>{definition.title}</Text>
              <Text style={styles.subtitle}>{definition.audience}</Text>
            </View>
            <Ionicons
              name={isSelected ? "checkmark-circle" : "ellipse-outline"}
              size={26}
              color={isSelected ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = themedStyles(() => ({
  list: { gap: 10 },
  option: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  optionSelected: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  pressed: { opacity: 0.8 },
  badge: {
    width: 56,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  badgeSelected: { backgroundColor: mobileTheme.colors.primary },
  badgeText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  badgeTextSelected: { color: mobileTheme.colors.onPrimary },
  copy: { flex: 1, gap: 2 },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  subtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));
