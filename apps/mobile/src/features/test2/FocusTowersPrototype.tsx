import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import { ExamCountdownRow } from "./ExamCountdownRow";
import { GradeResultRow } from "./GradeResultRow";
import { HomeworkChecklistRow } from "./HomeworkChecklistRow";
import { resolveToneColor, type StudentScenarioData } from "./types";

type FocusTowersPrototypeProps = {
  data: StudentScenarioData;
  completedHomeworkIds: readonly string[];
  onToggleHomework: (id: string) => void;
};

export function FocusTowersPrototype({ data, completedHomeworkIds, onToggleHomework }: FocusTowersPrototypeProps) {
  const [showPastLessons, setShowPastLessons] = useState(false);

  const pastLessons = data.todayLessons.filter(l => l.status === "past");
  const remainingLessons = data.todayLessons.filter(l => l.status !== "past");
  const visibleLessons = showPastLessons ? data.todayLessons : remainingLessons;

  return (
    <View style={styles.stack}>
      <Card style={styles.towerCard}>
        <View style={styles.towerHeader}>
          <View style={styles.stepCircle}>
            <Text style={styles.stepCircleText}>1</Text>
          </View>
          <View style={styles.towerTitleCol}>
            <Text style={styles.towerTitle}>Bugünün Kalan Dersleri</Text>
            <Text style={styles.towerSub}>{data.statusBannerTitle}</Text>
          </View>
        </View>

        {pastLessons.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showPastLessons }}
            accessibilityLabel={
              showPastLessons ? "Tamamlanan dersleri gizle" : `Tamamlanan ${pastLessons.length} dersi göster`
            }
            onPress={() => setShowPastLessons(prev => !prev)}
            style={({ pressed }) => [styles.pastToggleBtn, pressed && styles.pressed]}
          >
            <Ionicons name="checkmark-done-outline" size={16} color={mobileTheme.colors.success} />
            <Text style={styles.pastToggleText}>
              {showPastLessons
                ? `Tamamlanan ${pastLessons.length} dersi gizle`
                : `Tamamlanan ${pastLessons.length} ders gizlendi (Göster)`}
            </Text>
            <Ionicons
              name={showPastLessons ? "chevron-up" : "chevron-down"}
              size={16}
              color={mobileTheme.colors.textSecondary}
            />
          </Pressable>
        ) : null}

        {visibleLessons.length === 0 ? (
          <View style={styles.calmEmptyBox}>
            <Ionicons name="checkmark-circle-outline" size={24} color={mobileTheme.colors.success} />
            <Text style={styles.calmEmptyText}>
              Bugün için kalan ders saati yok. Şimdi 2. adımdaki ödev teslimlerine geçebilirsin.
            </Text>
          </View>
        ) : (
          <View style={styles.listCol}>
            {visibleLessons.map(lesson => {
              const isCurrent = lesson.status === "current";
              return (
                <View key={lesson.id} style={[styles.lessonRow, isCurrent && styles.lessonRowCurrent]}>
                  <View style={[styles.lessonBar, { backgroundColor: resolveToneColor(lesson.tone) }]} />
                  <View style={styles.lessonInfo}>
                    <Text style={styles.lessonTitle}>
                      {lesson.periodIndex}. Ders · {lesson.courseName}
                    </Text>
                    <Text style={styles.lessonMeta}>
                      {lesson.startTime}–{lesson.endTime} · {lesson.room} · {lesson.teacher}
                    </Text>
                  </View>
                  {isCurrent ? (
                    <View style={styles.nowBadge}>
                      <Text style={styles.nowBadgeText}>Şimdi</Text>
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        )}
      </Card>

      <Card style={styles.towerCard}>
        <View style={styles.towerHeader}>
          <View style={styles.stepCircle}>
            <Text style={styles.stepCircleText}>2</Text>
          </View>
          <View style={styles.towerTitleCol}>
            <Text style={styles.towerTitle}>Teslim Edilecek Ödevler</Text>
            <Text style={styles.towerSub}>Tamamladığın ödeve dokunarak listeden düşür</Text>
          </View>
        </View>
        <View style={styles.listCol}>
          {data.homeworkList.map(hw => (
            <HomeworkChecklistRow
              key={hw.id}
              item={hw}
              completed={completedHomeworkIds.includes(hw.id)}
              onToggle={onToggleHomework}
            />
          ))}
        </View>
      </Card>

      <Card style={styles.towerCard}>
        <View style={styles.towerHeader}>
          <View style={styles.stepCircle}>
            <Text style={styles.stepCircleText}>3</Text>
          </View>
          <View style={styles.towerTitleCol}>
            <Text style={styles.towerTitle}>Sınav Hazırlığı & Not Karnesi</Text>
            <Text style={styles.towerSub}>Yaklaşan sınavların ve son açıklanan puanların</Text>
          </View>
        </View>
        <View style={styles.listCol}>
          {data.upcomingExams.map(exam => (
            <ExamCountdownRow key={exam.id} exam={exam} />
          ))}
          {data.recentGrades.map(grade => (
            <GradeResultRow key={grade.id} grade={grade} showProgress />
          ))}
        </View>
      </Card>
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: mobileTheme.spacing.md },
  towerCard: { gap: 12 },
  towerHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  stepCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: mobileTheme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  stepCircleText: {
    ...mobileTheme.type.label,
    fontWeight: "800",
    color: mobileTheme.colors.onPrimary,
    fontVariant: ["tabular-nums"],
  },
  towerTitleCol: { flex: 1, gap: 2 },
  towerTitle: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  towerSub: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  pastToggleBtn: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  pressed: { opacity: 0.75 },
  pastToggleText: { ...mobileTheme.type.caption, fontWeight: "600", color: mobileTheme.colors.textSecondary, flex: 1 },
  calmEmptyBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  calmEmptyText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, flex: 1 },
  listCol: { gap: 8 },
  lessonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  lessonRowCurrent: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  lessonBar: { width: 4, height: 34, borderRadius: 2 },
  lessonInfo: { flex: 1, gap: 2 },
  lessonTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  lessonMeta: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  nowBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primary,
  },
  nowBadgeText: { ...mobileTheme.type.caption, fontWeight: "800", color: mobileTheme.colors.onPrimary },
}));
