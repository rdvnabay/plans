import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type BookReadingRingCardProps = {
  dailyPagesRead?: number;
  dailyPagesGoal?: number;
  dailyMinutesRead?: number;
  dailyMinutesGoal?: number;
};

/**
 * Apple Books & Kindle esintili günlük okuma hedefi halkası ve mikro ilerleme kartı.
 */
export function BookReadingRingCard({
  dailyPagesRead = 0,
  dailyPagesGoal = 30,
  dailyMinutesRead = 0,
  dailyMinutesGoal = 40,
}: BookReadingRingCardProps) {
  const [viewMode, setViewMode] = useState<"pages" | "time">("pages");

  const current = viewMode === "pages" ? dailyPagesRead : dailyMinutesRead;
  const goal = viewMode === "pages" ? dailyPagesGoal : dailyMinutesGoal;
  const unit = viewMode === "pages" ? "sayfa" : "dk";
  const percent = Math.min(Math.round((current / Math.max(goal, 1)) * 100), 100);
  const remaining = Math.max(0, goal - current);
  const isCompleted = current >= goal && goal > 0;

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Görünüm Değiştirici */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="book" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View style={styles.titleTextGroup}>
            <Text style={styles.cardTitle}>Günlük Okuma Hedefi</Text>
            <Text style={styles.cardSubtitle}>Günün okuma ritmi</Text>
          </View>
        </View>

        <Pressable
          style={[styles.badge, isCompleted ? styles.badgeSuccess : styles.badgeNormal]}
          onPress={() => setViewMode(prev => (prev === "pages" ? "time" : "pages"))}
          hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Hedef modunu değiştir"
        >
          <Ionicons
            name={viewMode === "pages" ? "document-text-outline" : "time-outline"}
            size={13}
            color={isCompleted ? mobileTheme.colors.success : mobileTheme.colors.textSecondary}
          />
          <Text style={[styles.badgeText, isCompleted && styles.badgeTextSuccess]}>
            {viewMode === "pages" ? "Sayfa Modu" : "Süre Modu"}
          </Text>
        </Pressable>
      </View>

      {/* Ana Metrik Satırı */}
      <View style={styles.metricRow}>
        <View style={styles.largeMetricBlock}>
          <Text style={styles.mainNumber}>
            {current}
            <Text style={styles.mainUnit}>
              {" "}
              / {goal} {unit}
            </Text>
          </Text>
          <Text style={styles.metricDescription}>
            {isCompleted ? "Günün hedefi tamamlandı! 🎉" : `Hedefe ulaşmak için ${remaining} ${unit} kaldı`}
          </Text>
        </View>

        <View style={styles.percentPill}>
          <Text style={styles.percentValue}>%{percent}</Text>
          <Text style={styles.percentLabel}>tamamlandı</Text>
        </View>
      </View>

      {/* İlerleme Çubuğu & Ticks */}
      <View style={styles.progressContainer}>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${percent}%` }]} />
        </View>
        <View style={styles.ticksRow}>
          {[25, 50, 75, 100].map(tick => (
            <View key={tick} style={styles.tickItem}>
              <View style={[styles.tickDot, percent >= tick ? styles.tickDotActive : styles.tickDotInactive]} />
              <Text style={styles.tickText}>%{tick}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Alt Mikro Bilgi */}
      <View style={styles.footerRow}>
        <View style={styles.footerItem}>
          <Ionicons name="document-text-outline" size={14} color={mobileTheme.colors.textMuted} />
          <Text style={styles.footerText}>
            Bugün: <Text style={styles.footerValue}>{dailyPagesRead} sf</Text>
          </Text>
        </View>
        <View style={styles.footerDivider} />
        <View style={styles.footerItem}>
          <Ionicons name="time-outline" size={14} color={mobileTheme.colors.textMuted} />
          <Text style={styles.footerText}>
            Süre: <Text style={styles.footerValue}>{dailyMinutesRead} dk</Text>
          </Text>
        </View>
        <View style={styles.footerDivider} />
        <View style={styles.footerItem}>
          <Ionicons name="information-circle-outline" size={14} color={mobileTheme.colors.warning} />
          <Text style={styles.footerText}>
            Seri/Hız: <Text style={styles.footerNotice}>API desteği yok</Text>
          </Text>
        </View>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 16,
    padding: 18,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderColor: mobileTheme.colors.border,
    borderWidth: 1,
    ...mobileTheme.shadow.card,
  },
  headerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  titleGroup: {
    flex: 1,
    minWidth: 160,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  titleTextGroup: {
    flex: 1,
    minWidth: 0,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.subheading,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    maxWidth: "100%",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
  },
  badgeNormal: {
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderColor: mobileTheme.colors.border,
  },
  badgeSuccess: {
    backgroundColor: mobileTheme.colors.successSoft,
    borderColor: mobileTheme.colors.success,
  },
  badgeText: {
    flexShrink: 1,
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  badgeTextSuccess: {
    color: mobileTheme.colors.success,
  },
  metricRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  largeMetricBlock: {
    flex: 1,
    gap: 4,
  },
  mainNumber: {
    ...mobileTheme.type.title,
    color: mobileTheme.colors.text,
  },
  mainUnit: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.textMuted,
  },
  metricDescription: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  percentPill: {
    alignItems: "flex-end",
    backgroundColor: mobileTheme.colors.surfaceSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.lg,
  },
  percentValue: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.primary,
  },
  percentLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  progressContainer: {
    gap: 8,
  },
  track: {
    height: 10,
    borderRadius: 5,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: mobileTheme.colors.primary,
    borderRadius: 5,
  },
  ticksRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 2,
  },
  tickItem: {
    alignItems: "center",
    gap: 2,
  },
  tickDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  tickDotActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  tickDotInactive: {
    backgroundColor: mobileTheme.colors.border,
  },
  tickText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  footerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  footerItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  footerText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  footerValue: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  footerNotice: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.warning,
  },
  footerDivider: {
    width: 1,
    height: 12,
    backgroundColor: mobileTheme.colors.border,
  },
}));
