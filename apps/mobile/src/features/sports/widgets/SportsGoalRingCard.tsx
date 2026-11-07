import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type SportsGoalRingCardProps = {
  currentMinutes?: number;
  goalMinutes?: number;
  completedDays?: number;
  totalDays?: number;
  onEditGoal?: () => void;
};

/**
 * Apple Fitness & Whoop esintili modern haftalık hedef ilerleme widget'ı.
 */
export function SportsGoalRingCard({
  currentMinutes = 195,
  goalMinutes = 240,
  completedDays = 4,
  totalDays = 7,
  onEditGoal,
}: SportsGoalRingCardProps) {
  const [selectedView, setSelectedView] = useState<"time" | "days">("time");
  const percent = Math.min(Math.round((currentMinutes / Math.max(goalMinutes, 1)) * 100), 100);
  const remaining = Math.max(0, goalMinutes - currentMinutes);
  const isAhead = currentMinutes >= (goalMinutes / 7) * 4;

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Durum Rozeti */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="flame" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Haftalık Hedef Durumu</Text>
            <Text style={styles.cardSubtitle}>Pazartesi – Pazar döngüsü</Text>
          </View>
        </View>

        <Pressable
          style={[styles.badge, isAhead ? styles.badgeSuccess : styles.badgeNormal]}
          onPress={onEditGoal}
          accessibilityRole="button"
          accessibilityLabel="Hedefi düzenle"
        >
          <Ionicons
            name={isAhead ? "trending-up" : "time-outline"}
            size={13}
            color={isAhead ? mobileTheme.colors.success : mobileTheme.colors.textSecondary}
          />
          <Text style={[styles.badgeText, isAhead && styles.badgeTextSuccess]}>
            {isAhead ? "Hedefin Önündesin" : "Hedefe Doğru"}
          </Text>
          {onEditGoal && <Ionicons name="create-outline" size={12} color={mobileTheme.colors.textMuted} />}
        </Pressable>
      </View>

      {/* Ana Metrik Alanı */}
      <View style={styles.metricRow}>
        <View style={styles.largeMetricBlock}>
          <Text style={styles.mainNumber}>
            {selectedView === "time" ? `${currentMinutes}` : `${completedDays}`}
            <Text style={styles.mainUnit}>{selectedView === "time" ? " dk" : `/${totalDays} gün`}</Text>
          </Text>
          <Text style={styles.metricDescription}>
            {selectedView === "time"
              ? remaining === 0
                ? "Haftalık hedefe ulaşıldı! 🏆"
                : `${remaining} dk daha hedefe ulaştırır`
              : `${totalDays - completedDays} gün daha planlandı`}
          </Text>
        </View>

        {/* Yüzde Rozeti */}
        <Pressable
          style={styles.percentPill}
          onPress={() => setSelectedView(prev => (prev === "time" ? "days" : "time"))}
          accessibilityRole="button"
          accessibilityLabel="Görünüm değiştir"
        >
          <Text style={styles.percentValue}>%{percent}</Text>
          <Text style={styles.percentLabel}>tamamlandı</Text>
        </Pressable>
      </View>

      {/* Çok Aşamalı İlerleme Çubuğu */}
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

      {/* Alt Bilgi & Mikro Metrikler */}
      <View style={styles.footerRow}>
        <View style={styles.footerItem}>
          <Ionicons name="barbell-outline" size={14} color={mobileTheme.colors.textMuted} />
          <Text style={styles.footerText}>
            Hedef: <Text style={styles.footerValue}>{goalMinutes} dk</Text>
          </Text>
        </View>
        <View style={styles.footerDivider} />
        <View style={styles.footerItem}>
          <Ionicons name="speedometer-outline" size={14} color={mobileTheme.colors.textMuted} />
          <Text style={styles.footerText}>
            Günlük Ort:{" "}
            <Text style={styles.footerValue}>{Math.round(currentMinutes / Math.max(completedDays, 1))} dk</Text>
          </Text>
        </View>
        <View style={styles.footerDivider} />
        <View style={styles.footerItem}>
          <Ionicons name="calendar-outline" size={14} color={mobileTheme.colors.textMuted} />
          <Text style={styles.footerText}>
            Kalan: <Text style={styles.footerValue}>{Math.max(0, totalDays - completedDays)} gün</Text>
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
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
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
    ...mobileTheme.type.title,
    fontSize: 16,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    marginTop: 1,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  badgeSuccess: {
    backgroundColor: `${mobileTheme.colors.success}1A`,
  },
  badgeNormal: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  badgeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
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
  },
  mainNumber: {
    fontSize: 34,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    letterSpacing: -0.5,
  },
  mainUnit: {
    fontSize: 18,
    fontWeight: "500",
    color: mobileTheme.colors.textMuted,
  },
  metricDescription: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    marginTop: 2,
  },
  percentPill: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: mobileTheme.colors.border,
  },
  percentValue: {
    fontSize: 20,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
  },
  percentLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
    textTransform: "uppercase",
  },
  progressContainer: {
    gap: 6,
  },
  track: {
    height: 10,
    borderRadius: 5,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 5,
    backgroundColor: mobileTheme.colors.primary,
  },
  ticksRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 2,
  },
  tickItem: {
    alignItems: "center",
    gap: 3,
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
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  footerItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  footerText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  footerValue: {
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  footerDivider: {
    width: 1,
    height: 12,
    backgroundColor: mobileTheme.colors.border,
  },
}));
