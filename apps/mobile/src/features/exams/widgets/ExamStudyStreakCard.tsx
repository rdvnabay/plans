import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

// 28 günlük (4 hafta) çalışma yoğunlukları (0: dinlenme, 1: hafif, 2: orta, 3: yoğun)
const STREAK_DAYS: { day: number; level: 0 | 1 | 2 | 3; count: number }[] = [
  { day: 1, level: 2, count: 90 },
  { day: 2, level: 3, count: 140 },
  { day: 3, level: 2, count: 85 },
  { day: 4, level: 3, count: 160 },
  { day: 5, level: 1, count: 40 },
  { day: 6, level: 3, count: 180 },
  { day: 7, level: 2, count: 110 },
  { day: 8, level: 3, count: 150 },
  { day: 9, level: 3, count: 165 },
  { day: 10, level: 2, count: 95 },
  { day: 11, level: 3, count: 140 },
  { day: 12, level: 2, count: 80 },
  { day: 13, level: 3, count: 175 },
  { day: 14, level: 3, count: 190 },
  { day: 15, level: 2, count: 105 },
  { day: 16, level: 3, count: 150 },
  { day: 17, level: 3, count: 160 },
  { day: 18, level: 2, count: 90 },
  { day: 19, level: 3, count: 140 },
  { day: 20, level: 3, count: 155 },
  { day: 21, level: 2, count: 100 },
  { day: 22, level: 3, count: 170 },
  { day: 23, level: 3, count: 165 },
  { day: 24, level: 3, count: 180 },
  { day: 25, level: 2, count: 85 },
  { day: 26, level: 3, count: 150 },
  { day: 27, level: 3, count: 160 },
  { day: 28, level: 2, count: 120 },
];

const WEEK_DAYS = ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"];

/**
 * Çalışma Serisi & Isı Haritası (Streak):
 * 28 günlük çalışma yoğunluk matrisi ve zinciri kırma motivasyonu.
 */
export function ExamStudyStreakCard({
  currentStreak = 18,
  longestStreak = 34,
  totalActiveDays = 142,
}: {
  currentStreak?: number;
  longestStreak?: number;
  totalActiveDays?: number;
}) {
  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Mevcut Seri */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="flame-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Çalışma Serisi</Text>
            <Text style={styles.cardSubtitle}>Zinciri kırma disiplini</Text>
          </View>
        </View>

        <View style={styles.streakBadge}>
          <Ionicons name="flame" size={14} color={mobileTheme.colors.accent} />
          <Text style={styles.streakText}>{currentStreak} Gün Kesintisiz</Text>
        </View>
      </View>

      {/* İstatistik Rozetleri */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{currentStreak}</Text>
          <Text style={styles.statLabel}>Güncel Seri</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{longestStreak}</Text>
          <Text style={styles.statLabel}>En Uzun Seri</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{totalActiveDays}</Text>
          <Text style={styles.statLabel}>Toplam Gün</Text>
        </View>
      </View>

      {/* 28 Günlük Isı Haritası Matrisi */}
      <View style={styles.matrixContainer}>
        {/* Gün Başlıkları */}
        <View style={styles.weekHeaders}>
          {WEEK_DAYS.map(day => (
            <Text key={day} style={styles.dayHeaderText}>
              {day}
            </Text>
          ))}
        </View>

        {/* 4 Hafta Grid */}
        <View style={styles.grid}>
          {STREAK_DAYS.map(item => {
            const bg =
              item.level === 3
                ? mobileTheme.colors.primary
                : item.level === 2
                  ? mobileTheme.colors.accent
                  : item.level === 1
                    ? mobileTheme.colors.surfaceSoft
                    : mobileTheme.colors.surfaceRaised;

            return (
              <View
                key={item.day}
                style={[styles.gridCell, { backgroundColor: bg }]}
                accessibilityLabel={`Gün ${item.day}: ${item.count} soru`}
              />
            );
          })}
        </View>

        {/* Lejant (Açıklama) */}
        <View style={styles.legendRow}>
          <Text style={styles.legendLabel}>Az</Text>
          <View style={[styles.legendBox, { backgroundColor: mobileTheme.colors.surfaceRaised }]} />
          <View style={[styles.legendBox, { backgroundColor: mobileTheme.colors.surfaceSoft }]} />
          <View style={[styles.legendBox, { backgroundColor: mobileTheme.colors.accent }]} />
          <View style={[styles.legendBox, { backgroundColor: mobileTheme.colors.primary }]} />
          <Text style={styles.legendLabel}>Yoğun</Text>
        </View>
      </View>

      {/* Motivasyon Notu */}
      <View style={styles.footerWrap}>
        <Ionicons name="sparkles-outline" size={15} color={mobileTheme.colors.accent} />
        <Text style={styles.footerMessage}>
          Harika gidiyorsun! Bugün 40 soru daha çözerek seriyi 19. güne taşıyabilirsin.
        </Text>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 14,
    padding: 16,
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
    flex: 1,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.accentSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  streakText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.onAccent,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  statBox: {
    alignItems: "center",
    gap: 2,
  },
  statNumber: {
    ...mobileTheme.type.heading,
    fontSize: 18,
    color: mobileTheme.colors.text,
  },
  statLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: mobileTheme.colors.border,
  },
  matrixContainer: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 8,
  },
  weekHeaders: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  dayHeaderText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
    width: 24,
    textAlign: "center",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 6,
    paddingHorizontal: 4,
  },
  gridCell: {
    width: 24,
    height: 24,
    borderRadius: 4,
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 6,
    paddingTop: 4,
  },
  legendBox: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  legendLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  footerWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    padding: 10,
    borderRadius: mobileTheme.radius.sm,
  },
  footerMessage: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.text,
    flex: 1,
    lineHeight: 16,
  },
}));
