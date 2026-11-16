import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { CourseSlotDto } from "@personalhub/api-client";
import {
  daysBetweenKeys,
  generateCoursePeriodSlots,
  logicalDayKey,
  logicalMinutesOfDay,
  parseClock,
  type CourseSettingsData,
} from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { TodayAreaPlanWidget } from "@/features/plan";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";
import { resolveCourseColor, toCourseDayOfWeekFromDateKey } from "./api";
import type { CourseExamDate } from "./courseExamPreferences";
import type { CourseHomework } from "./courseHomeworkPreferences";
import { CourseExamCountdownRow, CourseGradeResultRow, CourseHomeworkChecklistRow } from "./CourseOverviewTowerRows";
import type { CourseTab } from "./CoursesBottomNav";

type CoursesOverviewTabProps = {
  slots: readonly CourseSlotDto[];
  settings: CourseSettingsData;
  homeworkList: readonly CourseHomework[];
  examDates: readonly CourseExamDate[];
  onNavigateTab?: (tab: CourseTab) => void;
  onAddHomework?: () => void;
  onAddExam?: () => void;
  onToggleHomeworkComplete: (id: string) => void;
};

type TodayLessonItem = {
  periodIndex: number;
  courseName: string;
  startTime: string;
  endTime: string;
  room: string | null;
  teacher: string | null;
  color: string | undefined;
  status: "past" | "current" | "next" | "upcoming";
  remainingMinutes?: number;
  startsInMinutes?: number;
};

