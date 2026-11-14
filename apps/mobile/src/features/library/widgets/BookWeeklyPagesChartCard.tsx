import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type BookWeeklyPagesChartCardProps = {
  books?: readonly BookDetailDto[];
};

type DayPageItem = {
  day: string;
  pages: number;
};

const DAY_LABELS = ["Pz", "Pt", "Sa", "Ça", "Pe", "Cu", "Ct"];

export function BookWeeklyPagesChartCard({ books = [] }: BookWeeklyPagesChartCardProps) {
  const { weekData, totalPages, maxPages, peakDay } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const days: DayPageItem[] = [];
    const dayTotals: { [dateKey: string]: number } = {};

    for (const b of books) {
      for (const s of b.readingSessions) {
        const d = new Date(s.createdAt);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        dayTotals[key] = (dayTotals[key] ?? 0) + (s.pagesRead ?? 0);
      }
    }

    // Son 7 gün (6 gün öncesinden bugüne)
    for (let i = 6; i >= 0; i--) {
      const target = new Date(today);
      target.setDate(target.getDate() - i);
      const key = `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, "0")}-${String(target.getDate()).padStart(2, "0")}`;
      const dayName = DAY_LABELS[target.getDay()] ?? "";
      days.push({
        day: dayName,
        pages: dayTotals[key] ?? 0,
      });
    }

    const total = days.reduce((acc, curr) => acc + curr.pages, 0);
    const max = Math.max(...days.map(d => d.pages), 1);
    const highest = days.reduce((prev, curr) => (curr.pages > prev.pages ? curr : prev), days[0]);

    return {
      weekData: days,
      totalPages: total,
      maxPages: max,
      peakDay: highest,
    };
  }, [books]);

  return (
    <Card style={styles.card}>
      {/* Başlık & Toplam */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="bar-chart-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View style={styles.titleTextGroup}>
            <Text style={styles.cardTitle}>Haftalık Okuma Hacmi</Text>
            <Text style={styles.cardSubtitle}>Son 7 günün sayfa temposu</Text>
          </View>
        </View>

        <View style={styles.totalBadge}>
          <Text style={styles.totalText}>{totalPages} Sayfa</Text>
        </View>
      </View>

      {/* Sütun Grafiği */}
      <View style={styles.chartContainer}>
        {weekData.map((item, idx) => {
          const heightPct = totalPages > 0 ? Math.round((item.pages / maxPages) * 100) : 0;
          const isHighest = totalPages > 0 && item.pages === maxPages;
          return (
            <View key={`${item.day}-${idx}`} style={styles.columnWrapper}>
              <Text style={styles.pageLabel}>{item.pages}</Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: `${Math.max(heightPct, 6)}%`,
                      backgroundColor: mobileTheme.colors.primary,
                      opacity: isHighest ? 1 : 0.5,
                    },
                  ]}
                />
              </View>
              <Text style={styles.dayLabel}>{item.day}</Text>
            </View>
          );
        })}
      </View>

      {/* Alt Bilgi */}
      <View style={styles.footerRow}>
        <View style={styles.footerItem}>
          <Ionicons name="speedometer-outline" size={14} color={mobileTheme.colors.textMuted} />
          <Text style={styles.footerText}>
            Günlük Ort: <Text style={styles.footerValue}>{Math.round(totalPages / 7)} sf</Text>
          </Text>
        </View>
        <View style={styles.footerDivider} />
        <View style={styles.footerItem}>
          <Ionicons name="trending-up-outline" size={14} color={mobileTheme.colors.textMuted} />
          <Text style={styles.footerText}>
            Zirve Gün:{" "}
            <Text style={styles.footerValue}>
              {totalPages > 0 && peakDay ? `${peakDay.day} (${peakDay.pages} sf)` : "—"}
            </Text>
          </Text>
        </View>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 16,
    padding: 18,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderColor: mobileTheme.colors.border,
    borderWidth: 1,
    ...mobileTheme.shadow.card,
  },
  headerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  titleGroup: {
    flex: 1,
    minWidth: 160,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  titleTextGroup: {
    flex: 1,
    minWidth: 0,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.subheading,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  totalBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  totalText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  chartContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    minHeight: 132,
    paddingTop: 10,
  },
  columnWrapper: {
    flex: 1,
    alignItems: "center",
    gap: 6,
    justifyContent: "flex-end",
  },
  pageLabel: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textMuted,
  },
  barTrack: {
    height: 76,
    width: 14,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: 7,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  barFill: {
    width: "100%",
    borderRadius: 7,
  },
  dayLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  footerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  footerItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  footerText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  footerValue: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  footerDivider: {
    width: 1,
    height: 12,
    backgroundColor: mobileTheme.colors.border,
  },
}));
