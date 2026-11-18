import { Pressable, Text, View } from "react-native";
import { normalizeWeekdays, type Weekday } from "@personalhub/shared";
import { WEEKDAY_ITEMS } from "@/components/ui/programScheduleHelpers";
import { ProgramTimePickerBlock } from "@/components/ui/ProgramTimePickerBlock";
import { mobileTheme, themedStyles } from "@/theme";

export {
  applyScheduleToProgramDraft,
  buildProgramScheduleState,
  type ProgramScheduleInput,
} from "@/components/ui/programScheduleHelpers";

type ProgramScheduleSectionProps = {
  weekdays: readonly Weekday[];
  recommendedDaysPerWeek: number;
  isTimed: boolean;
  startMinutes: number;
  durationMinutes: number;
  onChangeWeekdays: (weekdays: Weekday[]) => void;
  onToggleTimed: (isTimed: boolean) => void;
  onChangeStartMinutes: (minutes: number) => void;
};

/** Program detay panelinde haftalık gün seçimi ve isteğe bağlı başlangıç saati ayarlayıcısı. */
export function ProgramScheduleSection({
  weekdays,
  recommendedDaysPerWeek,
  isTimed,
  startMinutes,
  durationMinutes,
  onChangeWeekdays,
  onToggleTimed,
  onChangeStartMinutes,
}: ProgramScheduleSectionProps) {
  const recommendedText =
    recommendedDaysPerWeek >= 7 ? "Önerilen: her gün" : `Önerilen: haftada ${recommendedDaysPerWeek} gün`;

  const handleToggleDay = (day: Weekday) => {
    const isSelected = weekdays.includes(day);
    if (isSelected) {
      if (weekdays.length <= 1) return;
      onChangeWeekdays(normalizeWeekdays(weekdays.filter(item => item !== day)));
    } else {
      onChangeWeekdays(normalizeWeekdays([...weekdays, day]));
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.block}>
        <View style={styles.headerRow}>
          <Text style={styles.blockTitle}>Hangi günler?</Text>
          <Text style={styles.hintText}>{`${weekdays.length} gün seçili · ${recommendedText}`}</Text>
        </View>

        <View style={styles.daysRow}>
          {WEEKDAY_ITEMS.map(item => {
            const selected = weekdays.includes(item.day);
            const isOnlySelected = selected && weekdays.length === 1;
            return (
              <Pressable
                key={item.day}
                accessibilityRole="checkbox"
                accessibilityLabel={item.full}
                accessibilityState={{ checked: selected, disabled: isOnlySelected }}
                onPress={() => handleToggleDay(item.day)}
                style={({ pressed }) => [styles.dayBtn, selected && styles.dayBtnSelected, pressed && styles.pressed]}
              >
                <Text textBreakStrategy="simple" style={[styles.dayText, selected && styles.dayTextSelected]}>
                  {item.short}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.block}>
        <View style={styles.headerRow}>
          <Text style={styles.blockTitle}>Saat (isteğe bağlı)</Text>
          <View style={styles.modePills}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Gün içinde, saatsiz"
              accessibilityState={{ selected: !isTimed }}
              hitSlop={{ top: 6, bottom: 6 }}
              onPress={() => onToggleTimed(false)}
              style={({ pressed }) => [styles.modePill, !isTimed && styles.modePillSelected, pressed && styles.pressed]}
            >
              <Text textBreakStrategy="simple" style={[styles.modePillText, !isTimed && styles.modePillTextSelected]}>
                Gün içinde
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Saat belirle"
              accessibilityState={{ selected: isTimed }}
              hitSlop={{ top: 6, bottom: 6 }}
              onPress={() => onToggleTimed(true)}
              style={({ pressed }) => [styles.modePill, isTimed && styles.modePillSelected, pressed && styles.pressed]}
            >
              <Text textBreakStrategy="simple" style={[styles.modePillText, isTimed && styles.modePillTextSelected]}>
                Saat belirle
              </Text>
            </Pressable>
          </View>
        </View>

        {isTimed ? (
          <ProgramTimePickerBlock
            startMinutes={startMinutes}
            durationMinutes={durationMinutes}
            onChangeStartMinutes={onChangeStartMinutes}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: { gap: mobileTheme.spacing.md, paddingTop: mobileTheme.spacing.xs },
  block: { gap: mobileTheme.spacing.sm },
  headerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.xs,
  },
  blockTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  hintText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, fontVariant: ["tabular-nums"] },
  daysRow: { flexDirection: "row", gap: mobileTheme.spacing.xs },
  dayBtn: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  dayBtnSelected: { backgroundColor: mobileTheme.colors.primary, borderColor: mobileTheme.colors.primary },
  dayText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.text },
  dayTextSelected: { color: mobileTheme.colors.onPrimary },
  modePills: { flexDirection: "row", gap: mobileTheme.spacing.sm },
  modePill: {
    minHeight: 36,
    paddingHorizontal: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    paddingVertical: mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  modePillSelected: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  modePillText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.textSecondary },
  modePillTextSelected: { color: mobileTheme.colors.primaryDeep },
  pressed: { opacity: 0.75 },
}));