export function CoursesOverviewTab({
  slots,
  settings,
  homeworkList,
  examDates,
  onToggleHomeworkComplete,
}: CoursesOverviewTabProps) {
  const [showPastLessons, setShowPastLessons] = useState(false);
  const now = useNow();
  const todayKey = logicalDayKey(now);
  const todayDayOfWeek = toCourseDayOfWeekFromDateKey(todayKey);
  const nowMinutes = logicalMinutesOfDay(now);

  const todayLessons = useMemo((): readonly TodayLessonItem[] => {
    const periodSlots = generateCoursePeriodSlots(settings, todayDayOfWeek, slots as CourseSlotDto[]);
    const assigned = periodSlots.filter(s => s.assignment !== null);
    const nextSlotPeriod = assigned.find(s => {
      const startMin = parseClock(s.startTime);
      return startMin !== null && startMin > nowMinutes;
    })?.periodIndex;

    return assigned.map(slot => {
      const startMin = parseClock(slot.startTime);
      const endMin = parseClock(slot.endTime);
      let status: TodayLessonItem["status"] = "upcoming";
      let remainingMinutes: number | undefined;
      let startsInMinutes: number | undefined;

      if (endMin !== null && nowMinutes >= endMin) {
        status = "past";
      } else if (startMin !== null && endMin !== null && nowMinutes >= startMin && nowMinutes < endMin) {
        status = "current";
        remainingMinutes = Math.max(0, endMin - nowMinutes);
      } else if (slot.periodIndex === nextSlotPeriod && startMin !== null) {
        status = "next";
        startsInMinutes = Math.max(0, startMin - nowMinutes);
      }

      return {
        periodIndex: slot.periodIndex,
        courseName: slot.assignment?.courseName ?? "Ders",
        startTime: slot.startTime,
        endTime: slot.endTime,
        room: slot.assignment?.room ?? null,
        teacher: slot.assignment?.teacher ?? null,
        color: slot.assignment?.color,
        status,
        remainingMinutes,
        startsInMinutes,
      };
    });
  }, [settings, todayDayOfWeek, slots, nowMinutes]);

  const statusBannerTitle = useMemo((): string => {
    if (todayLessons.length === 0) return "Bugün ders programın boş";

    const currentLesson = todayLessons.find(l => l.status === "current");
    if (currentLesson) {
      return `Şu an ${currentLesson.courseName} dersindesin · ${currentLesson.remainingMinutes ?? 0} dk kaldı`;
    }

    const nextLesson = todayLessons.find(l => l.status === "next");
    if (nextLesson) {
      const mins = nextLesson.startsInMinutes ?? 0;
      const hours = Math.floor(mins / 60);
      const remMins = mins % 60;
      const timeStr = hours > 0 ? `${hours} sa ${remMins} dk sonra` : `${remMins} dk sonra`;
      const hasPast = todayLessons.some(l => l.status === "past");
      return hasPast
        ? `Teneffüstesin · ${timeStr} ${nextLesson.courseName} başlıyor`
        : `İlk ders ${timeStr} başlıyor (${nextLesson.startTime} · ${nextLesson.courseName})`;
    }

    return `Bugünkü ${todayLessons.length} dersin tamamlandı`;
  }, [todayLessons]);

  const pastLessons = useMemo(() => todayLessons.filter(l => l.status === "past"), [todayLessons]);
  const remainingLessons = useMemo(() => todayLessons.filter(l => l.status !== "past"), [todayLessons]);
  const visibleLessons = showPastLessons ? todayLessons : remainingLessons;

  const upcomingExams = useMemo(
    () =>
      [...examDates]
        .filter(e => e.score === undefined && daysBetweenKeys(todayKey, e.dateKey) >= 0)
        .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
        .slice(0, 3),
    [examDates, todayKey]
  );

  const recentGrades = useMemo(
    () =>
      [...examDates]
        .filter(e => e.score !== undefined)
        .sort((a, b) => b.dateKey.localeCompare(a.dateKey))
        .slice(0, 3),
    [examDates]
  );

  return (
    <View style={styles.stack}>
      {/* Günün Planı Odak Kartı (Dersler) */}
      <TodayAreaPlanWidget module="courses" />

      {/* Kule 1: Bugünün Kalan Dersleri */}
      <Card style={styles.towerCard}>
        <View style={styles.towerHeader}>
          <View style={styles.stepCircle}>
            <Text style={styles.stepCircleText}>1</Text>
          </View>
          <View style={styles.towerTitleCol}>
            <Text style={styles.towerTitle}>Bugünün Kalan Dersleri</Text>
            <Text style={styles.towerSub}>{statusBannerTitle}</Text>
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
            <Ionicons
              name={todayLessons.length === 0 ? "sunny-outline" : "checkmark-circle-outline"}
              size={24}
              color={todayLessons.length === 0 ? mobileTheme.colors.textSecondary : mobileTheme.colors.success}
            />
            <Text style={styles.calmEmptyText}>
              {todayLessons.length === 0
                ? "Bugün için planlanmış ders saati yok. Şimdi 2. adımdaki ödev teslimlerine geçebilirsin."
                : "Bugün için kalan ders saati yok. Şimdi 2. adımdaki ödev teslimlerine geçebilirsin."}
            </Text>
          </View>
        ) : (
          <View style={styles.listCol}>
            {visibleLessons.map(lesson => {
              const isCurrent = lesson.status === "current";
              const metaParts = [`${lesson.startTime}–${lesson.endTime}`, lesson.room, lesson.teacher].filter(Boolean);

              return (
                <View key={lesson.periodIndex} style={[styles.lessonRow, isCurrent && styles.lessonRowCurrent]}>
                  <View style={[styles.lessonBar, { backgroundColor: resolveCourseColor(lesson.color) }]} />
                  <View style={styles.lessonInfo}>
                    <Text style={styles.lessonTitle}>
                      {lesson.periodIndex}. Ders · {lesson.courseName}
                    </Text>
                    <Text style={styles.lessonMeta}>{metaParts.join(" · ")}</Text>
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

      {/* Kule 2: Teslim Edilecek Ödevler */}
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

        {homeworkList.length === 0 ? (
          <View style={styles.calmEmptyBox}>
            <Ionicons name="warning-outline" size={24} color={mobileTheme.colors.warning} />
            <Text style={styles.calmEmptyText}>Ödev ve teslim takibi henüz sunucu (API) verisiyle beslenmiyor.</Text>
          </View>
        ) : (
          <View style={styles.listCol}>
            {homeworkList.map(hw => (
              <CourseHomeworkChecklistRow
                key={hw.id}
                item={hw}
                todayKey={todayKey}
                onToggle={onToggleHomeworkComplete}
              />
            ))}
          </View>
        )}
      </Card>

      {/* Kule 3: Sınav Hazırlığı & Not Karnesi */}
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

        {upcomingExams.length === 0 && recentGrades.length === 0 ? (
          <View style={styles.calmEmptyBox}>
            <Ionicons name="warning-outline" size={24} color={mobileTheme.colors.warning} />
            <Text style={styles.calmEmptyText}>
              Ders sınav takvimi ve sınav/quiz sonuçları henüz sunucu (API) verisiyle beslenmiyor.
            </Text>
          </View>
        ) : (
          <View style={styles.listCol}>
            {upcomingExams.map(exam => (
              <CourseExamCountdownRow key={exam.id} exam={exam} todayKey={todayKey} />
            ))}
            {recentGrades.map(grade => (
              <CourseGradeResultRow key={grade.id} exam={grade} />
            ))}
          </View>
        )}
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
  pastToggleText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.textSecondary, flex: 1 },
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
  nowBadgeText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.onPrimary },
}));
