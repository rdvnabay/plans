import { Pressable, Text, View } from "react-native";
import { addDaysToKey, fromDateKey, getWeekDateKeys, type DayPlanData } from "@personalhub/shared";
import { IconButton } from "@/components/ui/IconButton";
import { mobileTheme, themedStyles } from "@/theme";

const weekdayLabels = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

type WeekStripProps = {
  selectedKey: string;
  todayKey: string;
  plans: Record<string, DayPlanData>;
  onSelect: (dateKey: string) => void;
};

function weekLabel(week: readonly string[]): string {
  const first = fromDateKey(week[0] ?? "");
  const last = fromDateKey(week[6] ?? "");
  const sameMonth = first.getMonth() === last.getMonth();
  const start = first.toLocaleDateString("tr-TR", sameMonth ? { day: "numeric" } : { day: "numeric", month: "short" });
  return `${start} – ${last.toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}`;
}

/** Haftalık gün seçici: bir bakışta hangi günün planlı olduğunu gösterir. */
export function WeekStrip({ selectedKey, todayKey, plans, onSelect }: WeekStripProps) {
  const week = getWeekDateKeys(selectedKey);
  return (
    <View style={styles.container}>
      <View style={styles.navRow}>
        <IconButton
          icon="chevron-back"
          label="Önceki hafta"
          variant="plain"
          onPress={() => onSelect(addDaysToKey(selectedKey, -7))}
        />
        <Text style={styles.weekLabel}>{weekLabel(week)}</Text>
        <IconButton
          icon="chevron-forward"
          label="Sonraki hafta"
          variant="plain"
          onPress={() => onSelect(addDaysToKey(selectedKey, 7))}
        />
      </View>
      <View style={styles.days}>
        {week.map((dateKey, index) => {
          const selected = dateKey === selectedKey;
          const isToday = dateKey === todayKey;
          const blockCount = plans[dateKey]?.activities.length ?? 0;
          const date = fromDateKey(dateKey);
          return (
            <Pressable
              key={dateKey}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${date.toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })}${isToday ? ", bugün" : ""}, ${blockCount} plan`}
              onPress={() => onSelect(dateKey)}
              style={[styles.day, selected && styles.daySelected, isToday && !selected && styles.dayToday]}
            >
              <Text style={[styles.weekday, selected && styles.textSelected]}>{weekdayLabels[index]}</Text>
              <Text style={[styles.dayNumber, selected && styles.textSelected]}>{date.getDate()}</Text>
              <View
                style={[
                  styles.dot,
                  blockCount > 0 && styles.dotVisible,
                  selected && blockCount > 0 && styles.dotSelected,
                ]}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 4,
    paddingBottom: 8,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  navRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 4 },
  weekLabel: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  days: { flexDirection: "row", paddingHorizontal: 4 },
  day: {
    flex: 1,
    minHeight: 64,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    marginHorizontal: 1,
    borderRadius: mobileTheme.radius.sm,
  },
  daySelected: { backgroundColor: mobileTheme.colors.primaryDeep },
  dayToday: { borderWidth: 1.5, borderColor: mobileTheme.colors.primary },
  weekday: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  dayNumber: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  textSelected: { color: mobileTheme.colors.onPrimary },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: "transparent" },
  dotVisible: { backgroundColor: mobileTheme.colors.primary },
  dotSelected: { backgroundColor: mobileTheme.colors.accent },
}));
