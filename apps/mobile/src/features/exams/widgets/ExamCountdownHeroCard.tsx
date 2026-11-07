import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type CountdownHeroProps = {
  examName?: string;
  daysLeft?: number;
  targetRank?: string;
  examDate?: string;
  totalDays?: number;
  onPress?: () => void;
};

/**
 * Sınava kalan gün geri sayımı, hedef sıralama ve motivasyon hero kartı.
 */
export function ExamCountdownHeroCard({
  examName = "YKS 2027 (TYT & AYT)",
  daysLeft = 218,
  targetRank = "İlk 10.000",
  examDate = "19 Haziran 2027",
  totalDays = 365,
  onPress,
}: CountdownHeroProps) {
  const passedDays = totalDays - daysLeft;
  const progressPercent = Math.min(Math.round((passedDays / totalDays) * 100), 100);

  const cardContent = (
    <Card style={styles.card}>
      {/* Üst Başlık & Hedef Derece */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="school-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>{examName}</Text>
            <Text style={styles.cardSubtitle}>Sınav Tarihi: {examDate}</Text>
          </View>
        </View>

        <View style={styles.targetBadge}>
          <Ionicons name="trophy-outline" size={12} color={mobileTheme.colors.accent} />
          <Text style={styles.targetText}>{targetRank}</Text>
        </View>
      </View>

      {/* Büyük Geri Sayım Rakamı */}
      <View style={styles.countdownSection}>
        <View style={styles.daysRow}>
          <Text style={styles.daysNumber}>{daysLeft}</Text>
          <Text style={styles.daysLabel}>GÜN KALDI</Text>
        </View>
        <Text style={styles.studyNote}>
          Hazırlık sürecinin <Text style={styles.studyNoteBold}>%{progressPercent}</Text>&apos;lik kısmı geride kaldı.
        </Text>
      </View>

      {/* Süreç Çubuğu */}
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${progressPercent}%` }]} />
      </View>

      {/* Alt Zaman Çizelgesi Özeti */}
      <View style={styles.footerRow}>
        <View style={styles.footerItem}>
          <Text style={styles.footerLabel}>Geçen Gün</Text>
          <Text style={styles.footerValue}>{passedDays} gün</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.footerItem}>
          <Text style={styles.footerLabel}>Kalan Gün</Text>
          <Text style={styles.footerValue}>{daysLeft} gün</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.footerItem}>
          <Text style={styles.footerLabel}>Hedef Net</Text>
          <Text style={[styles.footerValue, { color: mobileTheme.colors.primary }]}>95+ Net</Text>
        </View>
      </View>
    </Card>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${examName}: ${daysLeft} gün kaldı. Hedef: ${targetRank}`}
        accessibilityHint="Hedef ve sınav tarihini düzenle"
        onPress={onPress}
      >
        {cardContent}
      </Pressable>
    );
  }

  return cardContent;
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
  targetBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  targetText: {
    ...mobileTheme.type.label,
    fontSize: 11,
    color: mobileTheme.colors.accent,
  },
  countdownSection: {
    gap: 2,
  },
  daysRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
  },
  daysNumber: {
    ...mobileTheme.type.heading,
    fontSize: 32,
    lineHeight: 38,
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  daysLabel: {
    ...mobileTheme.type.label,
    fontSize: 12,
    letterSpacing: 0.8,
    color: mobileTheme.colors.textMuted,
  },
  studyNote: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  studyNoteBold: {
    color: mobileTheme.colors.text,
    fontWeight: "600",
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
    backgroundColor: mobileTheme.colors.primary,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  footerItem: {
    alignItems: "center",
    gap: 2,
  },
  footerLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  footerValue: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  divider: {
    width: 1,
    height: 20,
    backgroundColor: mobileTheme.colors.border,
  },
}));
