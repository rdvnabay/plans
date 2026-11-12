import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import type { UpcomingEventItem } from "../types";

type UpcomingEventsHeroCardProps = {
  event?: UpcomingEventItem;
  onToggleComplete?: (id: string) => void;
  onAddPress?: () => void;
};

export function UpcomingEventsHeroCard({
  event,
  onToggleComplete,
  onAddPress,
}: UpcomingEventsHeroCardProps) {
  if (!event) {
    return (
      <Card style={styles.card}>
        <View style={styles.emptyContainer}>
          <Ionicons name="sparkles" size={28} color={mobileTheme.colors.primary} />
          <Text style={styles.emptyTitle}>Yaklaşan Etkinlik Bulunmuyor</Text>
          <Text style={styles.emptySubtitle}>Şu an için yaklaşan acil bir olay veya görev görünmüyor.</Text>
          {onAddPress && (
            <Pressable onPress={onAddPress} style={styles.emptyButton}>
              <Ionicons name="add" size={16} color={mobileTheme.colors.surface} />
              <Text style={styles.emptyButtonText}>Yeni Olay Simüle Et</Text>
            </Pressable>
          )}
        </View>
      </Card>
    );
  }

  const isUrgent = event.urgency === "critical";
  const badgeColor =
    event.urgency === "critical"
      ? mobileTheme.colors.danger
      : event.urgency === "warning"
        ? mobileTheme.colors.accent
        : mobileTheme.colors.primary;

  return (
    <Card style={styles.card}>
      {/* Üst Vurgu Çubuğu */}
      <View style={styles.headerRow}>
        <View style={styles.tagGroup}>
          <View style={[styles.urgencyDot, { backgroundColor: badgeColor }]} />
          <Text style={styles.categoryBadge}>{event.categoryLabel.toUpperCase()}</Text>
        </View>

        <View style={[styles.countdownPill, isUrgent && styles.countdownPillUrgent]}>
          <Ionicons
            name={isUrgent ? "alert-circle" : "time-outline"}
            size={13}
            color={isUrgent ? mobileTheme.colors.danger : mobileTheme.colors.primary}
          />
          <Text style={[styles.countdownText, isUrgent && styles.countdownTextUrgent]}>
            {event.remainingText}
          </Text>
        </View>
      </View>

      {/* Ana Başlık ve İkon */}
      <View style={styles.mainContent}>
        <View style={styles.iconCircle}>
          <Ionicons name={event.icon} size={22} color={mobileTheme.colors.primary} />
        </View>

        <View style={styles.titleArea}>
          <Text style={styles.title} numberOfLines={2}>
            {event.title}
          </Text>
          {event.subtitle && (
            <Text style={styles.subtitle} numberOfLines={1}>
              {event.subtitle}
            </Text>
          )}
        </View>
      </View>

      {/* Alt Bilgi & Aksiyon */}
      <View style={styles.footerRow}>
        <View style={styles.metaInfo}>
          <Ionicons name="calendar-outline" size={14} color={mobileTheme.colors.textMuted} />
          <Text style={styles.dateText}>{event.dateLabel}</Text>
          {event.amount !== undefined && (
            <View style={styles.amountPill}>
              <Text style={styles.amountText}>{event.amount.toLocaleString("tr-TR")} ₺</Text>
            </View>
          )}
        </View>

        <Pressable
          style={[styles.actionBtn, event.isCompleted && styles.actionBtnCompleted]}
          onPress={() => onToggleComplete?.(event.id)}
        >
          <Ionicons
            name={event.isCompleted ? "checkmark-circle" : "checkmark-outline"}
            size={16}
            color={event.isCompleted ? mobileTheme.colors.success : mobileTheme.colors.text}
          />
          <Text style={[styles.actionBtnText, event.isCompleted && styles.actionBtnTextCompleted]}>
            {event.isCompleted ? "Tamamlandı" : "Tamamla"}
          </Text>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    padding: mobileTheme.spacing.md,
    marginBottom: mobileTheme.spacing.md,
    gap: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  tagGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  urgencyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  categoryBadge: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    color: mobileTheme.colors.textMuted,
  },
  countdownPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surfaceHover,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  countdownPillUrgent: {
    backgroundColor: `${mobileTheme.colors.danger}15`,
    borderColor: `${mobileTheme.colors.danger}40`,
  },
  countdownText: {
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.primary,
  },
  countdownTextUrgent: {
    color: mobileTheme.colors.danger,
  },
  mainContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: mobileTheme.colors.surfaceHover,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  titleArea: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: mobileTheme.colors.textMuted,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
    paddingTop: 10,
    marginTop: 2,
  },
  metaInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dateText: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  amountPill: {
    backgroundColor: mobileTheme.colors.surfaceHover,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
  },
  amountText: {
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceHover,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  actionBtnCompleted: {
    backgroundColor: `${mobileTheme.colors.success}15`,
    borderColor: `${mobileTheme.colors.success}40`,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  actionBtnTextCompleted: {
    color: mobileTheme.colors.success,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 20,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  emptySubtitle: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
  emptyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: mobileTheme.colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    marginTop: 8,
  },
  emptyButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.surface,
  },
}));
