import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import type { UpcomingEventItem } from "../types";

type UpcomingEventRowProps = {
  item: UpcomingEventItem;
  onToggleComplete: (id: string) => void;
  onRemoveCustom?: (id: string) => void;
};

export function UpcomingEventRow({ item, onToggleComplete, onRemoveCustom }: UpcomingEventRowProps) {
  const isUrgent = item.urgency === "critical";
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
        >
          {isCompleted && <Ionicons name="checkmark" size={14} color={mobileTheme.colors.surface} />}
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

        {/* Sağ Taraf: Rozet & Tutar & Silme */}
        <View style={styles.rightSection}>
          <View style={[styles.urgencyBadge, urgencyBadgeStyle]}>
            <Text style={[styles.urgencyText, urgencyTextStyle]}>{item.remainingText}</Text>
          </View>

          {item.amount !== undefined && (
            <Text style={styles.amountText}>{item.amount.toLocaleString("tr-TR")} ₺</Text>
          )}

          {item.isCustom && onRemoveCustom && (
            <Pressable
              hitSlop={6}
              onPress={() => onRemoveCustom(item.id)}
              style={styles.deleteButton}
            >
              <Ionicons name="trash-outline" size={14} color={mobileTheme.colors.textMuted} />
            </Pressable>
          )}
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
    marginBottom: 8,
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
    borderRadius: 6,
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
    borderRadius: 17,
    backgroundColor: mobileTheme.colors.surfaceHover,
    alignItems: "center",
    justifyContent: "center",
  },
  iconCircleCompleted: {
    backgroundColor: mobileTheme.colors.surfaceHover,
  },
  textContainer: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  titleCompleted: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  metaDot: {
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  subtitle: {
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    flexShrink: 1,
  },
  rightSection: {
    alignItems: "flex-end",
    gap: 4,
  },
  urgencyBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
  },
  urgencyCritical: {
    backgroundColor: `${mobileTheme.colors.danger}15`,
  },
  urgencyWarning: {
    backgroundColor: `${mobileTheme.colors.accent}15`,
  },
  urgencyNormal: {
    backgroundColor: `${mobileTheme.colors.primary}15`,
  },
  urgencyText: {
    fontSize: 10,
    fontWeight: "700",
  },
  urgencyTextCritical: {
    color: mobileTheme.colors.danger,
  },
  urgencyTextWarning: {
    color: mobileTheme.colors.accent,
  },
  urgencyTextNormal: {
    color: mobileTheme.colors.primary,
  },
  amountText: {
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  deleteButton: {
    padding: 2,
  },
}));
