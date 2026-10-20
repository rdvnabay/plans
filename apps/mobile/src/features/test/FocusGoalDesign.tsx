import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { IconButton } from "@/components/ui/IconButton";
import { dayLevel, describeDay } from "@/features/library/readingGoals";
import { levelVisual } from "@/features/library/ReadingGoalCard";
import { mockTieredGoals, mockTodayIndex, mockWeek } from "@/features/test/mockReading";
import { mobileTheme, themedStyles } from "@/theme";

const QUICK_STEPS = [1, 5, 10] as const;

/**
 * Tasarım A · Odak: tek soru "bugün ne kadar okudum?". Büyük sayı, kademe işaretli tek çubuk ve tek dokunuşla
 * kayıt. Hafta yalnız ikonlu bir şerit; ayrıntı yok.
 */
export function FocusGoalDesign() {
  const goals = mockTieredGoals;
  const { minimum, standard, stretch } = goals.tiered;
  const [today, setToday] = useState(mockWeek[mockTodayIndex].pages ?? 0);
  const [history, setHistory] = useState<number[]>([]);

  const level = dayLevel(goals, today);
  const visual = levelVisual[level];
  const nextTarget = today < minimum ? minimum : today < standard ? standard : stretch;
  const fill = Math.min(today / stretch, 1);

  const add = (step: number) => {
    setHistory(previous => [...previous, today]);
    setToday(previous => previous + step);
  };
  const undo = () => {
    setToday(history[history.length - 1] ?? today);
    setHistory(previous => previous.slice(0, -1));
  };

  return (
    <View style={styles.stack}>
      <Card style={styles.hero}>
        <Text style={styles.overline}>BUGÜN</Text>
        <View style={styles.valueRow}>
          <Text style={styles.value}>{today}</Text>
          <Text style={styles.valueUnit}>/ {nextTarget} sayfa</Text>
        </View>
        <View style={styles.statusRow}>
          <Ionicons name={visual.icon} size={18} color={visual.color} />
          <Text style={[styles.status, { color: visual.color }]}>
            {level === "none" ? `Minimum ${minimum} sayfa ile başla` : describeDay(goals, today)}
          </Text>
        </View>

        <View
          accessibilityRole="progressbar"
          accessibilityLabel={`Bugün ${today} sayfa; minimum ${minimum}, standart ${standard}, üst hedef ${stretch}`}
          style={styles.track}
        >
          <View
            style={[
              styles.fill,
              level === "met" || level === "stretch" ? styles.fillReached : null,
              { width: `${fill * 100}%` },
            ]}
          />
          {[minimum, standard].map(mark => (
            <View key={mark} style={[styles.mark, { left: `${(mark / stretch) * 100}%` }]} />
          ))}
        </View>
        <View style={styles.tierLabels}>
          <Text style={[styles.tierLabel, { left: `${(minimum / stretch) * 100}%` }]}>Min {minimum}</Text>
          <Text style={[styles.tierLabel, { left: `${(standard / stretch) * 100}%` }]}>Standart {standard}</Text>
          <Text style={[styles.tierLabel, styles.tierEnd]}>Üst {stretch}</Text>
        </View>

        <View style={styles.quickRow}>
          {QUICK_STEPS.map(step => (
            <Pressable
              key={step}
              accessibilityRole="button"
              accessibilityLabel={`${step} sayfa ekle`}
              onPress={() => add(step)}
              style={({ pressed }) => [styles.quick, pressed && styles.pressed]}
            >
              <Text style={styles.quickText}>+{step}</Text>
            </Pressable>
          ))}
          <IconButton
            icon="arrow-undo-outline"
            label="Son kaydı geri al"
            onPress={undo}
            disabled={history.length === 0}
          />
        </View>
      </Card>

      <View style={styles.week} accessibilityRole="summary">
        {mockWeek.map((day, index) => {
          const pages = index === mockTodayIndex ? today : day.pages;
          const dayVisual = pages === null ? null : levelVisual[dayLevel(goals, pages)];
          const isToday = index === mockTodayIndex;
          return (
            <View
              key={day.label}
              accessible
              accessibilityLabel={`${day.label}: ${pages === null ? "henüz gelmedi" : `${pages} sayfa`}`}
              style={styles.weekDay}
            >
              {dayVisual ? (
                <Ionicons name={dayVisual.icon} size={24} color={dayVisual.color} />
              ) : (
                <View style={styles.futureDot} />
              )}
              <Text style={[styles.weekLabel, isToday && styles.weekLabelToday]}>{day.label}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 16 },
  hero: { gap: 14, padding: 20 },
  overline: { ...mobileTheme.type.caption, letterSpacing: 1, color: mobileTheme.colors.textMuted },
  valueRow: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  value: { fontSize: 56, lineHeight: 60, fontWeight: "800", color: mobileTheme.colors.text },
  valueUnit: { ...mobileTheme.type.heading, color: mobileTheme.colors.textSecondary },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  status: { ...mobileTheme.type.bodyStrong, flexShrink: 1 },
  track: {
    height: 14,
    marginTop: 6,
    borderRadius: 7,
    overflow: "hidden",
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  fill: { height: "100%", borderRadius: 7, backgroundColor: mobileTheme.colors.primary },
  fillReached: { backgroundColor: mobileTheme.colors.success },
  mark: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 2,
    marginLeft: -1,
    backgroundColor: mobileTheme.colors.surface,
  },
  tierLabels: { height: 18 },
  // Etiket işaretin altında ortalanır: sabit genişlikli kutu, yarısı kadar sola kaydırılır.
  tierLabel: {
    ...mobileTheme.type.caption,
    position: "absolute",
    width: 88,
    marginLeft: -44,
    textAlign: "center",
    color: mobileTheme.colors.textMuted,
  },
  tierEnd: { right: 0, width: "auto", marginLeft: 0, textAlign: "right" },
  quickRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  quick: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  quickText: { ...mobileTheme.type.heading, color: mobileTheme.colors.primaryDeep },
  pressed: { opacity: 0.7 },
  week: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 4 },
  weekDay: { flex: 1, alignItems: "center", gap: 6 },
  futureDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: mobileTheme.colors.border,
  },
  weekLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  weekLabelToday: { color: mobileTheme.colors.text, fontWeight: "700" },
}));
