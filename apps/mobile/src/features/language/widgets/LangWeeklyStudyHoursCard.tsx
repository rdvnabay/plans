import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { addDaysToKey, fromDateKey, toDateKey } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { dayKeyOf } from "@/features/modules";
import type { Practice } from "@/features/language/practice";
import { mobileTheme, themedStyles } from "@/theme";

const DAY_LABELS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"] as const;

type LangWeeklyStudyHoursCardProps = {
  practices?: readonly Practice[];
};

/**
 * Haftalık dil çalışma süresi sütun dağılımı ve istatistik kartı (gerçek API verisiyle).
 */
export function LangWeeklyStudyHoursCard({ practices = [] }: LangWeeklyStudyHoursCardProps) {
  const todayKey = toDateKey(new Date());
  const monday = addDaysToKey(todayKey, -((fromDateKey(todayKey).getDay() + 6) % 7));

  const weekDays = DAY_LABELS.map((day, idx) => {
    const key = addDaysToKey(monday, idx);
    const minutes = practices.filter(p => dayKeyOf(p.createdAt) === key).reduce((sum, p) => sum + p.minutes, 0);
    return { day, key, minutes };
  });

  const maxMinutes = Math.max(60, ...weekDays.map(d => d.minutes));
  const highestMinutes = Math.max(0, ...weekDays.map(d => d.minutes));
  const highestDay = weekDays.find(d => d.minutes === highestMinutes && highestMinutes > 0);
  const totalMinutes = weekDays.reduce((acc, curr) => acc + curr.minutes, 0);
  const hours = Math.floor(totalMinutes / 60);
  const remainingMins = totalMinutes % 60;
  const avgMins = Math.round(totalMinutes / weekDays.length);

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="bar-chart-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Haftalık Pratik Süresi</Text>
            <Text style={styles.cardSubtitle}>Günlük ortalama: {avgMins} dk</Text>
          </View>
        </View>

        <View style={styles.totalBadge}>
          <Text style={styles.totalText}>
            {hours} sa {remainingMins} dk
          </Text>
        </View>
      </View>

      <View style={styles.chartContainer}>
        {weekDays.map(item => {
          const heightPercent = item.minutes > 0 ? Math.min(Math.round((item.minutes / maxMinutes) * 100), 100) : 0;
          const isHighest = highestMinutes > 0 && item.minutes === highestMinutes;
          const isToday = item.key === todayKey;
          return (
            <View key={item.day} style={styles.columnWrapper}>
              <Text style={styles.barValue}>{item.minutes}m</Text>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { height: `${heightPercent}%` }, isHighest && styles.barFillHighest]} />
              </View>
              <Text style={[styles.dayLabel, isToday && styles.dayLabelActive]}>{item.day}</Text>
            </View>
          );
        })}
      </View>

      <View style={styles.footerRow}>
        <View style={styles.footerItem}>
          <Ionicons name="trophy-outline" size={13} color={mobileTheme.colors.accent} />
          <Text style={styles.footerText}>
            {highestDay ? (
              <>
                En yoğun gün:{" "}
                <Text style={styles.footerBold}>
                  {highestDay.day} ({highestDay.minutes} dk)
                </Text>
              </>
            ) : (
              "Bu hafta henüz pratik kaydedilmedi."
            )}
          </Text>
        </View>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  totalBadge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  totalText: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.primary,
  },
  chartContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 110,
    paddingTop: 10,
    paddingBottom: 4,
  },
  columnWrapper: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  barValue: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  barTrack: {
    width: 14,
    height: 65,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: 7,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  barFill: {
    width: "100%",
    backgroundColor: mobileTheme.colors.primary,
    borderRadius: 7,
  },
  barFillHighest: {
    backgroundColor: mobileTheme.colors.accent,
  },
  dayLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
    fontWeight: "500",
  },
  dayLabelActive: {
    color: mobileTheme.colors.text,
    fontWeight: "700",
  },
  footerRow: {
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  footerItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  footerText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  footerBold: {
    color: mobileTheme.colors.text,
    fontWeight: "600",
  },
}));
