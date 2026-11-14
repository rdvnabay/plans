import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import type { UpcomingEventItem } from "../types";

type UpcomingEventRowProps = {
  item: UpcomingEventItem;
  onToggleComplete: (id: string) => void;
};

export function UpcomingEventRow({ item, onToggleComplete }: UpcomingEventRowProps) {
  const isCompleted = item.isCompleted;

  const urgencyBadgeStyle =
    item.urgency === "critical"
      ? styles.urgencyCritical
      : item.urgency === "warning"
        ? styles.urgencyWarning
        : styles.urgencyNormal;

  const urgencyTextStyle =
    item.urgency === "critical"
      ? styles.urgencyTextCritical
      : item.urgency === "warning"
        ? styles.urgencyTextWarning
        : styles.urgencyTextNormal;

  return (
    <Card style={[styles.card, isCompleted && styles.cardCompleted]}>
      <View style={styles.contentRow}>
        {/* Sol Tamamla / Durum Butonu */}
        <Pressable
          hitSlop={8}
          onPress={() => onToggleComplete(item.id)}
          style={[styles.checkbox, isCompleted && styles.checkboxCompleted]}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: isCompleted }}
          accessibilityLabel={isCompleted ? "Tamamlandı olarak işaretlendi" : "Tamamla"}
        >
          {isCompleted && <Ionicons name="checkmark" size={14} color={mobileTheme.colors.onPrimary} />}
        </Pressable>

        {/* İkon Rozeti */}
        <View style={[styles.iconCircle, isCompleted && styles.iconCircleCompleted]}>
          <Ionicons
            name={item.icon}
            size={18}
            color={isCompleted ? mobileTheme.colors.textMuted : mobileTheme.colors.primary}
          />
        </View>

        {/* Metin Alanı */}
        <View style={styles.textContainer}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, isCompleted && styles.titleCompleted]} numberOfLines={1}>
              {item.title}
            </Text>
          </View>

          <View style={styles.metaRow}>
            <Text style={styles.metaText}>{item.dateLabel}</Text>
            {item.subtitle && (
              <>
                <Text style={styles.metaDot}>•</Text>
                <Text style={styles.subtitle} numberOfLines={1}>
                  {item.subtitle}
                </Text>
              </>
            )}
          </View>
        </View>

        {/* Sağ Taraf: Rozet & Tutar */}
        <View style={styles.rightSection}>
          <View style={[styles.urgencyBadge, urgencyBadgeStyle]}>
            <Text style={[styles.urgencyText, urgencyTextStyle]}>{item.remainingText}</Text>
          </View>

          {item.amount !== undefined && <Text style={styles.amountText}>{item.amount.toLocaleString("tr-TR")} ₺</Text>}
        </View>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: mobileTheme.spacing.sm,
  },
  cardCompleted: {
    opacity: 0.6,
  },
  contentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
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
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  iconCircleCompleted: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  textContainer: {
    flex: 1,
    gap: mobileTheme.spacing.xxs,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  title: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  titleCompleted: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xs,
  },
  metaText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  metaDot: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  subtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    flex: 1,
  },
  rightSection: {
    alignItems: "flex-end",
    gap: mobileTheme.spacing.xs,
  },
  urgencyBadge: {
    paddingHorizontal: 6,
    paddingVertical: mobileTheme.spacing.xxs,
    borderRadius: mobileTheme.radius.sm,
  },
  urgencyCritical: {
    backgroundColor: mobileTheme.colors.dangerSoft,
  },
  urgencyWarning: {
    backgroundColor: mobileTheme.colors.accentSoft,
  },
  urgencyNormal: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  urgencyText: {
    ...mobileTheme.type.captionStrong,
  },
  urgencyTextCritical: {
    color: mobileTheme.colors.danger,
  },
  urgencyTextWarning: {
    color: mobileTheme.colors.accentText,
  },
  urgencyTextNormal: {
    color: mobileTheme.colors.textSecondary,
  },
  amountText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.accentText,
    fontVariant: ["tabular-nums"],
  },
}));
