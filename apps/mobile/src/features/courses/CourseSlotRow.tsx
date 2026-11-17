import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { CoursePeriodSlot } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";
import { resolveCourseColor } from "./api";

interface CourseSlotRowProps {
  slot: CoursePeriodSlot;
  isCurrent: boolean;
  isPast: boolean;
  paintingCourse?: { id: string; name: string } | null;
  onStartFocus: (slot: CoursePeriodSlot) => void;
  onEditSlot: (slot: CoursePeriodSlot) => void;
}

export function CourseSlotRow({
  slot,
  isCurrent,
  isPast,
  paintingCourse = null,
  onStartFocus,
  onEditSlot,
}: CourseSlotRowProps) {
  const assignment = slot.assignment;
  const hasCourse = assignment !== null;
  const accentColor = resolveCourseColor(assignment?.color);
  const isPaintedSame = Boolean(paintingCourse && assignment?.courseId === paintingCourse.id);

  const metaText = assignment ? [assignment.room, assignment.teacher].filter(Boolean).join(" · ") : null;
  const slotLabel = paintingCourse
    ? isPaintedSame
      ? `${slot.periodIndex}. Ders ${assignment?.courseName}, kaldırmak için dokun`
      : hasCourse
        ? `${slot.periodIndex}. Ders ${assignment.courseName}, ${paintingCourse.name} ile değiştirmek için dokun`
        : `${slot.periodIndex}. Ders boş, ${paintingCourse.name} yerleştirmek için dokun`
    : hasCourse
      ? `${slot.periodIndex}. Ders ${assignment.courseName}`
      : `${slot.periodIndex}. Ders Boş, ders ekle`;

  return (
    <View style={styles.itemWrapper}>
      {/* Sol Zaman Sütunu */}
      <View style={styles.timeCol}>
        <Text style={[styles.timeStart, isCurrent && styles.timeCurrent]}>{slot.startTime}</Text>
        <Text style={styles.timeEnd}>{slot.endTime}</Text>
        <View style={[styles.verticalLine, isCurrent && styles.verticalLineCurrent]} />
      </View>

      {/* Sağ Ana İçerik */}
      <View style={styles.contentCol}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={slotLabel}
          accessibilityState={{ selected: isPaintedSame }}
          onPress={() => onEditSlot(slot)}
          style={({ pressed }) => [
            styles.card,
            !hasCourse && styles.cardEmpty,
            isCurrent && styles.cardCurrent,
            isPaintedSame && styles.cardPaintSelected,
            isPast && !paintingCourse && styles.cardPast,
            pressed && styles.cardPressed,
          ]}
        >
          {hasCourse && <View style={[styles.accentStrip, { backgroundColor: accentColor }]} />}

          <View style={styles.cardBody}>
            <View style={styles.topRow}>
              <View style={styles.periodPill}>
                <Text style={styles.periodPillText}>{slot.periodIndex}. Ders</Text>
              </View>

              {isCurrent && (
                <View style={styles.liveTag}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveText}>Şu an</Text>
                </View>
              )}

              {isCurrent && !paintingCourse && (
                <Pressable
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Odaklan"
                  onPress={event => {
                    event.stopPropagation();
                    onStartFocus(slot);
                  }}
                  style={styles.focusActionBtn}
                >
                  <Ionicons name="play" size={11} color={mobileTheme.colors.onPrimary} />
                  <Text style={styles.focusActionText}>Odaklan</Text>
                </Pressable>
              )}

              {paintingCourse && hasCourse && (
                <Text style={styles.paintHintText}>{isPaintedSame ? "Kaldır" : `${paintingCourse.name} yap`}</Text>
              )}
            </View>

            {hasCourse ? (
              <View style={styles.courseDetails}>
                <Text
                  style={[
                    styles.courseTitle,
                    isCurrent && styles.courseTitleCurrent,
                    isPast && !paintingCourse && styles.courseTitlePast,
                  ]}
                  numberOfLines={1}
                >
                  {assignment.courseName}
                </Text>

                {metaText ? (
                  <Text style={styles.courseMeta} numberOfLines={1}>
                    {metaText}
                  </Text>
                ) : null}
              </View>
            ) : (
              <View style={styles.emptyContent}>
                <Text style={styles.emptyText}>
                  {paintingCourse ? `+ ${paintingCourse.name} yerleştir` : "+ Ders Ekle"}
                </Text>
              </View>
            )}
          </View>
        </Pressable>

        {/* Teneffüs / Öğle Arası Ayracı */}
        {slot.breakDurationMinutes > 0 && (
          <View style={styles.breakRow}>
            <View style={[styles.breakDot, slot.isLunchBreakAfter && styles.breakDotLunch]} />
            <Text style={[styles.breakText, slot.isLunchBreakAfter && styles.breakTextLunch]}>
              {slot.isLunchBreakAfter
                ? `${slot.breakDurationMinutes} dk Öğle Arası · ${slot.breakStartTime} - ${slot.breakEndTime}`
                : `${slot.breakDurationMinutes} dk Teneffüs`}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  itemWrapper: {
    flexDirection: "row",
    gap: 12,
  },
  timeCol: {
    minWidth: 50,
    alignItems: "flex-end",
    paddingTop: 8,
  },
  timeStart: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  timeCurrent: {
    color: mobileTheme.colors.primary,
  },
  timeEnd: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
    marginTop: 2,
  },
  verticalLine: {
    width: 2,
    flex: 1,
    backgroundColor: mobileTheme.colors.border,
    marginTop: 8,
    marginBottom: 4,
    marginRight: 2,
    borderRadius: 1,
  },
  verticalLineCurrent: {
    backgroundColor: mobileTheme.colors.primary,
  },
  contentCol: {
    flex: 1,
    paddingBottom: 6,
  },
  card: {
    flexDirection: "row",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    minHeight: mobileTheme.touchTarget.min,
    overflow: "hidden",
  },
  cardPressed: {
    opacity: 0.85,
  },
  cardEmpty: {
    backgroundColor: "transparent",
    borderStyle: "dashed",
    borderColor: mobileTheme.colors.border,
  },
  cardCurrent: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderColor: mobileTheme.colors.primary,
  },
  cardPaintSelected: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  cardPast: {
    opacity: 0.6,
  },
  accentStrip: {
    width: 4,
    backgroundColor: mobileTheme.colors.primary,
  },
  cardBody: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 6,
    justifyContent: "center",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  periodPill: {
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  periodPillText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  liveTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
  },
  liveDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.onPrimary,
  },
  liveText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
  },
  focusActionBtn: {
    marginLeft: "auto",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  focusActionText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
  },
  paintHintText: {
    marginLeft: "auto",
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
  },
  courseDetails: {
    gap: 2,
  },
  courseTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  courseTitleCurrent: {
    color: mobileTheme.colors.primary,
  },
  courseTitlePast: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  courseMeta: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  emptyContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 2,
  },
  emptyText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  breakRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  breakDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: mobileTheme.colors.textMuted,
  },
  breakDotLunch: {
    backgroundColor: mobileTheme.colors.accent,
  },
  breakText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  breakTextLunch: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.accentText,
  },
}));
