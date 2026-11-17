import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import type { UpcomingEventItem } from "../types";

export type UpcomingEventRowProps = {
  item: UpcomingEventItem;
  onToggleComplete: (id: string) => void;
  isExpanded?: boolean;
  onToggleExpand?: (id: string) => void;
  onOpenArea?: (item: UpcomingEventItem) => void;
  onOpenDayFlow?: (item: UpcomingEventItem) => void;
  showDateBadge?: boolean;
  isLast?: boolean;
};

const HIT_SLOP = { top: 6, bottom: 6, left: 6, right: 6 } as const;

export function UpcomingEventRow({
  item,
  onToggleComplete,
  isExpanded: controlledExpanded,
  onToggleExpand,
  onOpenArea,
  onOpenDayFlow,
  showDateBadge = true,
  isLast = false,
}: UpcomingEventRowProps) {
  const [internalExpanded, setInternalExpanded] = useState(false);
  const isExpanded = controlledExpanded ?? internalExpanded;
  const isCompleted = Boolean(item.isCompleted);
  const timeText = item.timeLabel?.trim() || undefined;
  const detailText = item.subtitle?.trim() || undefined;
  const hasAreaRoute =
    (item.module === "budget" || item.module === "courses" || item.module === "exams") && Boolean(onOpenArea);

  const urgencyBadgeStyle = isCompleted
    ? styles.urgencyCompleted
    : item.urgency === "critical"
      ? styles.urgencyCritical
      : item.urgency === "warning"
        ? styles.urgencyWarning
        : styles.urgencyNormal;

  const urgencyTextStyle = isCompleted
    ? styles.urgencyTextCompleted
    : item.urgency === "critical"
      ? styles.urgencyTextCritical
      : item.urgency === "warning"
        ? styles.urgencyTextWarning
        : styles.urgencyTextNormal;

  const accessibilityLabel = [
    item.title,
    item.categoryLabel,
    item.dateLabel,
    timeText,
    detailText,
    item.amount !== undefined ? `${item.amount.toLocaleString("tr-TR")} lira` : undefined,
    isCompleted ? "tamamlandı" : item.remainingText,
  ]
    .filter(Boolean)
    .join(", ");

  const handleToggleExpand = () => {
    if (onToggleExpand) {
      onToggleExpand(item.id);
    } else {
      setInternalExpanded(prev => !prev);
    }
  };

  const handleToggleDone = () => {
    onToggleComplete(item.id);
    AccessibilityInfo.announceForAccessibility(
      isCompleted ? `${item.title} tamamlanma işareti geri alındı.` : `${item.title} tamamlandı olarak işaretlendi.`
    );
  };

  return (
    <View style={[styles.container, !isLast && styles.rowDivider, isCompleted && styles.rowCompleted]}>
      <Pressable
        onPress={handleToggleExpand}
        accessibilityRole="button"
        accessibilityState={{ expanded: isExpanded }}
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [styles.rowMain, pressed && styles.pressed]}
      >
        {showDateBadge && item.dayNumber !== undefined ? (
          <View style={[styles.dateBadge, isCompleted && styles.dateBadgeCompleted]}>
            <Text style={[styles.dateDayText, isCompleted && styles.dateTextCompleted]}>{item.dayNumber}</Text>
            <Text style={[styles.dateMonthText, isCompleted && styles.dateTextCompleted]}>
              {item.shortMonthLabel ?? ""}
            </Text>
          </View>
        ) : (
          <View style={[styles.iconCircle, isCompleted && styles.dateBadgeCompleted]}>
            <Ionicons
              name={item.icon}
              size={17}
              color={isCompleted ? mobileTheme.colors.textMuted : mobileTheme.colors.primary}
            />
          </View>
        )}

        <View style={styles.textContainer}>
          <Text style={[styles.title, isCompleted && styles.titleCompleted]} numberOfLines={2}>
            {item.title}
          </Text>

          <View style={styles.metaRow}>
            <Ionicons
              name={item.icon}
              size={12}
              color={isCompleted ? mobileTheme.colors.textMuted : mobileTheme.colors.primary}
            />
            <Text style={styles.metaText}>
              {showDateBadge
                ? `${item.categoryLabel}${timeText ? ` · ${timeText}` : ""}`
                : `${item.dateLabel}${timeText ? ` · ${timeText}` : ""}`}
            </Text>
            {detailText ? (
              <>
                <Text style={styles.metaDot}>•</Text>
                <Text style={styles.subtitle} numberOfLines={2}>
                  {detailText}
                </Text>
              </>
            ) : null}
          </View>
        </View>

        <View style={styles.rightSection}>
          <View style={[styles.urgencyBadge, urgencyBadgeStyle]}>
            <Text style={[styles.urgencyText, urgencyTextStyle]}>{isCompleted ? "Bitti" : item.remainingText}</Text>
          </View>

          {item.amount !== undefined ? (
            <Text style={styles.amountText}>{item.amount.toLocaleString("tr-TR")} ₺</Text>
          ) : null}
        </View>
      </Pressable>

      {isExpanded ? (
        <View style={styles.expandedDetails}>
          <View style={styles.expandedBtnRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                isCompleted ? `${item.title} tamamlanma işaretini geri al` : `${item.title} etkinliğini tamamla`
              }
              hitSlop={HIT_SLOP}
              onPress={handleToggleDone}
              style={({ pressed }) => [
                styles.actionBtn,
                isCompleted && styles.actionBtnDone,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name={isCompleted ? "checkmark-circle" : "checkbox-outline"}
                size={16}
                color={isCompleted ? mobileTheme.colors.text : mobileTheme.colors.onPrimary}
              />
              <Text style={[styles.actionBtnText, isCompleted && styles.actionBtnTextDone]}>
                {isCompleted ? "Geri Al" : "Tamamla"}
              </Text>
            </Pressable>

            {hasAreaRoute && onOpenArea ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.title} için ilgili alanı aç`}
                hitSlop={HIT_SLOP}
                onPress={() => onOpenArea(item)}
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  isCompleted && styles.secondaryBtnOnCompleted,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name="open-outline" size={14} color={mobileTheme.colors.primaryDeep} />
                <Text style={styles.secondaryBtnText}>Alana Git</Text>
              </Pressable>
            ) : null}

            {onOpenDayFlow ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.dateLabel} gün akışını aç`}
                hitSlop={HIT_SLOP}
                onPress={() => onOpenDayFlow(item)}
                style={({ pressed }) => [
                  hasAreaRoute ? styles.iconBtn : styles.secondaryBtn,
                  isCompleted && styles.secondaryBtnOnCompleted,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name="calendar-outline"
                  size={14}
                  color={hasAreaRoute ? mobileTheme.colors.textSecondary : mobileTheme.colors.primaryDeep}
                />
                {!hasAreaRoute ? <Text style={styles.secondaryBtnText}>Akışta Gör</Text> : null}
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    paddingHorizontal: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    backgroundColor: mobileTheme.colors.surface,
  },
  rowMain: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: mobileTheme.touchTarget.min + 8,
    paddingVertical: 10,
    gap: 10,
  },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: mobileTheme.colors.border },
  rowCompleted: { backgroundColor: mobileTheme.colors.surfaceRaised },
  dateBadge: {
    minWidth: 42,
    minHeight: 42,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: mobileTheme.spacing.xs,
    paddingVertical: 2,
  },
  dateBadgeCompleted: { backgroundColor: mobileTheme.colors.surface },
  dateDayText: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
  },
  dateMonthText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.primary },
  dateTextCompleted: { color: mobileTheme.colors.textMuted },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  textContainer: { flex: 1, gap: 2, minWidth: 0 },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  titleCompleted: { textDecorationLine: "line-through", color: mobileTheme.colors.textMuted },
  metaRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 4 },
  metaText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  metaDot: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  subtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, flexShrink: 1 },
  rightSection: { alignItems: "flex-end", gap: 3 },
  urgencyBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: mobileTheme.radius.sm },
  urgencyCritical: { backgroundColor: mobileTheme.colors.dangerSoft },
  urgencyWarning: { backgroundColor: mobileTheme.colors.accentSoft },
  urgencyNormal: { backgroundColor: mobileTheme.colors.surfaceRaised },
  urgencyCompleted: { backgroundColor: mobileTheme.colors.successSoft },
  urgencyText: { ...mobileTheme.type.captionStrong },
  urgencyTextCritical: { color: mobileTheme.colors.danger },
  urgencyTextWarning: { color: mobileTheme.colors.accentText },
  urgencyTextNormal: { color: mobileTheme.colors.textSecondary },
  urgencyTextCompleted: { color: mobileTheme.colors.success },
  amountText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.accentText,
    fontVariant: ["tabular-nums"],
  },
  expandedDetails: {
    paddingTop: mobileTheme.spacing.xs,
    paddingBottom: 10,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  expandedBtnRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: mobileTheme.touchTarget.gap,
  },
  actionBtn: {
    flex: 1,
    minHeight: 36,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: mobileTheme.spacing.sm,
  },
  actionBtnDone: {
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  actionBtnText: { ...mobileTheme.type.label, color: mobileTheme.colors.onPrimary },
  actionBtnTextDone: { color: mobileTheme.colors.text },
  secondaryBtn: {
    minHeight: 36,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingHorizontal: 10,
  },
  secondaryBtnOnCompleted: { backgroundColor: mobileTheme.colors.surface },
  secondaryBtnText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.primaryDeep },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.75 },
}));
