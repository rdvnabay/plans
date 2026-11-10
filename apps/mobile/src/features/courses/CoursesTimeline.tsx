import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { parseClock, type CoursePeriodSlot } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import { CourseSlotRow } from "./CourseSlotRow";

interface CoursesTimelineProps {
  slots: CoursePeriodSlot[];
  nowMinutes?: number;
  lessonDurationMinutes: number;
  onStartFocus: (slot: CoursePeriodSlot) => void;
  onEditSlot: (slot: CoursePeriodSlot) => void;
}

export function CoursesTimeline({
  slots,
  nowMinutes,
  lessonDurationMinutes,
  onStartFocus,
  onEditSlot,
}: CoursesTimelineProps) {
  const assignedCount = slots.filter(slot => slot.assignment !== null).length;

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="time" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Saatlik Ders Akış Çizelgesi</Text>
            <Text style={styles.cardSubtitle}>Derse dokunarak ekle veya düzenle</Text>
          </View>
        </View>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {assignedCount}/{slots.length} Ders Dolu
          </Text>
        </View>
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
              lessonDurationMinutes={lessonDurationMinutes}
              onStartFocus={onStartFocus}
              onEditSlot={onEditSlot}
            />
          );
        })}
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: { padding: 16, gap: 14 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  titleGroup: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  cardSubtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  badge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  badgeText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  timelineContainer: { gap: 6 },
}));
