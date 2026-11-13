import { Pressable, Text, View } from "react-native";
import { addDaysToKey, fromDateKey } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";

const DAY_LABELS = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
const MONTH_LABELS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

type DailySummaryHeaderProps = {
  todayKey: string;
  selectedDateKey: string;
  onSelectDateKey: (dateKey: string) => void;
};

function formatShortDay(dateKey: string, todayKey: string) {
  const d = fromDateKey(dateKey);
  const isToday = dateKey === todayKey;
  const isYesterday = dateKey === addDaysToKey(todayKey, -1);
  const dayName = isToday ? "Bugün" : isYesterday ? "Dün" : DAY_LABELS[d.getDay()]!;
  return {
    dayName,
    dayNumber: String(d.getDate()),
    fullLabel: `${d.getDate()} ${MONTH_LABELS[d.getMonth()]} ${DAY_LABELS[d.getDay()]}`,
  };
}

export function DailySummaryHeader({
  todayKey,
  selectedDateKey,
  onSelectDateKey,
}: DailySummaryHeaderProps) {
  const recentDays = [-4, -3, -2, -1, 0].map(offset => addDaysToKey(todayKey, offset));
  const currentMeta = formatShortDay(selectedDateKey, todayKey);

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.titleColumn}>
          <Text style={styles.eyebrow}>GÜNLÜK BAKIŞ</Text>
          <Text style={styles.title}>Günün Özeti</Text>
          <Text style={styles.dateSubtitle}>{currentMeta.fullLabel}</Text>
        </View>
      </View>

      <View style={styles.dayStrip}>
        {recentDays.map(dateKey => {
          const item = formatShortDay(dateKey, todayKey);
          const selected = dateKey === selectedDateKey;
          return (
            <Pressable
              key={dateKey}
              onPress={() => onSelectDateKey(dateKey)}
              accessibilityRole="button"
              accessibilityLabel={`${item.dayName} ${item.dayNumber} gün özetini aç`}
              accessibilityState={{ selected }}
              style={[styles.dayPill, selected && styles.dayPillSelected]}
            >
              <Text style={[styles.dayPillName, selected && styles.dayPillTextSelected]}>{item.dayName}</Text>
              <Text style={[styles.dayPillNum, selected && styles.dayPillTextSelected]}>{item.dayNumber}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: mobileTheme.spacing.md,
    paddingTop: mobileTheme.spacing.xs,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  titleColumn: {
    flex: 1,
    gap: mobileTheme.spacing.xxs,
  },
  eyebrow: {
    ...mobileTheme.typography.caption,
    color: mobileTheme.colors.primaryDeep,
    letterSpacing: 1.1,
    fontWeight: "700",
  },
  title: {
    ...mobileTheme.typography.title,
    color: mobileTheme.colors.textPrimary,
  },
  dateSubtitle: {
    ...mobileTheme.typography.body,
    color: mobileTheme.colors.textSecondary,
  },
  dayStrip: {
    flexDirection: "row",
    gap: mobileTheme.spacing.xs,
  },
  dayPill: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: mobileTheme.spacing.sm,
    minHeight: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radii.md,
    backgroundColor: mobileTheme.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  dayPillSelected: {
    backgroundColor: mobileTheme.colors.primaryDeep,
    borderColor: mobileTheme.colors.primaryDeep,
  },
  dayPillName: {
    ...mobileTheme.typography.caption,
    color: mobileTheme.colors.textSecondary,
    fontWeight: "600",
  },
  dayPillNum: {
    ...mobileTheme.typography.heading,
    fontVariant: ["tabular-nums"],
    color: mobileTheme.colors.textPrimary,
    marginTop: 2,
  },
  dayPillTextSelected: {
    color: mobileTheme.colors.surface,
  },
}));
