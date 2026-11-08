import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type DomainScore = {
  id: string;
  name: string;
  score: number;
  status: "strong" | "balanced" | "needsAttention";
  icon: keyof typeof Ionicons.glyphMap;
};

const DEFAULT_DOMAINS: DomainScore[] = [
  { id: "islam", name: "İslami Gelişim", score: 92, status: "strong", icon: "moon-outline" },
  { id: "exam", name: "Sınav Hazırlığı", score: 88, status: "strong", icon: "school-outline" },
  { id: "lang", name: "Dil Öğrenme", score: 82, status: "balanced", icon: "chatbubble-ellipses-outline" },
  { id: "sports", name: "Spor & Egzersiz", score: 78, status: "balanced", icon: "fitness-outline" },
  { id: "library", name: "Kitap Okuma", score: 74, status: "balanced", icon: "book-outline" },
  { id: "budget", name: "Bütçe & Finans", score: 65, status: "needsAttention", icon: "wallet-outline" },
];

/**
 * Yaşam Dengesi Skoru Kartı:
 * 6 ana hayat alanının haftalık dengesi, güçlü yönler ve ilgi bekleyen alanlar.
 */
export function PanoLifeBalanceRadarCard() {
  const [domains] = useState<DomainScore[]>(DEFAULT_DOMAINS);

  const averageScore = Math.round(domains.reduce((acc, d) => acc + d.score, 0) / domains.length);

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Genel Denge Rozeti */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="pie-chart-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Yaşam Dengesi</Text>
            <Text style={styles.cardSubtitle}>6 alanın haftalık uyum puanı</Text>
          </View>
        </View>

        <View style={styles.scoreBadge}>
          <Text style={styles.scoreNumber}>%{averageScore}</Text>
          <Text style={styles.scoreLabel}>Genel Denge</Text>
        </View>
      </View>

      {/* 6 Alan İlerleme Dağılımı */}
      <View style={styles.domainList}>
        {domains.map(item => {
          const isStrong = item.status === "strong";
          const isAttention = item.status === "needsAttention";

          const statusColor = isStrong
            ? mobileTheme.colors.success
            : isAttention
              ? mobileTheme.colors.warning
              : mobileTheme.colors.primary;

          const statusLabel = isStrong ? "Güçlü" : isAttention ? "İlgi Bekliyor" : "Dengeli";

          return (
            <View key={item.id} style={styles.domainRow}>
              <View style={styles.domainLeft}>
                <View style={[styles.domainIconWrap, { backgroundColor: `${statusColor}18` }]}>
                  <Ionicons name={item.icon} size={15} color={statusColor} />
                </View>
                <Text style={styles.domainName} numberOfLines={1}>
                  {item.name}
                </Text>
              </View>

              <View style={styles.barCol}>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${item.score}%`, backgroundColor: statusColor }]} />
                </View>
              </View>

              <View style={styles.domainRight}>
                <Text style={[styles.scoreText, { color: statusColor }]}>%{item.score}</Text>
                <Text style={styles.statusTagText}>{statusLabel}</Text>
              </View>
            </View>
          );
        })}
      </View>

      {/* Denge Tavsiyesi */}
      <View style={styles.adviceBox}>
        <Ionicons name="compass-outline" size={15} color={mobileTheme.colors.primary} />
        <Text style={styles.adviceText}>
          İslami gelişim ve sınav temposu çok güçlü. Hafta sonu bütçe harcamalarını kontrol edip kitap okumaya 1 saat
          ekleyerek dengeyi zirveye taşıyabilirsin.
        </Text>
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
  scoreBadge: {
    alignItems: "flex-end",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  scoreNumber: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    color: mobileTheme.colors.primary,
  },
  scoreLabel: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    color: mobileTheme.colors.textMuted,
  },
  domainList: {
    gap: 10,
  },
  domainRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  domainLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    width: 120,
  },
  domainIconWrap: {
    width: 26,
    height: 26,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  domainName: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.text,
    flex: 1,
  },
  barCol: {
    flex: 1,
  },
  track: {
    height: 6,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: 3,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 3,
  },
  domainRight: {
    alignItems: "flex-end",
    width: 65,
  },
  scoreText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 12,
  },
  statusTagText: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    color: mobileTheme.colors.textMuted,
  },
  adviceBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    padding: 10,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  adviceText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
    flex: 1,
    lineHeight: 16,
  },
}));
