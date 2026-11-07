import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type LangDailyGoalCardProps = {
  initialMinutes?: number;
  goalMinutes?: number;
  streakDays?: number;
};

/**
 * Günlük dil çalışma süresi hedefi, seri takibi ve hızlı süre ekleme kartı.
 */
export function LangDailyGoalCard({ initialMinutes = 14, goalMinutes = 20, streakDays = 12 }: LangDailyGoalCardProps) {
  const [minutes, setMinutes] = useState(initialMinutes);
  const percent = Math.min(Math.round((minutes / goalMinutes) * 100), 100);
  const isCompleted = minutes >= goalMinutes;

  const handleAddFiveMinutes = () => {
    setMinutes(prev => prev + 5);
  };

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Seri Rozeti */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="flame" size={18} color={mobileTheme.colors.accent} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Günlük Dil Hedefi</Text>
            <Text style={styles.cardSubtitle}>{streakDays} gündür kesintisiz pratiktesin</Text>
          </View>
        </View>

        <View style={styles.streakBadge}>
          <Ionicons name="sparkles" size={12} color={mobileTheme.colors.primary} />
          <Text style={styles.streakText}>🔥 {streakDays} Gün</Text>
        </View>
      </View>

      {/* İlerleme ve Süre Göstergesi */}
      <View style={styles.progressRow}>
        <View style={styles.timeInfo}>
          <View style={styles.valueRow}>
            <Text style={styles.minutesValue}>{minutes}</Text>
            <Text style={styles.goalValue}>/ {goalMinutes} dk</Text>
          </View>
          <Text style={styles.statusLabel}>
            {isCompleted ? "Günlük hedef tamamlandı! 🎉" : `${goalMinutes - minutes} dk daha pratik yap`}
          </Text>
        </View>

        <Pressable
          accessibilityLabel="5 dakika çalışma ekle"
          accessibilityRole="button"
          style={({ pressed }) => [styles.addBtn, pressed && styles.btnPressed]}
          onPress={handleAddFiveMinutes}
        >
          <Ionicons name="add" size={16} color={mobileTheme.colors.surface} />
          <Text style={styles.addBtnText}>+5 Dk</Text>
        </Pressable>
      </View>

      {/* İlerleme Çubuğu */}
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${percent}%` }, isCompleted && styles.fillCompleted]} />
      </View>

      {/* Alt Beceri Kırılımı */}
      <View style={styles.footerRow}>
        <View style={styles.skillItem}>
          <Ionicons name="headset-outline" size={12} color={mobileTheme.colors.textMuted} />
          <Text style={styles.skillText}>Dinleme: 6 dk</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.skillItem}>
          <Ionicons name="mic-outline" size={12} color={mobileTheme.colors.textMuted} />
          <Text style={styles.skillText}>Konuşma: 4 dk</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.skillItem}>
          <Ionicons name="book-outline" size={12} color={mobileTheme.colors.textMuted} />
          <Text style={styles.skillText}>Okuma: 4 dk</Text>
        </View>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 14,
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
    borderRadius: 10,
    backgroundColor: mobileTheme.colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
  },
  streakText: {
    ...mobileTheme.type.label,
    fontSize: 11,
    color: mobileTheme.colors.primary,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  timeInfo: {
    gap: 2,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
  },
  minutesValue: {
    ...mobileTheme.type.heading,
    fontSize: 26,
    lineHeight: 30,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  goalValue: {
    ...mobileTheme.type.caption,
    fontSize: 13,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  statusLabel: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
  },
  btnPressed: {
    opacity: 0.75,
  },
  addBtnText: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.surface,
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.accent,
  },
  fillCompleted: {
    backgroundColor: mobileTheme.colors.success,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  skillItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  skillText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  divider: {
    width: 1,
    height: 12,
    backgroundColor: mobileTheme.colors.border,
  },
}));
