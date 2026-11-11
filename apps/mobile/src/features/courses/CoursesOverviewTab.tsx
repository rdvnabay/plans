import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { CourseDto, CourseSlotDto } from "@personalhub/api-client";
import {
  daysBetweenKeys,
  fromDateKey,
  generateCoursePeriodSlots,
  logicalDayKey,
  logicalMinutesOfDay,
  parseClock,
  toDateKey,
  type CourseSettingsData,
} from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatRow, StatTile } from "@/components/ui/StatTile";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";
import { resolveCourseColor, toCourseDayOfWeekFromDateKey } from "./api";
import type { CourseExamDate } from "./courseExamPreferences";
import type { CourseHomework } from "./courseHomeworkPreferences";
import type { CourseTab } from "./CoursesBottomNav";

type CoursesOverviewTabProps = {
  courses: readonly CourseDto[];
  slots: readonly CourseSlotDto[];
  settings: CourseSettingsData;
  homeworkList: readonly CourseHomework[];
  examDates: readonly CourseExamDate[];
  onNavigateTab: (tab: CourseTab) => void;
  onAddCourse: () => void;
  onAddHomework: () => void;
  onAddExam: () => void;
  onToggleHomeworkComplete: (id: string) => void;
};

const EXAM_TYPE_LABELS: Record<CourseExamDate["examType"], string> = {
  vize: "Vize",
  final: "Final",
  yazili1: "1. Yazılı",
  yazili2: "2. Yazılı",
  quiz: "Quiz",
  sozlu: "Sözlü",
  other: "Sınav",
};

function getScoreColor(score: number, maxScore = 100): string {
  const percentage = maxScore > 0 ? (score / maxScore) * 100 : score;
  if (percentage >= 85) return mobileTheme.colors.success;
  if (percentage >= 70) return mobileTheme.colors.primary;
  if (percentage >= 50) return mobileTheme.colors.warning;
  return mobileTheme.colors.danger;
}

