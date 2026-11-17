import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import type { AgendaPeriodMode, YearlyMonthSummary } from "../types";

type UpcomingPeriodBarProps = {
  periodMode: AgendaPeriodMode;
  onChangePeriodMode: (mode: AgendaPeriodMode) => void;
  selectedMonthLabel: string;
  selectedYearLabel: string;
  isCurrentMonthSelected: boolean;
  isCurrentYearSelected: boolean;
  totalInPeriod: number;
  pendingInPeriod: number;
  yearlyMonthSummaries: YearlyMonthSummary[];
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onResetToCurrentMonth: () => void;
  onPrevYear: () => void;
  onNextYear: () => void;
  onResetToCurrentYear: () => void;
  onSelectMonthInYear: (monthIndex: number) => void;
};

export function UpcomingPeriodBar({
  periodMode,
  onChangePeriodMode,
  selectedMonthLabel,
  selectedYearLabel,
  isCurrentMonthSelected,
  isCurrentYearSelected,
  totalInPeriod,
  pendingInPeriod,
  yearlyMonthSummaries,
  onPrevMonth,
  onNextMonth,
  onResetToCurrentMonth,
  onPrevYear,
  onNextYear,
  onResetToCurrentYear,
  onSelectMonthInYear,
}: UpcomingPeriodBarProps) {
  return (
    <Card style={styles.card}>
      {/* Üst Segment: Aylık Değerlendirme vs Yıllık Genel Bakış */}
      <View style={styles.segmentContainer}>
        <Pressable
          onPress={() => onChangePeriodMode("month")}
          style={[styles.segmentButton, periodMode === "month" && styles.segmentButtonActive]}
          accessibilityRole="tab"
          accessibilityState={{ selected: periodMode === "month" }}
          accessibilityLabel="Aylık değerlendirme görünümü"
        >
          <Ionicons
            name="calendar-outline"
            size={15}
            color={periodMode === "month" ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
          />
          <Text style={[styles.segmentText, periodMode === "month" && styles.segmentTextActive]}>
            Aylık Değerlendirme
          </Text>
        </Pressable>

        <Pressable
          onPress={() => onChangePeriodMode("year")}
          style={[styles.segmentButton, periodMode === "year" && styles.segmentButtonActive]}
          accessibilityRole="tab"
          accessibilityState={{ selected: periodMode === "year" }}
          accessibilityLabel="Yıllık genel bakış görünümü"
        >
          <Ionicons
            name="albums-outline"
            size={15}
            color={periodMode === "year" ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
          />
          <Text style={[styles.segmentText, periodMode === "year" && styles.segmentTextActive]}>
            Yıllık Genel Bakış
          </Text>
        </Pressable>
      </View>

      {periodMode === "month" ? (
        /* Aylık Gezinme Çubuğu */
        <View style={styles.navigatorRow}>
          <Pressable
            onPress={onPrevMonth}
            style={styles.navArrowBtn}
            accessibilityRole="button"
            accessibilityLabel="Önceki ay"
          >
            <Ionicons name="chevron-back" size={20} color={mobileTheme.colors.text} />
          </Pressable>

          <View style={styles.navCenter}>
            <View style={styles.titleRow}>
              <Text style={styles.periodTitle}>{selectedMonthLabel}</Text>
              {isCurrentMonthSelected && (
                <View style={styles.currentBadge}>
                  <Text style={styles.currentBadgeText}>Bu Ay</Text>
                </View>
              )}
            </View>

            <Text style={styles.periodSubtitle}>
              {totalInPeriod === 0
                ? "Bu ayda kayıtlı etkinlik yok"
                : `${totalInPeriod} etkinlik · ${pendingInPeriod} yaklaşan/bekleyen`}
            </Text>

            {!isCurrentMonthSelected && (
              <Pressable
                onPress={onResetToCurrentMonth}
                style={styles.returnTodayBtn}
                accessibilityRole="button"
                accessibilityLabel="İçinde bulunduğumuz aya dön"
              >
                <Ionicons name="return-up-back-outline" size={13} color={mobileTheme.colors.primary} />
                <Text style={styles.returnTodayText}>İçinde Bulunduğumuz Aya Dön</Text>
              </Pressable>
            )}
          </View>

          <Pressable
            onPress={onNextMonth}
            style={styles.navArrowBtn}
            accessibilityRole="button"
            accessibilityLabel="Sonraki ay"
          >
            <Ionicons name="chevron-forward" size={20} color={mobileTheme.colors.text} />
          </Pressable>
        </View>
      ) : (
        /* Yıllık Genel Bakış & 12 Ay Dağılım Özeti */
        <View style={styles.yearContainer}>
          <View style={styles.navigatorRow}>
            <Pressable
              onPress={onPrevYear}
              style={styles.navArrowBtn}
              accessibilityRole="button"
              accessibilityLabel="Önceki yıl"
            >
              <Ionicons name="chevron-back" size={20} color={mobileTheme.colors.text} />
            </Pressable>

            <View style={styles.navCenter}>
              <View style={styles.titleRow}>
                <Text style={styles.periodTitle}>{selectedYearLabel} Genel Bakışı</Text>
                {isCurrentYearSelected && (
                  <View style={styles.currentBadge}>
                    <Text style={styles.currentBadgeText}>Bu Yıl</Text>
                  </View>
                )}
              </View>
              <Text style={styles.periodSubtitle}>
                {totalInPeriod === 0
                  ? "Bu yılda yaklaşan etkinlik bulunmuyor"
                  : `Yıl genelinde ${totalInPeriod} yaklaşan etkinlik (${pendingInPeriod} aktif)`}
              </Text>
              {!isCurrentYearSelected && (
                <Pressable
                  onPress={onResetToCurrentYear}
                  style={styles.returnTodayBtn}
                  accessibilityRole="button"
                  accessibilityLabel="İçinde bulunduğumuz yıla dön"
                >
                  <Ionicons name="return-up-back-outline" size={13} color={mobileTheme.colors.primary} />
                  <Text style={styles.returnTodayText}>Bu Yıla Dön</Text>
                </Pressable>
              )}
            </View>

            <Pressable
              onPress={onNextYear}
              style={styles.navArrowBtn}
              accessibilityRole="button"
              accessibilityLabel="Sonraki yıl"
            >
              <Ionicons name="chevron-forward" size={20} color={mobileTheme.colors.text} />
            </Pressable>
          </View>

          {/* 12 Ay Dağılım Izgarası */}
          <View style={styles.monthGridHeader}>
            <Text style={styles.monthGridHint}>Aya dokunarak o ayın detaylı değerlendirmesine geçebilirsiniz:</Text>
          </View>
          <View style={styles.monthGrid}>
            {yearlyMonthSummaries.map(m => {
              const hasEvents = m.totalCount > 0;
              return (
                <Pressable
                  key={m.monthIndex}
                  onPress={() => onSelectMonthInYear(m.monthIndex)}
                  style={[
                    styles.monthCell,
                    hasEvents && styles.monthCellWithEvents,
                    m.isCurrentMonth && styles.monthCellCurrent,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`${m.monthName}, ${m.totalCount} etkinlik`}
                >
                  <Text
                    style={[
                      styles.monthCellLabel,
                      hasEvents && styles.monthCellLabelActive,
                      m.isCurrentMonth && styles.monthCellLabelCurrent,
                    ]}
                  >
                    {m.shortName}
                  </Text>
                  <View
                    style={[
                      styles.monthCellCountPill,
                      hasEvents && styles.monthCellCountPillActive,
                      m.isCurrentMonth && styles.monthCellCountPillCurrent,
                    ]}
                  >
                    <Text
                      style={[
                        styles.monthCellCountText,
                        hasEvents && styles.monthCellCountTextActive,
                        m.isCurrentMonth && styles.monthCellCountTextCurrent,
                      ]}
                    >
                      {m.totalCount}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    padding: mobileTheme.spacing.sm,
    marginBottom: mobileTheme.spacing.md,
    gap: mobileTheme.spacing.sm,
  },
  segmentContainer: {
    flexDirection: "row",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 3,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  segmentButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: mobileTheme.spacing.xs,
    minHeight: 38,
    borderRadius: mobileTheme.radius.sm,
    paddingHorizontal: mobileTheme.spacing.xs,
  },
  segmentButtonActive: {
    backgroundColor: mobileTheme.colors.surface,
    ...mobileTheme.shadow.card,
  },
  segmentText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  segmentTextActive: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  navigatorRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: mobileTheme.spacing.xxs,
  },
  navArrowBtn: {
    minWidth: mobileTheme.touchTarget.min,
    minHeight: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  navCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: mobileTheme.spacing.xs,
    gap: 2,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xs,
  },
  periodTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  currentBadge: {
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
  },
  currentBadgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  periodSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    textAlign: "center",
  },
  returnTodayBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  returnTodayText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  yearContainer: {
    gap: mobileTheme.spacing.xs,
  },
  monthGridHeader: {
    paddingHorizontal: mobileTheme.spacing.xxs,
  },
  monthGridHint: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
  monthGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    justifyContent: "space-between",
  },
  monthCell: {
    width: "23%",
    minHeight: 48,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    paddingVertical: 6,
    paddingHorizontal: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  monthCellWithEvents: {
    backgroundColor: mobileTheme.colors.surface,
    borderColor: mobileTheme.colors.primary,
  },
  monthCellCurrent: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderColor: mobileTheme.colors.primary,
  },
  monthCellLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  monthCellLabelActive: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  monthCellLabelCurrent: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  monthCellCountPill: {
    minWidth: 20,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  monthCellCountPillActive: {
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  monthCellCountPillCurrent: {
    backgroundColor: mobileTheme.colors.primary,
  },
  monthCellCountText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  monthCellCountTextActive: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  monthCellCountTextCurrent: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
  },
}));
