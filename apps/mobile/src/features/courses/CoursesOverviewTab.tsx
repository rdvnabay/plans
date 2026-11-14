import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import type { CourseSlotDto } from "@personalhub/api-client";
import {
  generateCoursePeriodSlots,
  logicalDayKey,
  logicalMinutesOfDay,
  parseClock,
  type CourseSettingsData,
} from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";
import { resolveCourseColor, toCourseDayOfWeekFromDateKey } from "./api";
import type { CourseExamDate } from "./courseExamPreferences";
import type { CourseHomework } from "./courseHomeworkPreferences";
import type { CourseTab } from "./CoursesBottomNav";

type CoursesOverviewTabProps = {
  slots: readonly CourseSlotDto[];
  settings: CourseSettingsData;
  homeworkList: readonly CourseHomework[];
  examDates: readonly CourseExamDate[];
  onNavigateTab: (tab: CourseTab) => void;
  onAddHomework: () => void;
  onAddExam: () => void;
  onToggleHomeworkComplete: (id: string) => void;
};

export function CoursesOverviewTab({ slots, settings, onNavigateTab }: CoursesOverviewTabProps) {
  const now = useNow();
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

  return (
    <View style={styles.container}>
      {/* 1. Günün Ders Durumu & Canlı Akış Kartı */}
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

      {/* 2. Yaklaşan Ödevler Kartı */}
      <Card>
        <SectionHeader title="Yaklaşan Ödevler" actionLabel="Tüm Ödevler" onAction={() => onNavigateTab("homework")} />
        <View style={styles.emptyInlineBox}>
          <Ionicons name="warning-outline" size={26} color={mobileTheme.colors.warning} />
          <Text style={styles.emptyInlineText}>Ödev ve teslim takibi henüz sunucu (API) verisiyle beslenmiyor.</Text>
        </View>
      </Card>

      {/* 3. Yaklaşan Sınavlar Kartı */}
      <Card>
        <SectionHeader title="Yaklaşan Sınavlar" actionLabel="Tüm Sınavlar" onAction={() => onNavigateTab("exams")} />
        <View style={styles.emptyInlineBox}>
          <Ionicons name="warning-outline" size={26} color={mobileTheme.colors.warning} />
          <Text style={styles.emptyInlineText}>Ders sınav takvimi henüz sunucu (API) verisiyle beslenmiyor.</Text>
        </View>
      </Card>

      {/* 4. Sonuçlar ve Notlar Kartı */}
      <Card>
        <SectionHeader
          title="Sınav & Quiz Sonuçları"
          actionLabel="Tüm Notlar"
          onAction={() => onNavigateTab("exams")}
        />
        <View style={styles.emptyInlineBox}>
          <Ionicons name="warning-outline" size={26} color={mobileTheme.colors.warning} />
          <Text style={styles.emptyInlineText}>Sınav ve quiz sonuçları henüz sunucu (API) verisiyle beslenmiyor.</Text>
        </View>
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
}));