export function CoursesOverviewTab({
  courses,
  slots,
  settings,
  homeworkList,
  examDates,
  onNavigateTab,
  onAddCourse,
  onAddHomework,
  onAddExam,
  onToggleHomeworkComplete,
}: CoursesOverviewTabProps) {
  const now = useNow();
  const todayKey = toDateKey(now);
  const todayDayOfWeek = toCourseDayOfWeekFromDateKey(logicalDayKey(now));
  const nowMinutes = logicalMinutesOfDay(now);

  // Bugünkü ders slotları
  const todaySlots = useMemo(() => {
    const periodSlots = generateCoursePeriodSlots(settings, todayDayOfWeek, slots as CourseSlotDto[]);
    return periodSlots.filter(s => s.assignment !== null);
  }, [settings, todayDayOfWeek, slots]);

  // Şu anki veya sıradaki dersi bul
  const currentOrNextStatus = useMemo(() => {
    if (todaySlots.length === 0) return null;

    const currentSlot = todaySlots.find(s => {
      const startMin = parseClock(s.startTime);
      const endMin = parseClock(s.endTime);
      return startMin !== null && endMin !== null && nowMinutes >= startMin && nowMinutes < endMin;
    });

    if (currentSlot) {
      const endMin = parseClock(currentSlot.endTime) ?? nowMinutes;
      const minutesRemaining = Math.max(0, endMin - nowMinutes);
      return {
        type: "current" as const,
        slot: currentSlot,
        note: `${minutesRemaining} dk kaldı (Bitiş: ${currentSlot.endTime})`,
      };
    }

    const nextSlot = todaySlots.find(s => {
      const startMin = parseClock(s.startTime);
      return startMin !== null && startMin > nowMinutes;
    });

    if (nextSlot) {
      const startMin = parseClock(nextSlot.startTime) ?? nowMinutes;
      const minutesUntil = Math.max(0, startMin - nowMinutes);
      const hoursUntil = Math.floor(minutesUntil / 60);
      const minsRem = minutesUntil % 60;
      const timeStr = hoursUntil > 0 ? `${hoursUntil} sa ${minsRem} dk sonra` : `${minsRem} dk sonra`;
      return {
        type: "next" as const,
        slot: nextSlot,
        note: `${timeStr} başlıyor (${nextSlot.startTime})`,
      };
    }

    return {
      type: "finished" as const,
      slot: null,
      note: "Bugünkü tüm dersler tamamlandı",
    };
  }, [todaySlots, nowMinutes]);

  // Bekleyen ve yaklaşan ödevler
  const pendingHomework = useMemo(() => {
    return [...homeworkList]
      .filter(h => !h.completed)
      .sort((a, b) => a.dueDateKey.localeCompare(b.dueDateKey))
      .slice(0, 3);
  }, [homeworkList]);

  // Yaklaşan sınavlar (geçmiştekiler hariç)
  const upcomingExams = useMemo(() => {
    return [...examDates]
      .filter(e => daysBetweenKeys(todayKey, e.dateKey) >= 0)
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
      .slice(0, 3);
  }, [examDates, todayKey]);

  // Son açıklanan sınav ve quiz sonuçları
  const recentExamResults = useMemo(() => {
    return [...examDates]
      .filter(e => e.score !== undefined)
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey))
      .slice(0, 3);
  }, [examDates]);

  // Ders başına haftalık saat sayıları
  const courseWeeklyHoursMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const slot of slots) {
      if (slot.courseId) {
        map.set(slot.courseId, (map.get(slot.courseId) ?? 0) + 1);
      }
    }
    return map;
  }, [slots]);

  const totalWeeklyHours = slots.length;
  const pendingHomeworkCount = homeworkList.filter(h => !h.completed).length;
  const upcomingExamsCount = upcomingExams.length;

  return (
    <View style={styles.container}>
      {/* 1. Özet Sayaçları */}
      <StatRow>
        <StatTile label="Kayıtlı Ders" value={String(courses.length)} />
        <StatTile label="Haftalık Saat" value={String(totalWeeklyHours)} />
        <StatTile label="Bekleyen Ödev" value={String(pendingHomeworkCount)} />
        <StatTile label="Yaklaşan Sınav" value={String(upcomingExamsCount)} />
      </StatRow>

      {/* 2. Günün Ders Durumu & Canlı Akış Kartı */}
      <Card style={styles.heroCard}>
        <SectionHeader title="Bugünün Dersleri" actionLabel="Tüm Program" onAction={() => onNavigateTab("timetable")} />

        {currentOrNextStatus?.type === "current" && currentOrNextStatus.slot && (
          <View style={styles.activeLessonBanner}>
            <View style={styles.pulseIndicator}>
              <View style={styles.pulseDot} />
              <Text style={styles.pulseText}>ŞU AN DERSTESİN</Text>
            </View>
            <View style={styles.activeLessonContent}>
              <View
                style={[
                  styles.courseColorBar,
                  { backgroundColor: resolveCourseColor(currentOrNextStatus.slot.assignment?.color) },
                ]}
              />
              <View style={styles.activeLessonDetails}>
                <Text style={styles.activeLessonTitle}>{currentOrNextStatus.slot.assignment?.courseName}</Text>
                <Text style={styles.activeLessonSubtitle}>
                  {currentOrNextStatus.slot.periodIndex}. Ders · {currentOrNextStatus.note}
                </Text>
                {(currentOrNextStatus.slot.assignment?.room || currentOrNextStatus.slot.assignment?.teacher) && (
                  <View style={styles.metaRow}>
                    {currentOrNextStatus.slot.assignment?.room && (
                      <View style={styles.metaBadge}>
                        <Ionicons name="location-outline" size={13} color={mobileTheme.colors.textSecondary} />
                        <Text style={styles.metaBadgeText}>{currentOrNextStatus.slot.assignment.room}</Text>
                      </View>
                    )}
                    {currentOrNextStatus.slot.assignment?.teacher && (
                      <View style={styles.metaBadge}>
                        <Ionicons name="person-outline" size={13} color={mobileTheme.colors.textSecondary} />
                        <Text style={styles.metaBadgeText}>{currentOrNextStatus.slot.assignment.teacher}</Text>
                      </View>
                    )}
                  </View>
                )}
              </View>
            </View>
          </View>
        )}

        {currentOrNextStatus?.type === "next" && currentOrNextStatus.slot && (
          <View style={styles.nextLessonBanner}>
            <View style={styles.nextLessonHeader}>
              <Ionicons name="time-outline" size={16} color={mobileTheme.colors.primary} />
              <Text style={styles.nextLessonTag}>SIRADAKİ DERS: {currentOrNextStatus.note}</Text>
            </View>
            <Text style={styles.nextLessonTitle}>{currentOrNextStatus.slot.assignment?.courseName}</Text>
            <Text style={styles.nextLessonMeta}>
              {currentOrNextStatus.slot.periodIndex}. Ders · {currentOrNextStatus.slot.startTime} -{" "}
              {currentOrNextStatus.slot.endTime}
              {currentOrNextStatus.slot.assignment?.room ? ` · ${currentOrNextStatus.slot.assignment.room}` : ""}
            </Text>
          </View>
        )}

        {todaySlots.length === 0 ? (
          <View style={styles.emptyDayBox}>
            <Ionicons name="sunny-outline" size={32} color={mobileTheme.colors.textMuted} />
            <Text style={styles.emptyDayTitle}>Bugün dersin bulunmuyor</Text>
            <Text style={styles.emptyDaySubtitle}>
              Bugün için planlanmış bir ders saati yok. Dinlenme, tekrar veya ödevlerine vakit ayırabilirsin.
            </Text>
          </View>
        ) : (
          <View style={styles.todaySlotsList}>
            {todaySlots.map(slot => {
              const endMin = parseClock(slot.endTime);
              const isCurrent =
                currentOrNextStatus?.type === "current" && currentOrNextStatus.slot?.periodIndex === slot.periodIndex;
              const isPast = endMin !== null && nowMinutes >= endMin;
              const color = resolveCourseColor(slot.assignment?.color);

              return (
                <View
                  key={slot.periodIndex}
                  style={[styles.slotItem, isCurrent && styles.slotItemCurrent, isPast && styles.slotItemPast]}
                >
                  <View style={styles.slotTimeCol}>
                    <Text style={[styles.slotTimeText, isPast && styles.textMuted]}>{slot.startTime}</Text>
                    <Text style={styles.slotTimeSub}>{slot.endTime}</Text>
                  </View>
                  <View style={[styles.slotColorBadge, { backgroundColor: color }]} />
                  <View style={styles.slotInfoCol}>
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.slotCourseName,
                        isCurrent && styles.slotCourseNameCurrent,
                        isPast && styles.textMuted,
                      ]}
                    >
                      {slot.assignment?.courseName}
                    </Text>
                    <Text numberOfLines={1} style={styles.slotMetaText}>
                      {slot.periodIndex}. Ders
                      {slot.assignment?.room ? ` · ${slot.assignment.room}` : ""}
                      {slot.assignment?.teacher ? ` · ${slot.assignment.teacher}` : ""}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </Card>

      {/* 3. Yaklaşan Ödevler Kartı */}
      <Card>
        <SectionHeader title="Yaklaşan Ödevler" actionLabel="Tüm Ödevler" onAction={() => onNavigateTab("homework")} />

        {pendingHomework.length === 0 ? (
          <View style={styles.emptyInlineBox}>
            <Ionicons name="checkmark-circle-outline" size={26} color={mobileTheme.colors.success} />
            <Text style={styles.emptyInlineText}>Bekleyen ders ödevin yok, harika gidiyorsun!</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Yeni ödev ekle"
              onPress={onAddHomework}
              style={styles.inlineAddBtn}
            >
              <Text style={styles.inlineAddBtnText}>+ Ödev Ekle</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.itemsList}>
            {pendingHomework.map(hw => {
              const daysLeft = daysBetweenKeys(todayKey, hw.dueDateKey);
              const isPast = daysLeft < 0;
              const isToday = daysLeft === 0;
              const isTomorrow = daysLeft === 1;

              const badgeText = isPast ? "Gecikti" : isToday ? "Bugün" : isTomorrow ? "Yarın" : `${daysLeft} gün kaldı`;

              const badgeColor =
                isPast || isToday
                  ? mobileTheme.colors.danger
                  : isTomorrow
                    ? mobileTheme.colors.warning
                    : mobileTheme.colors.textMuted;

              const dateObj = fromDateKey(hw.dueDateKey);
              const dateFormatted = dateObj.toLocaleDateString("tr-TR", {
                day: "numeric",
                month: "short",
              });

              return (
                <View key={hw.id} style={styles.itemRow}>
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: false }}
                    accessibilityLabel={`${hw.title} ödevini tamamla`}
                    onPress={() => onToggleHomeworkComplete(hw.id)}
                    style={styles.checkboxTouch}
                  >
                    <View style={styles.checkboxCircle}>
                      <Ionicons name="checkmark" size={14} color="transparent" />
                    </View>
                  </Pressable>

                  <View style={styles.itemMainCol}>
                    <Text numberOfLines={1} style={styles.itemTitle}>
                      {hw.title}
                    </Text>
                    <View style={styles.itemSubRow}>
                      <Text style={styles.itemCourseBadge}>{hw.courseName}</Text>
                      <Text style={styles.itemDot}>·</Text>
                      <Text style={styles.itemDateText}>
                        {dateFormatted}
                        {hw.dueTime ? ` ${hw.dueTime}` : ""}
                      </Text>
                    </View>
                  </View>

                  <View style={[styles.daysLeftPill, { borderColor: badgeColor }]}>
                    <Text style={[styles.daysLeftText, { color: badgeColor }]}>{badgeText}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </Card>

      {/* 4. Yaklaşan Sınavlar Kartı */}
      <Card>
        <SectionHeader title="Yaklaşan Sınavlar" actionLabel="Tüm Sınavlar" onAction={() => onNavigateTab("exams")} />

        {upcomingExams.length === 0 ? (
          <View style={styles.emptyInlineBox}>
            <Ionicons name="calendar-outline" size={26} color={mobileTheme.colors.textMuted} />
            <Text style={styles.emptyInlineText}>Planlanmış bir sınav tarihi bulunmuyor.</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Yeni sınav tarihi ekle"
              onPress={onAddExam}
              style={styles.inlineAddBtn}
            >
              <Text style={styles.inlineAddBtnText}>+ Sınav Ekle</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.itemsList}>
            {upcomingExams.map(exam => {
              const daysLeft = daysBetweenKeys(todayKey, exam.dateKey);
              const isToday = daysLeft === 0;
              const isTomorrow = daysLeft === 1;

              const badgeText = isToday ? "BUGÜN!" : isTomorrow ? "Yarın" : `${daysLeft} gün kaldı`;

              const badgeColor =
                isToday || isTomorrow
                  ? mobileTheme.colors.danger
                  : daysLeft <= 3
                    ? mobileTheme.colors.warning
                    : mobileTheme.colors.primary;

              const dateObj = fromDateKey(exam.dateKey);
              const dateFormatted = dateObj.toLocaleDateString("tr-TR", {
                day: "numeric",
                month: "short",
                weekday: "short",
              });

              return (
                <View key={exam.id} style={styles.itemRow}>
                  <View style={styles.examIconBox}>
                    <Ionicons name="alarm-outline" size={20} color={badgeColor} />
                  </View>

                  <View style={styles.itemMainCol}>
                    <Text numberOfLines={1} style={styles.itemTitle}>
                      {exam.courseName}
                    </Text>
                    <View style={styles.itemSubRow}>
                      <Text style={styles.examTypeBadge}>{EXAM_TYPE_LABELS[exam.examType] || "Sınav"}</Text>
                      <Text style={styles.itemDot}>·</Text>
                      <Text style={styles.itemDateText}>
                        {dateFormatted}
                        {exam.time ? ` · ${exam.time}` : ""}
                      </Text>
                      {exam.classroom ? (
                        <>
                          <Text style={styles.itemDot}>·</Text>
                          <Text style={styles.itemDateText}>{exam.classroom}</Text>
                        </>
                      ) : null}
                    </View>
                  </View>

                  <View
                    style={[
                      styles.daysLeftPill,
                      {
                        borderColor: badgeColor,
                        backgroundColor: isToday ? `${mobileTheme.colors.danger}15` : undefined,
                      },
                    ]}
                  >
                    <Text style={[styles.daysLeftText, { color: badgeColor, fontWeight: "700" }]}>{badgeText}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </Card>

      {/* 5. Sonuçlar ve Notlar Kartı */}
      <Card>
        <SectionHeader
          title="Sınav & Quiz Sonuçları"
          actionLabel="Tüm Notlar"
          onAction={() => onNavigateTab("exams")}
        />

        {recentExamResults.length === 0 ? (
          <View style={styles.emptyInlineBox}>
            <Ionicons name="ribbon-outline" size={26} color={mobileTheme.colors.textMuted} />
            <Text style={styles.emptyInlineText}>Henüz girilmiş bir sınav veya quiz sonucu yok.</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Sınav veya not ekle"
              onPress={onAddExam}
              style={styles.inlineAddBtn}
            >
              <Text style={styles.inlineAddBtnText}>+ Not / Sınav Ekle</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.itemsList}>
            {recentExamResults.map(exam => {
              const scoreColor = getScoreColor(exam.score!, exam.maxScore);
              const dateObj = fromDateKey(exam.dateKey);
              const dateFormatted = dateObj.toLocaleDateString("tr-TR", {
                day: "numeric",
                month: "short",
              });

              return (
                <View key={exam.id} style={styles.itemRow}>
                  <View style={[styles.examIconBox, { backgroundColor: `${scoreColor}15` }]}>
                    <Ionicons name="ribbon-outline" size={20} color={scoreColor} />
                  </View>

                  <View style={styles.itemMainCol}>
                    <Text numberOfLines={1} style={styles.itemTitle}>
                      {exam.courseName}
                    </Text>
                    <View style={styles.itemSubRow}>
                      <Text style={styles.examTypeBadge}>{EXAM_TYPE_LABELS[exam.examType] || "Sınav"}</Text>
                      <Text style={styles.itemDot}>·</Text>
                      <Text style={styles.itemDateText}>{dateFormatted}</Text>
                      {exam.feedback ? (
                        <>
                          <Text style={styles.itemDot}>·</Text>
                          <Text numberOfLines={1} style={[styles.itemDateText, { maxWidth: 120 }]}>
                            {exam.feedback}
                          </Text>
                        </>
                      ) : null}
                    </View>
                  </View>

                  <View style={[styles.daysLeftPill, { borderColor: scoreColor, backgroundColor: `${scoreColor}15` }]}>
                    <Text style={[styles.daysLeftText, { color: scoreColor, fontWeight: "700" }]}>
                      {exam.score}/{exam.maxScore ?? 100}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </Card>

      {/* 5. Tanımlı Dersler ve Haftalık Yük Kartı */}
      <Card>
        <SectionHeader title="Derslerim" actionLabel="+ Ders Ekle" onAction={onAddCourse} />

        {courses.length === 0 ? (
          <View style={styles.emptyInlineBox}>
            <Ionicons name="book-outline" size={26} color={mobileTheme.colors.textMuted} />
            <Text style={styles.emptyInlineText}>Henüz ders tanımlamadın.</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="İlk dersini ekle"
              onPress={onAddCourse}
              style={styles.inlineAddBtn}
            >
              <Text style={styles.inlineAddBtnText}>Ders Ekle</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.coursesGrid}>
            {courses.map(course => {
              const weeklyHours = courseWeeklyHoursMap.get(course.id) ?? 0;
              const color = resolveCourseColor(course.color);

              return (
                <View key={course.id} style={styles.courseChipCard}>
                  <View style={[styles.courseColorIndicator, { backgroundColor: color }]} />
                  <View style={styles.courseChipInfo}>
                    <Text numberOfLines={1} style={styles.courseChipTitle}>
                      {course.name}
                    </Text>
                    <Text numberOfLines={1} style={styles.courseChipSubtitle}>
                      {weeklyHours > 0 ? `${weeklyHours} saat/hf` : "Programa eklenmedi"}
                      {course.room ? ` · ${course.room}` : ""}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </Card>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 16,
  },
  heroCard: {
    padding: 16,
  },
  activeLessonBanner: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.primary,
    padding: 12,
    gap: 8,
  },
  pulseIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.primary,
  },
  pulseText: {
    ...mobileTheme.type.caption,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
    letterSpacing: 0.6,
  },
  activeLessonContent: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  courseColorBar: {
    width: 4,
    height: 38,
    borderRadius: 2,
  },
  activeLessonDetails: {
    flex: 1,
    gap: 2,
  },
  activeLessonTitle: {
    ...mobileTheme.type.heading,
    fontSize: 17,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  activeLessonSubtitle: {
    ...mobileTheme.type.body,
    fontSize: 13,
    color: mobileTheme.colors.textSecondary,
  },
  metaRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  metaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  metaBadgeText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  nextLessonBanner: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    padding: 12,
    gap: 4,
  },
  nextLessonHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  nextLessonTag: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  nextLessonTitle: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  nextLessonMeta: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  emptyDayBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
    paddingHorizontal: 16,
    gap: 8,
  },
  emptyDayTitle: {
    ...mobileTheme.type.heading,
    fontSize: 15,
    color: mobileTheme.colors.text,
  },
  emptyDaySubtitle: {
    ...mobileTheme.type.body,
    fontSize: 13,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
  todaySlotsList: {
    gap: 8,
    marginTop: 6,
  },
  slotItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 10,
  },
  slotItemCurrent: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: `${mobileTheme.colors.primary}0D`,
  },
  slotItemPast: {
    opacity: 0.6,
  },
  slotTimeCol: {
    width: 48,
    alignItems: "flex-start",
  },
  slotTimeText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  slotTimeSub: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  slotColorBadge: {
    width: 4,
    height: 28,
    borderRadius: 2,
  },
  slotInfoCol: {
    flex: 1,
    gap: 2,
  },
  slotCourseName: {
    ...mobileTheme.type.body,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  slotCourseNameCurrent: {
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  slotMetaText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  textMuted: {
    color: mobileTheme.colors.textMuted,
  },
  emptyInlineBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
    gap: 8,
  },
  emptyInlineText: {
    ...mobileTheme.type.body,
    fontSize: 13,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
  inlineAddBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: `${mobileTheme.colors.primary}15`,
  },
  inlineAddBtnText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  itemsList: {
    gap: 10,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 10,
  },
  checkboxTouch: {
    minHeight: 40,
    minWidth: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  itemMainCol: {
    flex: 1,
    gap: 2,
  },
  itemTitle: {
    ...mobileTheme.type.body,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  itemSubRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  itemCourseBadge: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.primary,
  },
  itemDot: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  itemDateText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  daysLeftPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
  },
  daysLeftText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
  },
  examIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  examTypeBadge: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  coursesGrid: {
    gap: 8,
  },
  courseChipCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 10,
  },
  courseColorIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  courseChipInfo: {
    flex: 1,
    gap: 1,
  },
  courseChipTitle: {
    ...mobileTheme.type.body,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  courseChipSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
}));
