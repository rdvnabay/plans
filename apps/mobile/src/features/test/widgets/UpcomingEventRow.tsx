import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import type { UpcomingEventItem } from "../types";

type UpcomingEventRowProps = {
  item: UpcomingEventItem;
  onToggleComplete: (id: string) => void;
  showDateBadge?: boolean;
  isLast?: boolean;
};

export function UpcomingEventRow({
  item,
  onToggleComplete,
  showDateBadge = true,
  isLast = false,
}: UpcomingEventRowProps) {
  const isCompleted = Boolean(item.isCompleted);
  const timeText = item.timeLabel?.trim() || undefined;
  const detailText = item.subtitle?.trim() || undefined;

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

  return (
    <Pressable
      onPress={() => onToggleComplete(item.id)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isCompleted }}
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.row,
        !isLast && styles.rowDivider,
        isCompleted && styles.rowCompleted,
        pressed && styles.pressed,
      ]}
    >
      {/* Sol: Takvimle Bağlı Tarih Rozeti veya Alan İkonu */}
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

      {/* Tamamlama Kutusu */}
      <View style={[styles.checkbox, isCompleted && styles.checkboxCompleted]}>
        {isCompleted && <Ionicons name="checkmark" size={14} color={mobileTheme.colors.onPrimary} />}
      </View>

      {/* Orta: Başlık ve Bağlam Bilgisi */}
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
          {detailText && (
            <>
              <Text style={styles.metaDot}>•</Text>
              <Text style={styles.subtitle} numberOfLines={2}>
                {detailText}
              </Text>
            </>
          )}
        </View>
      </View>

      {/* Sağ: Aciliyet Rozeti & Tutar */}
      <View style={styles.rightSection}>
        <View style={[styles.urgencyBadge, urgencyBadgeStyle]}>
          <Text style={[styles.urgencyText, urgencyTextStyle]}>{isCompleted ? "Bitti" : item.remainingText}</Text>
        </View>

        {item.amount !== undefined && <Text style={styles.amountText}>{item.amount.toLocaleString("tr-TR")} ₺</Text>}
      </View>
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: mobileTheme.touchTarget.min + 8,
    paddingHorizontal: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    paddingVertical: 10,
    gap: 10,
    backgroundColor: mobileTheme.colors.surface,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.border,
  },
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
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: mobileTheme.radius.xxs,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.textMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxCompleted: {
    backgroundColor: mobileTheme.colors.success,
    borderColor: mobileTheme.colors.success,
  },
  textContainer: { flex: 1, gap: 2, minWidth: 0 },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  titleCompleted: { textDecorationLine: "line-through", color: mobileTheme.colors.textMuted },
  metaRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 4 },
  metaText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  metaDot: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  subtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, flexShrink: 1 },
  rightSection: { alignItems: "flex-end", gap: 3 },
  urgencyBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
  },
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
  pressed: { opacity: 0.75 },
}));
