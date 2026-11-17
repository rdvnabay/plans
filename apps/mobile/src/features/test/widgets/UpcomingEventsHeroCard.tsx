import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import type { UpcomingEventItem } from "../types";

type UpcomingEventsHeroCardProps = {
  event?: UpcomingEventItem;
  periodLabel?: string;
  onToggleComplete?: (id: string) => void;
  onAddPress?: () => void;
};

export function UpcomingEventsHeroCard({
  event,
  periodLabel,
  onToggleComplete,
  onAddPress,
}: UpcomingEventsHeroCardProps) {
  if (!event) {
    return (
      <Card style={styles.card}>
        <View style={styles.emptyContainer}>
          <Ionicons name="flask-outline" size={28} color={mobileTheme.colors.primary} />
          <Text style={styles.emptyTitle}>
            {periodLabel ? `${periodLabel} İçin Sıradaki Etkinlik Yok` : "Aktif Ajanda Etkinliği Yok"}
          </Text>
          <Text style={styles.emptySubtitle}>
            Bu döneme yeni bir test etkinliği ekleyebilir veya farklı bir aya/yıllık görünüme geçebilirsiniz.
          </Text>
          {onAddPress && (
            <Pressable
              style={styles.emptyActionBtn}
              onPress={onAddPress}
              accessibilityRole="button"
              accessibilityLabel="Test verisi ekle"
            >
              <Ionicons name="add" size={16} color={mobileTheme.colors.onPrimary} />
              <Text style={styles.emptyActionText}>Test Verisi Ekle</Text>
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
          <Text style={[styles.countdownText, isUrgent && styles.countdownTextUrgent]}>{event.remainingText}</Text>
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
          accessibilityRole="button"
          accessibilityLabel={event.isCompleted ? "Tamamlandı olarak işaretlendi" : "Tamamla"}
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
    ...mobileTheme.type.captionStrong,
    letterSpacing: 0.8,
    color: mobileTheme.colors.textMuted,
  },
  countdownPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xs,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
  },
  countdownPillUrgent: {
    backgroundColor: mobileTheme.colors.dangerSoft,
  },
  countdownText: {
    ...mobileTheme.type.captionStrong,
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
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  titleArea: {
    flex: 1,
    gap: mobileTheme.spacing.xxs,
  },
  title: {
    ...mobileTheme.type.subheading,
    color: mobileTheme.colors.text,
  },
  subtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: mobileTheme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  metaInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  dateText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  amountPill: {
    backgroundColor: mobileTheme.colors.accentSoft,
    paddingHorizontal: 6,
    paddingVertical: mobileTheme.spacing.xxs,
    borderRadius: mobileTheme.radius.sm,
    marginLeft: mobileTheme.spacing.xs,
  },
  amountText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.accentText,
    fontVariant: ["tabular-nums"],
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  actionBtnCompleted: {
    backgroundColor: mobileTheme.colors.successSoft,
    borderColor: mobileTheme.colors.success,
  },
  actionBtnText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  actionBtnTextCompleted: {
    color: mobileTheme.colors.success,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 20,
    gap: 6,
  },
  emptyTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  emptySubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
  emptyActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xs,
    backgroundColor: mobileTheme.colors.primary,
    paddingHorizontal: mobileTheme.spacing.md,
    paddingVertical: mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.full,
    marginTop: mobileTheme.spacing.xs,
    minHeight: mobileTheme.touchTarget.min,
  },
  emptyActionText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
  },
}));
