import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import type { EventUrgency, UpcomingEventItem, UpcomingEventType } from "../types";

type UpcomingEventRowProps = {
  item: UpcomingEventItem;
  onToggleComplete: (id: string) => void;
};

function getAreaToneStyles(type: UpcomingEventType, isCompleted: boolean) {
  if (isCompleted) return { pill: styles.areaPillDone, text: styles.areaTextDone };
  switch (type) {
    case "bill":
      return { pill: styles.areaPillWarning, text: styles.areaTextWarning };
    case "exam":
      return { pill: styles.areaPillDanger, text: styles.areaTextDanger };
    case "homework":
      return { pill: styles.areaPillInfo, text: styles.areaTextInfo };
    case "calendar":
      return { pill: styles.areaPillPrimary, text: styles.areaTextPrimary };
    case "general":
    default:
      return { pill: styles.areaPillNeutral, text: styles.areaTextNeutral };
  }
}

function getUrgencyToneStyles(urgency: EventUrgency, isCompleted: boolean) {
  if (isCompleted) return { badge: styles.urgencyCompleted, text: styles.urgencyTextCompleted };
  switch (urgency) {
    case "critical":
      return { badge: styles.urgencyCritical, text: styles.urgencyTextCritical };
    case "warning":
      return { badge: styles.urgencyWarning, text: styles.urgencyTextWarning };
    case "normal":
    default:
      return { badge: styles.urgencyNormal, text: styles.urgencyTextNormal };
  }
}

export function UpcomingEventRow({ item, onToggleComplete }: UpcomingEventRowProps) {
  const isCompleted = Boolean(item.isCompleted);
  const timeText = item.timeLabel?.trim() || undefined;
  const detailText = item.subtitle?.trim() || undefined;
  const areaTone = getAreaToneStyles(item.type, isCompleted);
  const urgencyTone = getUrgencyToneStyles(item.urgency, isCompleted);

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

  return (
    <Pressable
      onPress={() => onToggleComplete(item.id)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isCompleted }}
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.card, isCompleted && styles.cardCompleted, pressed && styles.pressed]}
    >
      <View style={[styles.checkbox, isCompleted && styles.checkboxCompleted]}>
        {isCompleted ? <Ionicons name="checkmark" size={14} color={mobileTheme.colors.onPrimary} /> : null}
      </View>

      <View style={styles.body}>
        {/* 1. Başlık ve Aciliyet Rozeti */}
        <View style={styles.titleRow}>
          <Text style={[styles.title, isCompleted && styles.titleCompleted]} numberOfLines={2}>
            {item.title}
          </Text>
          <View style={[styles.urgencyBadge, urgencyTone.badge]}>
            <Text style={[styles.urgencyText, urgencyTone.text]}>{isCompleted ? "Bitti" : item.remainingText}</Text>
          </View>
        </View>

        {/* 2. Alan, Tarih, Opsiyonel Saat ve Tutar */}
        <View style={styles.contextRow}>
          <View style={styles.metaGroup}>
            <View style={[styles.areaPill, areaTone.pill]}>
              <Text style={[styles.areaPillText, areaTone.text]}>{item.categoryLabel}</Text>
            </View>
            <Text style={styles.dateTimeText}>{timeText ? `${item.dateLabel} · ${timeText}` : item.dateLabel}</Text>
          </View>

          {item.amount !== undefined ? (
            <Text style={styles.amountText}>{item.amount.toLocaleString("tr-TR")} ₺</Text>
          ) : null}
        </View>

        {/* 3. Detay (opsiyonel, tam satır) */}
        {detailText ? (
          <Text style={styles.detail} numberOfLines={2}>
            {detailText}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    minHeight: mobileTheme.touchTarget.min + 8,
    paddingHorizontal: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    paddingVertical: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    gap: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  cardCompleted: { backgroundColor: mobileTheme.colors.surfaceRaised },
  checkbox: {
    width: 22,
    height: 22,
    marginTop: mobileTheme.spacing.xxs,
    borderRadius: mobileTheme.radius.xs,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.textMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxCompleted: {
    backgroundColor: mobileTheme.colors.success,
    borderColor: mobileTheme.colors.success,
  },
  body: {
    flex: 1,
    minWidth: 0,
    gap: mobileTheme.spacing.xs + mobileTheme.spacing.xxs,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm,
  },
  title: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    flex: 1,
    minWidth: 0,
  },
  titleCompleted: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  contextRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: mobileTheme.spacing.xs,
  },
  metaGroup: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: mobileTheme.spacing.sm,
    flexShrink: 1,
  },
  areaPill: {
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: mobileTheme.spacing.xxs,
    borderRadius: mobileTheme.radius.sm,
  },
  areaPillPrimary: { backgroundColor: mobileTheme.colors.primarySoft },
  areaPillWarning: { backgroundColor: mobileTheme.colors.warningSoft },
  areaPillDanger: { backgroundColor: mobileTheme.colors.dangerSoft },
  areaPillInfo: { backgroundColor: mobileTheme.colors.infoSoft },
  areaPillNeutral: { backgroundColor: mobileTheme.colors.surfaceRaised },
  areaPillDone: { backgroundColor: mobileTheme.colors.surface },
  areaPillText: { ...mobileTheme.type.captionStrong },
  areaTextPrimary: { color: mobileTheme.colors.primaryDeep },
  areaTextWarning: { color: mobileTheme.colors.warning },
  areaTextDanger: { color: mobileTheme.colors.danger },
  areaTextInfo: { color: mobileTheme.colors.info },
  areaTextNeutral: { color: mobileTheme.colors.textSecondary },
  areaTextDone: { color: mobileTheme.colors.textMuted },
  dateTimeText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  detail: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  urgencyBadge: {
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: mobileTheme.spacing.xxs,
    borderRadius: mobileTheme.radius.sm,
    alignSelf: "flex-start",
  },
  urgencyCritical: { backgroundColor: mobileTheme.colors.dangerSoft },
  urgencyWarning: { backgroundColor: mobileTheme.colors.accentSoft },
  urgencyNormal: { backgroundColor: mobileTheme.colors.surfaceRaised },
  urgencyCompleted: { backgroundColor: mobileTheme.colors.successSoft },
  urgencyText: { ...mobileTheme.type.captionStrong, fontVariant: ["tabular-nums"] },
  urgencyTextCritical: { color: mobileTheme.colors.danger },
  urgencyTextWarning: { color: mobileTheme.colors.accentText },
  urgencyTextNormal: { color: mobileTheme.colors.textSecondary },
  urgencyTextCompleted: { color: mobileTheme.colors.success },
  amountText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.accentText,
    fontVariant: ["tabular-nums"],
  },
  pressed: { opacity: 0.78 },
}));
