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

type DailyNotebookPrototypeProps = {
  data: StudentScenarioData;
  completedHomeworkIds: readonly string[];
  onToggleHomework: (id: string) => void;
};

export function DailyNotebookPrototype({ data, completedHomeworkIds, onToggleHomework }: DailyNotebookPrototypeProps) {
  const [selectedDay, setSelectedDay] = useState<"today" | "tomorrow">("today");
  const lessons = selectedDay === "today" ? data.todayLessons : data.tomorrowLessons;
  const dayHomework = data.homeworkList.filter(hw =>
    selectedDay === "today" ? hw.dueLabel === "Bugün" : hw.dueLabel === "Yarın"
  );

  return (
    <View style={styles.stack}>
      <Card style={styles.topCard}>
        <View accessibilityRole="tablist" style={styles.segmentRow}>
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: selectedDay === "today" }}
            accessibilityLabel="Bugünün ders ve teslim akışı"
            onPress={() => setSelectedDay("today")}
            style={({ pressed }) => [
              styles.segmentBtn,
              selectedDay === "today" && styles.segmentBtnActive,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name="today-outline"
              size={16}
              color={selectedDay === "today" ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
            />
            <Text style={[styles.segmentText, selectedDay === "today" && styles.segmentTextActive]}>
              Bugün ({data.todayLessons.length} ders)
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: selectedDay === "tomorrow" }}
            accessibilityLabel="Yarının ders ve hazırlık akışı"
            onPress={() => setSelectedDay("tomorrow")}
            style={({ pressed }) => [
              styles.segmentBtn,
              selectedDay === "tomorrow" && styles.segmentBtnActive,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name="sunny-outline"
              size={16}
              color={selectedDay === "tomorrow" ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
            />
            <Text style={[styles.segmentText, selectedDay === "tomorrow" && styles.segmentTextActive]}>
              Yarına Hazırlık ({data.tomorrowLessons.length} ders)
            </Text>
          </Pressable>
        </View>

        <View style={styles.bannerStrip}>
          <Ionicons name="compass-outline" size={18} color={mobileTheme.colors.primaryDeep} />
          <View style={styles.bannerCopy}>
            <Text style={styles.bannerTitle}>
              {selectedDay === "today" ? data.statusBannerTitle : "Yarın ilk ders 09:00 Edebiyat (A-104)"}
            </Text>
            <Text style={styles.bannerSubtitle}>
              {selectedDay === "today"
                ? data.statusBannerSubtitle
                : "Yarın öğleden önce 45 dk boş dersin var; Fizik ödevi için değerlendirebilirsin."}
            </Text>
          </View>
        </View>
      </Card>

      <Card>
        <SectionHeader title={selectedDay === "today" ? "Bugünün Zaman Çizgisi" : "Yarının Zaman Çizgisi"} />

        {lessons.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="cafe-outline" size={28} color={mobileTheme.colors.primary} />
            <Text style={styles.emptyTitle}>Bugün ders saatin yok</Text>
            <Text style={styles.emptySubtitle}>Günün ödev teslimi ve sınav hazırlığı aşağıda listeleniyor.</Text>
          </View>
        ) : (
          <View style={styles.timelineCol}>
            {lessons.map(lesson => {
              const isCurrent = lesson.status === "current";
              const isPast = lesson.status === "past";
              const color = resolveToneColor(lesson.tone);

              return (
                <View key={lesson.id} style={styles.timelineGroup}>
                  <View style={styles.timelineRow}>
                    <View style={styles.timeAxis}>
                      <Text style={styles.timeStart}>{lesson.startTime}</Text>
                      <Text style={styles.timeEnd}>{lesson.endTime}</Text>
                    </View>
                    <View style={styles.nodeCol}>
                      <View style={[styles.nodeDot, { borderColor: color }, isCurrent && { backgroundColor: color }]} />
                      <View style={styles.nodeLine} />
                    </View>
                    <View
                      style={[styles.lessonBox, isCurrent && styles.lessonBoxCurrent, isPast && styles.lessonBoxPast]}
                    >
                      <View style={styles.lessonTopRow}>
                        <Text style={styles.lessonTitle}>{lesson.courseName}</Text>
                        <Text style={styles.lessonPeriodBadge}>
                          {isCurrent ? "Şu an" : isPast ? "Bitti ✓" : `${lesson.periodIndex}. Ders`}
                        </Text>
                      </View>
                      <Text style={styles.lessonMeta}>
                        {lesson.room} · {lesson.teacher}
                      </Text>
                    </View>
                  </View>

                  {lesson.breakAfterMinutes && lesson.breakAfterMinutes >= 20 ? (
                    <View style={styles.breakHintRow}>
                      <Ionicons name="sparkles-outline" size={14} color={mobileTheme.colors.primaryDeep} />
                      <Text style={styles.breakHintText}>
                        {lesson.breakAfterMinutes} dk ara · Kısa tekrar veya ödev kontrolü için uygun boşluk
                      </Text>
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        )}

        <View style={styles.dayDeliverablesCol}>
          {dayHomework.map(hw => (
            <HomeworkChecklistRow
              key={hw.id}
              item={hw}
              completed={completedHomeworkIds.includes(hw.id)}
              onToggle={onToggleHomework}
            />
          ))}
        </View>
      </Card>

      <Card>
        <SectionHeader title="Sınavlar & Son Notlar" />
        <View style={styles.bottomSplit}>
          {data.upcomingExams.map(exam => (
            <ExamCountdownRow key={exam.id} exam={exam} />
          ))}
          {data.recentGrades.slice(0, 1).map(grade => (
            <GradeResultRow key={grade.id} grade={grade} />
          ))}
        </View>
      </Card>
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: mobileTheme.spacing.md },
  topCard: { gap: mobileTheme.spacing.sm },
  segmentRow: { flexDirection: "row", gap: 8 },
  segmentBtn: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  segmentBtnActive: { backgroundColor: mobileTheme.colors.primary, borderColor: mobileTheme.colors.primary },
  pressed: { opacity: 0.75 },
  segmentText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.textSecondary },
  segmentTextActive: { color: mobileTheme.colors.onPrimary },
  bannerStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  bannerCopy: { flex: 1, gap: 2 },
  bannerTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  bannerSubtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  emptyBox: { alignItems: "center", paddingVertical: 16, gap: 6 },
  emptyTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  emptySubtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, textAlign: "center" },
  timelineCol: { gap: 10 },
  timelineGroup: { gap: 6 },
  timelineRow: { flexDirection: "row", alignItems: "stretch", gap: 10 },
  timeAxis: { width: 46, justifyContent: "center" },
  timeStart: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  timeEnd: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, fontVariant: ["tabular-nums"] },
  nodeCol: { width: 14, alignItems: "center" },
  nodeDot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, marginTop: 4 },
  nodeLine: { flex: 1, width: 2, backgroundColor: mobileTheme.colors.border, marginTop: 4 },
  lessonBox: {
    flex: 1,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 4,
  },
  lessonBoxCurrent: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  lessonBoxPast: { opacity: 0.65 },
  lessonTopRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  lessonTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  lessonPeriodBadge: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.primaryDeep },
  lessonMeta: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  breakHintRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginLeft: 70,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  breakHintText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, flex: 1 },
  dayDeliverablesCol: { gap: 8, marginTop: 4 },
  bottomSplit: { gap: 8 },
}));
