import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { mobileTheme, themedStyles } from "@/theme";
import { ExamCountdownRow } from "./ExamCountdownRow";
import { GradeResultRow } from "./GradeResultRow";
import { HomeworkChecklistRow } from "./HomeworkChecklistRow";
import { resolveToneColor, type StudentScenarioData } from "./types";

type WeeklyRhythmPrototypeProps = {
  data: StudentScenarioData;
  completedHomeworkIds: readonly string[];
  onToggleHomework: (id: string) => void;
};

export function WeeklyRhythmPrototype({ data, completedHomeworkIds, onToggleHomework }: WeeklyRhythmPrototypeProps) {
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(1);
  const activeDay = data.weekDays.find(d => d.dayIndex === selectedDayIndex) ?? data.weekDays[0];

  return (
    <View style={styles.stack}>
      <Card style={styles.stripCard}>
        <SectionHeader title="Haftalık Ders & Teslim Nabzı" />

        <View accessibilityRole="tablist" style={styles.dayStripRow}>
          {data.weekDays.map(day => {
            const selected = day.dayIndex === selectedDayIndex;
            const hasHw = data.homeworkList.some(hw => hw.dayIndex === day.dayIndex);
            const hasExam = data.upcomingExams.some(ex => ex.dayIndex === day.dayIndex);
            const a11yDetails = [
              `${day.lessons.length} ders`,
              hasHw ? "ödev teslimi var" : null,
              hasExam ? "sınav var" : null,
            ]
              .filter(Boolean)
              .join(", ");

            return (
              <Pressable
                key={day.dayIndex}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                accessibilityLabel={`${day.fullName}, ${a11yDetails}`}
                onPress={() => setSelectedDayIndex(day.dayIndex)}
                style={({ pressed }) => [styles.dayCell, selected && styles.dayCellSelected, pressed && styles.pressed]}
              >
                <Text style={[styles.dayShort, selected && styles.dayTextSelected]}>{day.shortName}</Text>
                <Text style={[styles.dayNum, selected && styles.dayTextSelected]}>{day.dateNum}</Text>
                <View style={styles.iconsRow}>
                  {day.lessons.length > 0 ? (
                    <Ionicons
                      name="book-outline"
                      size={11}
                      color={selected ? mobileTheme.colors.onPrimary : mobileTheme.colors.primary}
                    />
                  ) : null}
                  {hasHw ? (
                    <Ionicons
                      name="document-text-outline"
                      size={11}
                      color={selected ? mobileTheme.colors.onPrimary : mobileTheme.colors.warning}
                    />
                  ) : null}
                  {hasExam ? (
                    <Ionicons
                      name="alarm-outline"
                      size={11}
                      color={selected ? mobileTheme.colors.onPrimary : mobileTheme.colors.danger}
                    />
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <Ionicons name="book-outline" size={13} color={mobileTheme.colors.primary} />
            <Text style={styles.legendText}>Ders</Text>
          </View>
          <View style={styles.legendItem}>
            <Ionicons name="document-text-outline" size={13} color={mobileTheme.colors.warning} />
            <Text style={styles.legendText}>Ödev Teslimi</Text>
          </View>
          <View style={styles.legendItem}>
            <Ionicons name="alarm-outline" size={13} color={mobileTheme.colors.danger} />
            <Text style={styles.legendText}>Sınav</Text>
          </View>
        </View>
      </Card>

      <Card>
        <SectionHeader title={`${activeDay.fullName} Dersleri`} />

        {activeDay.lessons.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="sunny-outline" size={26} color={mobileTheme.colors.textMuted} />
            <Text style={styles.emptyText}>{activeDay.fullName} günü için ders saati bulunmuyor.</Text>
          </View>
        ) : (
          <View style={styles.listCol}>
            {activeDay.lessons.map(lesson => (
              <View key={lesson.id} style={styles.lessonBlock}>
                <View style={[styles.colorRibbon, { backgroundColor: resolveToneColor(lesson.tone) }]} />
                <View style={styles.lessonClockCol}>
                  <Text style={styles.clockStart}>{lesson.startTime}</Text>
                  <Text style={styles.clockEnd}>{lesson.endTime}</Text>
                </View>
                <View style={styles.lessonBody}>
                  <Text style={styles.lessonName}>{lesson.courseName}</Text>
                  <Text style={styles.lessonSub}>
                    {lesson.periodIndex}. Ders · {lesson.room} · {lesson.teacher}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </Card>

      <Card>
        <SectionHeader title="Haftanın Teslim, Sınav & Not Özeti" />
        <View style={styles.listCol}>
          {data.homeworkList.map(hw => (
            <HomeworkChecklistRow
              key={hw.id}
              item={hw}
              completed={completedHomeworkIds.includes(hw.id)}
              onToggle={onToggleHomework}
            />
          ))}
          {data.upcomingExams.map(exam => (
            <ExamCountdownRow key={exam.id} exam={exam} />
          ))}
          {data.recentGrades.map(grade => (
            <GradeResultRow key={grade.id} grade={grade} />
          ))}
        </View>
      </Card>
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: mobileTheme.spacing.md },
  stripCard: { gap: 12 },
  dayStripRow: { flexDirection: "row", gap: 6 },
  dayCell: {
    flex: 1,
    minHeight: 68,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  dayCellSelected: { backgroundColor: mobileTheme.colors.primary, borderColor: mobileTheme.colors.primary },
  pressed: { opacity: 0.75 },
  dayShort: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.textSecondary },
  dayNum: {
    ...mobileTheme.type.label,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  dayTextSelected: { color: mobileTheme.colors.onPrimary },
  iconsRow: { flexDirection: "row", gap: 2, minHeight: 12, alignItems: "center" },
  legendRow: { flexDirection: "row", justifyContent: "center", gap: 16 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  emptyBox: { alignItems: "center", paddingVertical: 16, gap: 6 },
  emptyText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, textAlign: "center" },
  listCol: { gap: 8 },
  lessonBlock: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  colorRibbon: { width: 4, height: 34, borderRadius: 2 },
  lessonClockCol: { width: 46 },
  clockStart: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  clockEnd: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, fontVariant: ["tabular-nums"] },
  lessonBody: { flex: 1, gap: 2 },
  lessonName: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  lessonSub: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
}));
