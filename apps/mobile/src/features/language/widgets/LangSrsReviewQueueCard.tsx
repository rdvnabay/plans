import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type SrsQueueProps = {
  newCards?: number;
  learningCards?: number;
  reviewCards?: number;
  estimatedMinutes?: number;
};

/**
 * Aralıklı tekrar (SRS) kart kuyruğu ve pratik başlatıcı kartı.
 */
export function LangSrsReviewQueueCard({
  newCards = 8,
  learningCards = 12,
  reviewCards = 8,
  estimatedMinutes = 5,
}: SrsQueueProps) {
  const totalCards = newCards + learningCards + reviewCards;

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Tahmini Süre */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="repeat-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Tekrar Kuyruğu</Text>
            <Text style={styles.cardSubtitle}>Aralıklı tekrar algoritması (SRS)</Text>
          </View>
        </View>

        <View style={styles.timeBadge}>
          <Ionicons name="time-outline" size={12} color={mobileTheme.colors.textMuted} />
          <Text style={styles.timeText}>~{estimatedMinutes} dk</Text>
        </View>
      </View>

      {/* 3'lü Dağılım Kartları */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <View style={[styles.statDot, { backgroundColor: mobileTheme.colors.primary }]} />
          <Text style={styles.statCount}>{newCards}</Text>
          <Text style={styles.statLabel}>Yeni</Text>
        </View>

        <View style={styles.statBox}>
          <View style={[styles.statDot, { backgroundColor: mobileTheme.colors.accent }]} />
          <Text style={styles.statCount}>{learningCards}</Text>
          <Text style={styles.statLabel}>Öğreniliyor</Text>
        </View>

        <View style={styles.statBox}>
          <View style={[styles.statDot, { backgroundColor: mobileTheme.colors.success }]} />
          <Text style={styles.statCount}>{reviewCards}</Text>
          <Text style={styles.statLabel}>Olgunlaşan</Text>
        </View>
      </View>

      {/* Hızlı Başla Eylemi */}
      <View style={styles.actionRow}>
        <View style={styles.totalInfo}>
          <Text style={styles.totalText}>
            Toplam <Text style={styles.totalBold}>{totalCards} kelime</Text> pratik bekliyor
          </Text>
        </View>

        <Pressable
          accessibilityLabel="Kelime tekrarına başla"
          accessibilityRole="button"
          style={({ pressed }) => [styles.startBtn, pressed && styles.btnPressed]}
        >
          <Ionicons name="play" size={14} color={mobileTheme.colors.surface} />
          <Text style={styles.startBtnText}>Tekrara Başla</Text>
        </Pressable>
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
    backgroundColor: mobileTheme.colors.primarySoft,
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
  timeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  timeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    fontWeight: "600",
  },
  statsRow: {
    flexDirection: "row",
    gap: 8,
  },
  statBox: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    alignItems: "center",
    gap: 2,
  },
  statDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginBottom: 2,
  },
  statCount: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 16,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  statLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  totalInfo: {
    flex: 1,
  },
  totalText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  totalBold: {
    color: mobileTheme.colors.text,
    fontWeight: "700",
  },
  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: mobileTheme.colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: mobileTheme.radius.md,
  },
  btnPressed: {
    opacity: 0.8,
  },
  startBtnText: {
    ...mobileTheme.type.label,
    fontSize: 11,
    color: mobileTheme.colors.surface,
  },
}));
