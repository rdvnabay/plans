import { parseClock, type CoursePeriodSlot } from "@personalhub/shared";
import { Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import { CourseSlotRow } from "./CourseSlotRow";

interface CoursesTimelineProps {
  slots: CoursePeriodSlot[];
  nowMinutes?: number;
  lessonDurationMinutes: number;
  paintingCourse?: { id: string; name: string } | null;
  onStartFocus: (slot: CoursePeriodSlot) => void;
  onEditSlot: (slot: CoursePeriodSlot) => void;
}

export function CoursesTimeline({
  slots,
  nowMinutes,
  lessonDurationMinutes,
  paintingCourse = null,
  onStartFocus,
  onEditSlot,
}: CoursesTimelineProps) {
  const assignedCount = slots.filter(slot => slot.assignment !== null).length;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.summaryTitle}>
          {assignedCount > 0 ? `${assignedCount} Ders Planlandı` : "Ders Programı Boş"}
        </Text>
        <Text style={styles.summaryMeta}>
          {slots.length} saat · {lessonDurationMinutes} dk
        </Text>
      </View>

      <View style={styles.timelineContainer}>
        {slots.map(slot => {
          const startMin = parseClock(slot.startTime);
          const endMin = parseClock(slot.endTime);
          const isCurrent =
            nowMinutes !== undefined &&
            startMin !== null &&
            endMin !== null &&
            nowMinutes >= startMin &&
            nowMinutes < endMin;
          const isPast = nowMinutes !== undefined && endMin !== null && nowMinutes >= endMin;

          return (
            <CourseSlotRow
              key={slot.periodIndex}
              slot={slot}
              isCurrent={isCurrent}
              isPast={isPast}
              paintingCourse={paintingCourse}
              onStartFocus={onStartFocus}
              onEditSlot={onEditSlot}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: { gap: 10, marginTop: 4 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    paddingBottom: 2,
  },
  summaryTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  summaryMeta: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  timelineContainer: {
    gap: 8,
  },
}));
