import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { CoursePeriodSlot } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";
import { resolveCourseColor } from "./api";

interface CourseSlotRowProps {
  slot: CoursePeriodSlot;
  isCurrent: boolean;
  isPast: boolean;
  lessonDurationMinutes: number;
  onStartFocus: (slot: CoursePeriodSlot) => void;
  onEditSlot: (slot: CoursePeriodSlot) => void;
}

export function CourseSlotRow({
  slot,
  isCurrent,
  isPast,
  lessonDurationMinutes,
  onStartFocus,
  onEditSlot,
}: CourseSlotRowProps) {
  const assignment = slot.assignment;
  const hasCourse = assignment !== null;
  const accentColor = resolveCourseColor(assignment?.color);

  return (
    <View style={styles.itemWrapper}>
      <View style={styles.timeAxisCol}>
        <Text style={[styles.timeLabel, isCurrent && styles.timeLabelCurrent]}>{slot.startTime}</Text>
        <View style={styles.verticalLine} />
      </View>

      <View style={styles.rightColumnWrap}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            assignment
              ? `${slot.periodIndex}. Ders ${assignment.courseName} düzenle`
              : `${slot.periodIndex}. Derse ders ekle`
          }
          onPress={() => onEditSlot(slot)}
          style={[
            styles.blockCard,
            !hasCourse && styles.blockCardEmpty,
            isCurrent && styles.blockCardCurrent,
            isPast && styles.blockCardDone,
            slot.breakDurationMinutes > 0 && styles.blockCardWithAttachedBreak,
          ]}
        >
          <View style={styles.blockHeader}>
            <View style={styles.areaBadge}>
              <View style={[styles.colorDot, { backgroundColor: accentColor }]} />
              <Text style={styles.areaBadgeText}>{slot.periodIndex}. Ders</Text>
            </View>

            <View style={styles.headerRight}>
              {isCurrent && (
                <View style={styles.liveIndicator}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveText}>ŞU AN</Text>
                </View>
              )}
              <View style={styles.durationBadge}>
                <Ionicons name="time-outline" size={12} color={mobileTheme.colors.textMuted} />
                <Text style={styles.durationText}>
                  {slot.startTime} - {slot.endTime} · {lessonDurationMinutes} dk
                </Text>
              </View>
              <View style={styles.actionBtn}>
                <Ionicons
                  name={hasCourse ? "create-outline" : "add"}
                  size={14}
                  color={hasCourse ? mobileTheme.colors.textMuted : mobileTheme.colors.primary}
                />
              </View>
            </View>
          </View>

          {assignment ? (
            <View style={styles.blockBody}>
              <View style={styles.courseMainCol}>
                <Text
                  style={[styles.blockTitle, isPast && styles.blockTitleDone, isCurrent && styles.blockTitleCurrent]}
                  numberOfLines={1}
                >
                  {assignment.courseName}
                </Text>
                <View style={styles.metaRow}>
                  {assignment.room ? (
                    <View style={styles.metaPill}>
                      <Ionicons name="location-outline" size={12} color={mobileTheme.colors.textMuted} />
                      <Text style={styles.metaText}>{assignment.room}</Text>
                    </View>
                  ) : null}
                  {assignment.teacher ? (
                    <View style={styles.metaPill}>
                      <Ionicons name="person-outline" size={12} color={mobileTheme.colors.textMuted} />
                      <Text style={styles.metaText}>{assignment.teacher}</Text>
                    </View>
                  ) : null}
                </View>
              </View>

              <Pressable
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={`${assignment.courseName} için odak sayacını başlat`}
                onPress={event => {
                  event.stopPropagation();
                  onStartFocus(slot);
                }}
                style={[styles.focusTriggerBtn, isCurrent && styles.focusTriggerBtnActive]}
              >
                <Ionicons
                  name="play"
                  size={12}
                  color={isCurrent ? mobileTheme.colors.onPrimary : mobileTheme.colors.primary}
                />
                <Text style={[styles.focusTriggerText, isCurrent && styles.focusTriggerTextActive]}>Odaklan</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.emptySlotRow}>
              <Ionicons name="add-circle-outline" size={16} color={mobileTheme.colors.primary} />
              <Text style={styles.emptySlotText}>Bu saate ders eklemek için dokun</Text>
            </View>
          )}
        </Pressable>

        {slot.breakDurationMinutes > 0 && (
          <View
            style={[
              styles.attachedBreakRow,
              slot.isLunchBreakAfter && styles.attachedLunchRow,
              isCurrent && styles.attachedBreakRowCurrent,
            ]}
          >
            <View style={styles.attachedBreakLeft}>
              <Ionicons
                name={slot.isLunchBreakAfter ? "restaurant-outline" : "cafe-outline"}
                size={14}
                color={slot.isLunchBreakAfter ? mobileTheme.colors.onAccent : mobileTheme.colors.textSecondary}
              />
              <Text style={[styles.attachedBreakTitle, slot.isLunchBreakAfter && styles.attachedLunchTitle]}>
                {slot.isLunchBreakAfter
                  ? `${slot.breakDurationMinutes} dk Öğle Arası`
                  : `${slot.breakDurationMinutes} dk Teneffüs`}
              </Text>
            </View>
            <Text style={styles.attachedBreakTime}>
              {slot.breakStartTime} - {slot.breakEndTime}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  itemWrapper: { flexDirection: "row", gap: 10 },
  timeAxisCol: { width: 46, alignItems: "center" },
  timeLabel: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
    marginTop: 4,
    fontVariant: ["tabular-nums"],
  },
  timeLabelCurrent: { color: mobileTheme.colors.primary, fontWeight: "800" },
  verticalLine: { width: 2, flex: 1, backgroundColor: mobileTheme.colors.border, marginVertical: 4 },
  rightColumnWrap: { flex: 1, marginBottom: 6 },
  blockCard: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 10,
    gap: 8,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    minHeight: mobileTheme.touchTarget.min,
  },
  blockCardEmpty: { backgroundColor: mobileTheme.colors.surface, borderStyle: "dashed" },
  blockCardWithAttachedBreak: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderBottomWidth: 0,
  },
  blockCardCurrent: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.surfaceSoft },
  blockCardDone: { opacity: 0.65, backgroundColor: mobileTheme.colors.surface },
  blockHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  areaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
  },
  colorDot: { width: 8, height: 8, borderRadius: 4 },
  areaBadgeText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.textSecondary },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  actionBtn: {
    width: 26,
    height: 26,
    borderRadius: mobileTheme.radius.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  durationBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
  },
  durationText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  liveIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: mobileTheme.colors.onPrimary },
  liveText: { ...mobileTheme.type.caption, fontWeight: "800", color: mobileTheme.colors.onPrimary },
  blockBody: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  courseMainCol: { flex: 1, gap: 4 },
  blockTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  blockTitleDone: { textDecorationLine: "line-through", color: mobileTheme.colors.textMuted },
  blockTitleCurrent: { color: mobileTheme.colors.primary },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  metaPill: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  focusTriggerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 38,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.primary,
  },
  focusTriggerBtnActive: { backgroundColor: mobileTheme.colors.primary },
  focusTriggerText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.primary },
  focusTriggerTextActive: { color: mobileTheme.colors.onPrimary },
  emptySlotRow: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 4 },
  emptySlotText: { ...mobileTheme.type.caption, fontWeight: "600", color: mobileTheme.colors.primary },
  attachedBreakRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    borderBottomLeftRadius: mobileTheme.radius.md,
    borderBottomRightRadius: mobileTheme.radius.md,
  },
  attachedLunchRow: {
    backgroundColor: mobileTheme.colors.accentSoft,
    borderColor: mobileTheme.colors.accent,
  },
  attachedBreakRowCurrent: { borderColor: mobileTheme.colors.primary },
  attachedBreakLeft: { flexDirection: "row", alignItems: "center", gap: 6 },
  attachedBreakTitle: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.textSecondary },
  attachedLunchTitle: { color: mobileTheme.colors.onAccent },
  attachedBreakTime: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
}));
