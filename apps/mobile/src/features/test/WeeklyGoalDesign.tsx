import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { weeklyShare } from "@/features/library/readingGoals";
import { mockTodayIndex, mockWeek, mockWeeklyGoals } from "@/features/test/mockReading";
import { mobileTheme, themedStyles } from "@/theme";

const CHART_HEIGHT = 120;
/** Sütun altındaki gün etiketi (16) + boşluk (8); hedef çizgisi bu kadar yukarıdan başlar. */
const LABEL_SPACE = 24;

/**
 * Tasarım B · Haftalık yolculuk: günlük dalgalanma değil, haftanın toplamı ve okuma günü. İki sayı yan yana,
 * altında hedef çizgili sütunlar ve kalan günlere bölünmüş tek öneri cümlesi.
 */
export function WeeklyGoalDesign() {
  const goal = mockWeeklyGoals.weekly;
  const share = weeklyShare(goal);
  const [selected, setSelected] = useState(mockTodayIndex);

  const total = mockWeek.reduce((sum, day) => sum + (day.pages ?? 0), 0);
  const readDays = mockWeek.filter(day => (day.pages ?? 0) > 0).length;
  const remainingDays = mockWeek.length - mockTodayIndex - 1;
  const remainingPages = Math.max(goal.pages - total, 0);
  const perDay = remainingDays > 0 ? Math.ceil(remainingPages / remainingDays) : remainingPages;
  const scale = Math.max(share * 1.6, ...mockWeek.map(day => day.pages ?? 0));
  const selectedDay = mockWeek[selected];

  return (
    <View style={styles.stack}>
      <Card style={styles.card}>
        <Text style={styles.overline}>BU HAFTA</Text>
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {total}
              <Text style={styles.statTotal}> / {goal.pages}</Text>
            </Text>
            <Text style={styles.statLabel}>sayfa</Text>
            <ProgressBar value={total / goal.pages} label={`Haftalık sayfa: ${total} / ${goal.pages}`} />
          </View>
          <View style={styles.divider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {readDays}
              <Text style={styles.statTotal}> / {goal.days}</Text>
            </Text>
            <Text style={styles.statLabel}>okuma günü</Text>
            <View style={styles.dayPills} accessible accessibilityLabel={`Okuma günü: ${readDays} / ${goal.days}`}>
              {Array.from({ length: goal.days }, (_, index) => (
                <View key={index} style={[styles.dayPill, index < readDays && styles.dayPillDone]} />
              ))}
            </View>
          </View>
        </View>

        <View style={styles.chart}>
          <View style={[styles.goalLine, { bottom: LABEL_SPACE + (share / scale) * CHART_HEIGHT }]} />
          {mockWeek.map((day, index) => {
            const pages = day.pages ?? 0;
            const isFuture = day.pages === null;
            const isSelected = index === selected;
            return (
              <Pressable
                key={day.label}
                accessibilityRole="button"
                accessibilityLabel={`${day.label}: ${isFuture ? "henüz gelmedi" : `${pages} sayfa`}`}
                accessibilityState={{ selected: isSelected }}
                onPress={() => setSelected(index)}
                style={styles.column}
              >
                <View style={styles.barArea}>
                  {isFuture ? (
                    <View style={styles.barFuture} />
                  ) : (
                    <View
                      style={[
                        styles.bar,
                        { height: Math.max((pages / scale) * CHART_HEIGHT, 4) },
                        pages >= share && styles.barReached,
                        pages === 0 && styles.barEmpty,
                        isSelected && styles.barSelected,
                      ]}
                    />
                  )}
                </View>
                <Text style={[styles.columnLabel, isSelected && styles.columnLabelSelected]}>{day.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.chartNote}>
          {selectedDay.label} ·{" "}
          {selectedDay.pages === null
            ? "henüz gelmedi"
            : selectedDay.pages === 0
              ? "okuma yok"
              : `${selectedDay.pages} sayfa`}{" "}
          · çizgi günlük pay ({share})
        </Text>
      </Card>

      <View style={styles.insight}>
        <Ionicons name="bulb-outline" size={22} color={mobileTheme.colors.primaryDeep} />
        <Text style={styles.insightText}>
          {remainingPages === 0 ? (
            "Haftalık hedef tamam. Kalan günler bonus."
          ) : (
            <>
              Hedefe <Text style={styles.insightStrong}>{remainingPages} sayfa</Text> kaldı. Kalan {remainingDays} günde{" "}
              <Text style={styles.insightStrong}>günde {perDay} sayfa</Text> yeter.
            </>
          )}
        </Text>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 16 },
  card: { gap: 16, padding: 20 },
  overline: { ...mobileTheme.type.caption, letterSpacing: 1, color: mobileTheme.colors.textMuted },
  stats: { flexDirection: "row", gap: 16 },
  stat: { flex: 1, gap: 6 },
  divider: { width: 1, backgroundColor: mobileTheme.colors.border },
  statValue: { ...mobileTheme.type.display, color: mobileTheme.colors.text },
  statTotal: { ...mobileTheme.type.heading, color: mobileTheme.colors.textMuted },
  statLabel: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  dayPills: { flexDirection: "row", gap: 4, height: 8 },
  dayPill: { flex: 1, borderRadius: 4, backgroundColor: mobileTheme.colors.surfaceRaised },
  dayPillDone: { backgroundColor: mobileTheme.colors.primary },
  chart: { flexDirection: "row", alignItems: "flex-end", paddingTop: 8 },
  goalLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: mobileTheme.colors.textMuted,
    opacity: 0.5,
  },
  column: { flex: 1, alignItems: "center", gap: 8, minHeight: mobileTheme.touchTarget.min },
  barArea: { height: CHART_HEIGHT, justifyContent: "flex-end" },
  bar: { width: 22, borderRadius: 8, backgroundColor: mobileTheme.colors.primary, opacity: 0.55 },
  barReached: { backgroundColor: mobileTheme.colors.success },
  barEmpty: { backgroundColor: mobileTheme.colors.border },
  barSelected: { opacity: 1 },
  barFuture: { width: 22, height: 4, borderRadius: 2, backgroundColor: mobileTheme.colors.border },
  columnLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  columnLabelSelected: { color: mobileTheme.colors.text, fontWeight: "700" },
  chartNote: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  insight: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 16,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.accentSoft,
  },
  insightText: { ...mobileTheme.type.body, flex: 1, color: mobileTheme.colors.text },
  insightStrong: { fontWeight: "700" },
}));
