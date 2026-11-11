import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type SportsGoalsBreakdownCardProps = {
  goalMinutes: number;
  currentMinutes: number;
  activeDays: number;
  totalDays?: number;
  onEditGoal?: () => void;
};

/**
 * Spor hedefleri sekmesine özel tempo, başarı ve DSÖ sağlık kriteri analiz widget'ı.
 */
export function SportsGoalsBreakdownCard({
  goalMinutes,
  currentMinutes,
  activeDays,
  totalDays = 7,
  onEditGoal,
}: SportsGoalsBreakdownCardProps) {
  const remainingMinutes = Math.max(0, goalMinutes - currentMinutes);
  const remainingDays = Math.max(1, totalDays - activeDays);
  const dailyTargetPace = Math.ceil(remainingMinutes / remainingDays);
  const isGoalReached = remainingMinutes === 0;

  // DSÖ 150 dk/hafta kriteri karşılaştırması
  const whoThreshold = 150;
  const whoReached = currentMinutes >= whoThreshold;
  const whoDiff = Math.max(0, whoThreshold - currentMinutes);

  return (
    <Card style={styles.card}>
      {/* Kart Başlığı */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="locate-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Hedef Temposu & Başarı</Text>
            <Text style={styles.cardSubtitle}>Haftalık ilerleme ritmin</Text>
          </View>
        </View>

        {onEditGoal && (
          <Pressable
            hitSlop={8}
            onPress={onEditGoal}
            accessibilityRole="button"
            accessibilityLabel="Hedefi düzenle"
            style={styles.editBtn}
          >
            <Ionicons name="create-outline" size={14} color={mobileTheme.colors.primary} />
            <Text style={styles.editBtnText}>Düzenle</Text>
          </Pressable>
        )}
      </View>

      {/* İki Sütunlu Tempo ve Durum Kartları */}
      <View style={styles.metricsGrid}>
        <View style={styles.metricBox}>
          <View style={styles.metricHeader}>
            <Ionicons
              name={isGoalReached ? "checkmark-circle" : "speedometer-outline"}
              size={16}
              color={isGoalReached ? mobileTheme.colors.success : mobileTheme.colors.primary}
            />
            <Text style={styles.metricLabel}>Günlük Tempo</Text>
          </View>
          <Text style={styles.metricValue}>
            {isGoalReached ? "Başarıldı" : `${dailyTargetPace} dk`}
          </Text>
          <Text style={styles.metricDesc}>
            {isGoalReached
              ? "Haftalık hedef tamamlandı! 🏆"
              : `Hedef için günde ortalama`}
          </Text>
        </View>

        <View style={styles.metricBox}>
          <View style={styles.metricHeader}>
            <Ionicons name="calendar-outline" size={16} color={mobileTheme.colors.accent} />
            <Text style={styles.metricLabel}>Aktif Günler</Text>
          </View>
          <Text style={styles.metricValue}>
            {activeDays} <Text style={styles.metricUnit}>/ {totalDays} gün</Text>
          </Text>
          <Text style={styles.metricDesc}>
            {activeDays >= 3 ? "Düzenli antrenman ritmi" : "Daha fazla gün ekle"}
          </Text>
        </View>
      </View>

      {/* Sağlık Standartı (DSÖ) Bilgi Şeridi */}
      <View style={[styles.banner, whoReached ? styles.bannerSuccess : styles.bannerNeutral]}>
        <Ionicons
          name={whoReached ? "shield-checkmark" : "heart-outline"}
          size={18}
          color={whoReached ? mobileTheme.colors.success : mobileTheme.colors.primary}
        />
        <View style={styles.bannerContent}>
          <Text style={styles.bannerTitle}>
            {whoReached ? "DSÖ Önerisi Karşılandı" : "DSÖ Sağlık Eşiği (150 dk)"}
          </Text>
          <Text style={styles.bannerText}>
            {whoReached
              ? "Dünya Sağlık Örgütü'nün haftalık 150 dk orta yoğunluklu hareket kriterini aştın."
              : `Temel kalp ve metabolizma sağlığı için ${whoDiff} dk daha hareket öneriliyor.`}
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
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  editBtnText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.primary,
  },
  metricsGrid: {
    flexDirection: "row",
    gap: 12,
  },
  metricBox: {
    flex: 1,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    gap: 4,
  },
  metricHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metricLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontWeight: "600",
  },
  metricValue: {
    fontSize: 20,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  metricUnit: {
    fontSize: 13,
    fontWeight: "500",
    color: mobileTheme.colors.textMuted,
  },
  metricDesc: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  banner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
  },
  bannerNeutral: {
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  bannerSuccess: {
    backgroundColor: `${mobileTheme.colors.success}1A`,
  },
  bannerContent: {
    flex: 1,
    gap: 2,
  },
  bannerTitle: {
    ...mobileTheme.type.label,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  bannerText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    lineHeight: 16,
  },
}));
