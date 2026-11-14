import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { fromDateKey, getDayPlanProgress, getMonthGridCells } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { useDayPlans } from "@/features/plan";
import { mobileTheme, themedStyles } from "@/theme";

const WEEKDAYS = ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"] as const;
const MONTHS_SHORT = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"] as const;

export type MonthCalendarDrawerProps = {
  selectedDateKey: string;
  todayKey: string;
  onSelectDate: (dateKey: string) => void;
  onClose: () => void;
  /** Birleşik takvim başlığı altında gömülü kullanıldığında dış Card ve tekrarlı üst başlığı gizler. */
  embedded?: boolean;
  activeYear?: number;
  activeMonth?: number;
  pickingMonth?: boolean;
  onSelectMonth?: (monthIndex: number) => void;
};

/**
 * Sağ üst takvim ikonuyla açılan inline aylık takvim paneli:
 * Alttaki gün akışını gizlemeden tarih ve ay/yıl seçimi sağlar; yalnızca yerel önbellekten nokta çizer.
 */
export function MonthCalendarDrawer({
  selectedDateKey,
  todayKey,
  onSelectDate,
  onClose,
  embedded = false,
  activeYear: controlledYear,
  activeMonth: controlledMonth,
  pickingMonth: controlledPickingMonth,
  onSelectMonth,
}: MonthCalendarDrawerProps) {
  const selected = fromDateKey(selectedDateKey);
  const selectedYear = selected.getFullYear();
  const selectedMonth = selected.getMonth();
  const [browseCursor, setBrowseCursor] = useState<{ anchorKey: string; year: number; month: number } | null>(null);
  const [internalPickingMonth, setInternalPickingMonth] = useState(false);

  const isBrowsing = browseCursor?.anchorKey === selectedDateKey;
  const activeYear = controlledYear ?? (isBrowsing ? browseCursor.year : selectedYear);
  const activeMonth = controlledMonth ?? (isBrowsing ? browseCursor.month : selectedMonth);
  const pickingMonth = controlledPickingMonth ?? internalPickingMonth;

  const setCursor = (
    updater:
      { year: number; month: number } | ((current: { year: number; month: number }) => { year: number; month: number })
  ) => {
    const next = typeof updater === "function" ? updater({ year: activeYear, month: activeMonth }) : updater;
    setBrowseCursor({ anchorKey: selectedDateKey, year: next.year, month: next.month });
  };

  const cells = useMemo(() => getMonthGridCells(activeYear, activeMonth), [activeYear, activeMonth]);
  const monthDateKeys = useMemo(() => cells.map(cell => cell.dateKey), [cells]);
  const localPlans = useDayPlans(monthDateKeys, { localOnly: true });

  const monthTitle = new Date(activeYear, activeMonth, 1, 12).toLocaleDateString("tr-TR", {
    month: "long",
    year: "numeric",
  });

  const shiftMonth = (delta: number) => {
    const next = new Date(activeYear, activeMonth + delta, 1, 12);
    setCursor({ year: next.getFullYear(), month: next.getMonth() });
  };

  const jumpToToday = () => {
    const todayDate = fromDateKey(todayKey);
    setCursor({ year: todayDate.getFullYear(), month: todayDate.getMonth() });
    setInternalPickingMonth(false);
    onSelectDate(todayKey);
    onClose();
  };

  const handleSelectMonth = (monthIndex: number) => {
    if (onSelectMonth) {
      onSelectMonth(monthIndex);
      return;
    }
    setCursor(current => ({ ...current, month: monthIndex }));
    setInternalPickingMonth(false);
  };

  const gridContent = pickingMonth ? (
    <View style={styles.monthGrid}>
      {MONTHS_SHORT.map((label, monthIndex) => {
        const active = monthIndex === activeMonth;
        return (
          <Pressable
            key={label}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => handleSelectMonth(monthIndex)}
            style={({ pressed }) => [styles.monthCell, active && styles.monthCellActive, pressed && styles.pressed]}
          >
            <Text style={[styles.monthCellText, active && styles.textSelected]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  ) : (
    <View style={styles.gridWrap}>
      <View style={styles.weekdayRow}>
        {WEEKDAYS.map(day => (
          <Text key={day} style={styles.weekdayLabel}>
            {day}
          </Text>
        ))}
      </View>

      <View style={styles.daysGrid}>
        {cells.map(cell => {
          const isSelected = cell.dateKey === selectedDateKey;
          const isToday = cell.dateKey === todayKey;
          const progress = getDayPlanProgress(localPlans[cell.dateKey] ?? { activities: [] });
          const allDone = progress.total > 0 && progress.completed === progress.total;
          const hasPlans = progress.total > 0;

          return (
            <Pressable
              key={cell.dateKey}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={fromDateKey(cell.dateKey).toLocaleDateString("tr-TR", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
              onPress={() => {
                onSelectDate(cell.dateKey);
                onClose();
              }}
              style={({ pressed }) => [
                styles.cell,
                isToday && !isSelected && styles.cellToday,
                isSelected && styles.cellSelected,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.cellText,
                  !cell.inMonth && styles.cellMuted,
                  isToday && !isSelected && styles.cellTextToday,
                  isSelected && styles.textSelected,
                ]}
              >
                {cell.dayNumber}
              </Text>
              <View
                style={[
                  styles.dot,
                  hasPlans && (isSelected ? styles.dotOnSelected : allDone ? styles.dotDone : styles.dotPlanned),
                ]}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  if (embedded) {
    return gridContent;
  }

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={pickingMonth ? "Gün görünümüne dön" : "Ay ve yıl seç"}
          hitSlop={8}
          onPress={() => setInternalPickingMonth(value => !value)}
          style={({ pressed }) => [styles.titleBtn, pressed && styles.pressed]}
        >
          <Text style={styles.monthTitle}>{monthTitle}</Text>
          <Ionicons name={pickingMonth ? "chevron-up" : "chevron-down"} size={16} color={mobileTheme.colors.primary} />
        </Pressable>

        <View style={styles.actions}>
          {selectedDateKey !== todayKey ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Bugüne git"
              hitSlop={6}
              onPress={jumpToToday}
              style={({ pressed }) => [styles.todayBtn, pressed && styles.pressed]}
            >
              <Text style={styles.todayText}>Bugün</Text>
            </Pressable>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={pickingMonth ? "Önceki yıl" : "Önceki ay"}
            hitSlop={8}
            onPress={() => (pickingMonth ? setCursor(c => ({ ...c, year: c.year - 1 })) : shiftMonth(-1))}
            style={({ pressed }) => [styles.navBtn, pressed && styles.pressed]}
          >
            <Ionicons name="chevron-back" size={16} color={mobileTheme.colors.textSecondary} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={pickingMonth ? "Sonraki yıl" : "Sonraki ay"}
            hitSlop={8}
            onPress={() => (pickingMonth ? setCursor(c => ({ ...c, year: c.year + 1 })) : shiftMonth(1))}
            style={({ pressed }) => [styles.navBtn, pressed && styles.pressed]}
          >
            <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textSecondary} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Takvimi kapat"
            hitSlop={8}
            onPress={onClose}
            style={({ pressed }) => [styles.navBtn, pressed && styles.pressed]}
          >
            <Ionicons name="close" size={16} color={mobileTheme.colors.textSecondary} />
          </Pressable>
        </View>
      </View>

      {gridContent}
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 12,
    padding: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  titleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 34,
  },
  monthTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    textTransform: "capitalize",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  todayBtn: {
    minHeight: 30,
    paddingHorizontal: 10,
    borderRadius: mobileTheme.radius.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  todayText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primaryDeep,
  },
  navBtn: {
    width: 32,
    height: 32,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.surface,
  },
  gridWrap: {
    gap: 6,
  },
  weekdayRow: {
    flexDirection: "row",
  },
  weekdayLabel: {
    flex: 1,
    textAlign: "center",
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontWeight: "600",
  },
  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  cell: {
    width: "14.2857%",
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.md,
    gap: 2,
  },
  cellToday: {
    borderWidth: 1,
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  cellSelected: {
    backgroundColor: mobileTheme.colors.primary,
  },
  cellText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  cellMuted: {
    color: mobileTheme.colors.textMuted,
    opacity: 0.55,
  },
  cellTextToday: {
    color: mobileTheme.colors.primaryDeep,
  },
  textSelected: {
    color: mobileTheme.colors.onPrimary,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: "transparent",
  },
  dotPlanned: {
    backgroundColor: mobileTheme.colors.primary,
  },
  dotDone: {
    backgroundColor: mobileTheme.colors.success,
  },
  dotOnSelected: {
    backgroundColor: mobileTheme.colors.onPrimary,
  },
  monthGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  monthCell: {
    width: "23%",
    minHeight: 42,
    borderRadius: mobileTheme.radius.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.surface,
  },
  monthCellActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  monthCellText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  pressed: {
    opacity: 0.72,
  },
}));
