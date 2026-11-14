import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type CountdownHeroProps = {
  examName?: string;
  daysLeft?: number | null;
  targetRank?: string;
  hasTarget?: boolean;
  examDate?: string | null;
  totalDays?: number;
  onPress?: () => void;
};

/**
 * Sınava kalan gün geri sayımı, hedef sıralama ve motivasyon hero kartı.
 */
export function ExamCountdownHeroCard({
  examName = "YKS (TYT & AYT)",
  daysLeft = null,
  targetRank = "Net hedefi belirle",
  hasTarget = false,
  examDate = null,
  totalDays = 365,
  onPress,
}: CountdownHeroProps) {
  const hasDate = examDate !== null && daysLeft !== null;
  const passedDays = hasDate ? Math.max(0, totalDays - daysLeft) : 0;
  const progressPercent = hasDate ? Math.min(Math.round((passedDays / totalDays) * 100), 100) : 0;

  const cardContent = (
    <Card style={styles.card}>
      {/* Üst Başlık & Hedef Derece */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="school-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View style={styles.titleCopy}>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {examName}
            </Text>
            <Text style={styles.cardSubtitle} numberOfLines={1}>
              {hasDate ? `Sınav Tarihi: ${examDate}` : "Sınav Tarihi: Henüz açıklanmadı"}
            </Text>
          </View>
        </View>

        <View style={[styles.targetBadge, hasTarget && styles.targetBadgeActive]}>
          <Ionicons
            name={hasTarget ? "flag" : "flag-outline"}
            size={12}
            color={hasTarget ? mobileTheme.colors.primaryDeep : mobileTheme.colors.textSecondary}
          />
          <Text style={[styles.targetText, hasTarget && styles.targetTextActive]}>{targetRank}</Text>
        </View>
      </View>

      {hasDate ? (
        <>
          {/* Büyük Geri Sayım Rakamı */}
          <View style={styles.countdownSection}>
            <View style={styles.daysRow}>
              <Text style={styles.daysNumber}>{daysLeft}</Text>
              <Text style={styles.daysLabel}>GÜN KALDI</Text>
            </View>
            {progressPercent > 0 ? (
              <Text style={styles.studyNote}>
                Hazırlık sürecinin <Text style={styles.studyNoteBold}>%{progressPercent}</Text>&apos;lik kısmı geride
                kaldı.
              </Text>
            ) : null}
          </View>

          {/* Süreç Çubuğu */}
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${progressPercent}%` }]} />
          </View>
        </>
      ) : (
        /* Sınav Tarihi Henüz Belirlenmediğinde Durum Alanı */
        <View style={styles.pendingSection}>
          <View style={styles.pendingRow}>
            <Ionicons name="calendar-outline" size={22} color={mobileTheme.colors.primary} />
            <Text style={styles.pendingTitle}>Tarih Bekleniyor</Text>
          </View>
          <Text style={styles.pendingNote}>
            Resmî takvim açıklandığında geri sayım başlayacak. Tahmini bir tarih girmek için dokunabilirsin.
          </Text>
        </View>
      )}
    </Card>
  );

  const accessibleTarget = targetRank.startsWith("Hedef") ? targetRank : `Hedef: ${targetRank}`;

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          hasDate
            ? `${examName}: ${daysLeft} gün kaldı. ${accessibleTarget}`
            : `${examName}: Sınav tarihi henüz açıklanmadı. ${accessibleTarget}`
        }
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
    gap: 12,
  },
  titleGroup: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  titleCopy: {
    flex: 1,
    minWidth: 0,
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
    flexShrink: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  targetBadgeActive: {
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  targetText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  targetTextActive: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.primaryDeep,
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
  pendingSection: {
    gap: 6,
    paddingVertical: 4,
  },
  pendingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  pendingTitle: {
    ...mobileTheme.type.heading,
    fontSize: 20,
    lineHeight: 26,
    color: mobileTheme.colors.text,
  },
  pendingNote: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    lineHeight: 18,
  },
}));
