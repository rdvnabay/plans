import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import { GradeResultRow } from "./GradeResultRow";
import { HomeworkChecklistRow } from "./HomeworkChecklistRow";
import { resolveToneColor, type StudentScenarioData } from "./types";

type BentoDeskPrototypeProps = {
  data: StudentScenarioData;
  completedHomeworkIds: readonly string[];
  onToggleHomework: (id: string) => void;
};

type BottomTabKey = "schedule" | "homework" | "grades";

const BOTTOM_TABS: readonly { key: BottomTabKey; label: string }[] = [
  { key: "schedule", label: "Dersler" },
  { key: "homework", label: "Ödevler" },
  { key: "grades", label: "Notlar" },
];

export function BentoDeskPrototype({ data, completedHomeworkIds, onToggleHomework }: BentoDeskPrototypeProps) {
  const [bottomTab, setBottomTab] = useState<BottomTabKey>("schedule");

  const completedLessonsCount = data.todayLessons.filter(l => l.status === "past").length;
  const topHomework = data.homeworkList.find(hw => !completedHomeworkIds.includes(hw.id)) ?? data.homeworkList[0];
  const topHomeworkDone = topHomework ? completedHomeworkIds.includes(topHomework.id) : false;
  const topExam = data.upcomingExams[0];

  return (
    <View style={styles.stack}>
      <Card style={styles.topBento}>
        <View style={styles.bentoTopHeader}>
          <View style={styles.bentoTag}>
            <Ionicons name="school-outline" size={14} color={mobileTheme.colors.primaryDeep} />
            <Text style={styles.bentoTagText}>GÜNÜN ODAĞI</Text>
          </View>
          <Text style={styles.bentoCounter}>
            {data.todayLessons.length > 0
              ? `${completedLessonsCount}/${data.todayLessons.length} ders tamamlandı`
              : "Derssiz gün"}
          </Text>
        </View>
        <Text style={styles.topBentoTitle}>{data.statusBannerTitle}</Text>
        <Text style={styles.topBentoSub}>{data.statusBannerSubtitle}</Text>
      </Card>

      <View style={styles.bentoGridRow}>
        {topHomework ? (
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: topHomeworkDone }}
            accessibilityLabel={`Öncelikli ödev: ${topHomework.courseName} ${topHomework.title}`}
            onPress={() => onToggleHomework(topHomework.id)}
            style={({ pressed }) => [styles.bentoHalfCard, pressed && styles.pressed]}
          >
            <View style={styles.bentoHalfHeader}>
              <Ionicons
                name={topHomeworkDone ? "checkmark-circle" : "document-text-outline"}
                size={18}
                color={topHomeworkDone ? mobileTheme.colors.success : mobileTheme.colors.warning}
              />
              <Text style={styles.bentoHalfEyebrow}>{topHomeworkDone ? "TAMAMLANDI" : "ACİL ÖDEV"}</Text>
            </View>
            <Text numberOfLines={2} style={[styles.bentoHalfTitle, topHomeworkDone && styles.strikeText]}>
              {topHomework.title}
            </Text>
            <Text style={styles.bentoHalfMeta}>
              {topHomework.courseName} · {topHomework.dueLabel} {topHomework.dueTime}
            </Text>
          </Pressable>
        ) : null}

        {topExam ? (
          <View style={[styles.bentoHalfCard, styles.bentoExamCard]}>
            <View style={styles.bentoHalfHeader}>
              <Ionicons name="alarm-outline" size={18} color={mobileTheme.colors.danger} />
              <Text style={styles.bentoExamEyebrow}>SIRADAKİ SINAV</Text>
            </View>
            <Text style={styles.bentoExamDays}>{topExam.daysLeft} Gün Kaldı</Text>
            <Text numberOfLines={1} style={styles.bentoHalfTitle}>
              {topExam.courseName} ({topExam.examTypeLabel})
            </Text>
            <Text style={styles.bentoHalfMeta}>
              {topExam.dateLabel} · {topExam.room}
            </Text>
          </View>
        ) : null}
      </View>

      <Card style={styles.bottomBento}>
        <View accessibilityRole="tablist" style={styles.tabSwitchRow}>
          {BOTTOM_TABS.map(tab => {
            const active = bottomTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`${tab.label} sekmesi`}
                onPress={() => setBottomTab(tab.key)}
                style={({ pressed }) => [styles.tabPill, active && styles.tabPillActive, pressed && styles.pressed]}
              >
                <Text style={[styles.tabPillText, active && styles.tabPillTextActive]}>{tab.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {bottomTab === "schedule" ? (
          <View style={styles.compactList}>
            {data.todayLessons.length === 0 ? (
              <Text style={styles.emptyInline}>Bugün için ders saati bulunmuyor.</Text>
            ) : (
              data.todayLessons.map(lesson => (
                <View key={lesson.id} style={styles.compactRow}>
                  <View style={[styles.colorDot, { backgroundColor: resolveToneColor(lesson.tone) }]} />
                  <Text style={styles.compactClock}>{lesson.startTime}</Text>
                  <Text numberOfLines={1} style={styles.compactTitle}>
                    {lesson.courseName}
                  </Text>
                  <Text style={styles.compactRight}>{lesson.room}</Text>
                </View>
              ))
            )}
          </View>
        ) : bottomTab === "homework" ? (
          <View style={styles.compactList}>
            {data.homeworkList.map(hw => (
              <HomeworkChecklistRow
                key={hw.id}
                item={hw}
                completed={completedHomeworkIds.includes(hw.id)}
                onToggle={onToggleHomework}
              />
            ))}
          </View>
        ) : (
          <View style={styles.compactList}>
            {data.recentGrades.map(grade => (
              <GradeResultRow key={grade.id} grade={grade} />
            ))}
          </View>
        )}
      </Card>
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: mobileTheme.spacing.md },
  topBento: { gap: 6 },
  bentoTopHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  bentoTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  bentoTagText: { ...mobileTheme.type.caption, fontWeight: "800", color: mobileTheme.colors.primaryDeep },
  bentoCounter: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  topBentoTitle: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  topBentoSub: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  bentoGridRow: { flexDirection: "row", gap: 10 },
  bentoHalfCard: {
    flex: 1,
    minHeight: 128,
    padding: 14,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    justifyContent: "space-between",
    gap: 6,
    ...mobileTheme.shadow.card,
  },
  pressed: { opacity: 0.75 },
  bentoExamCard: { backgroundColor: mobileTheme.colors.dangerSoft, borderColor: mobileTheme.colors.danger },
  bentoHalfHeader: { flexDirection: "row", alignItems: "center", gap: 6 },
  bentoHalfEyebrow: { ...mobileTheme.type.caption, fontWeight: "800", color: mobileTheme.colors.warning },
  bentoExamEyebrow: { ...mobileTheme.type.caption, fontWeight: "800", color: mobileTheme.colors.danger },
  bentoExamDays: { ...mobileTheme.type.heading, color: mobileTheme.colors.danger, fontVariant: ["tabular-nums"] },
  bentoHalfTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  bentoHalfMeta: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  strikeText: { textDecorationLine: "line-through", color: mobileTheme.colors.textMuted },
  bottomBento: { gap: 12 },
  tabSwitchRow: { flexDirection: "row", gap: 6 },
  tabPill: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  tabPillActive: { backgroundColor: mobileTheme.colors.primary, borderColor: mobileTheme.colors.primary },
  tabPillText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.textSecondary },
  tabPillTextActive: { color: mobileTheme.colors.onPrimary },
  compactList: { gap: 8 },
  compactRow: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  colorDot: { width: 8, height: 8, borderRadius: 4 },
  compactClock: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  compactTitle: { ...mobileTheme.type.body, color: mobileTheme.colors.text, flex: 1 },
  compactRight: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  emptyInline: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, textAlign: "center", padding: 12 },
}));
