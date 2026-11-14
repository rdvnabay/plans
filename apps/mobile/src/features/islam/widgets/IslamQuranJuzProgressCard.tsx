import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { QURAN_TOTAL_PAGES } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { useQuranProgress } from "@/features/islam/quranApi";
import { mobileTheme, themedStyles } from "@/theme";

type IslamQuranJuzProgressCardProps = {
  currentJuz?: number;
  lastPage?: number;
  totalPages?: number;
  lastSurahName?: string;
  lastAyahNumber?: number;
};

export function IslamQuranJuzProgressCard({
  currentJuz: propCurrentJuz,
  lastPage: propLastPage,
  totalPages: propTotalPages,
  lastSurahName,
  lastAyahNumber,
}: IslamQuranJuzProgressCardProps) {
  const { data: progress } = useQuranProgress();

  const totalPages = propTotalPages ?? progress?.totalPages ?? QURAN_TOTAL_PAGES;
  const lastPage = propLastPage ?? progress?.lastPage ?? 0;
  const currentJuz =
    propCurrentJuz ?? progress?.currentJuzNumber ?? (lastPage > 0 ? Math.floor((lastPage - 1) / 20) + 1 : 1);

  const percent = totalPages > 0 ? Math.min(Math.round((lastPage / totalPages) * 100), 100) : 0;
  const remainingPages = Math.max(0, totalPages - lastPage);
  const juzPage = lastPage > 0 ? lastPage % 20 || 20 : 0;
  const surahLabel = lastSurahName ?? (lastPage > 0 ? "Son okuma" : "Henüz başlanmadı");
  const ayahLabel = lastAyahNumber ? ` (${lastAyahNumber}. Ayet)` : "";

  return (
    <Card style={styles.card}>
      {/* Üst Başlık */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="book-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Hatim & Kur&apos;an İlerlemesi</Text>
            <Text style={styles.cardSubtitle}>Cüz ve sayfa takibi</Text>
          </View>
        </View>

        <View style={styles.juzBadge}>
          <Text style={styles.juzBadgeText}>{currentJuz}. Cüz</Text>
        </View>
      </View>

      {/* Ana Metrik & Sayfa */}
      <View style={styles.metricRow}>
        <View style={styles.largeMetricBlock}>
          <Text style={styles.mainNumber}>
            {lastPage}
            <Text style={styles.mainUnit}> / {totalPages} sf</Text>
          </Text>
          <Text style={styles.metricDescription}>
            {lastPage > 0 ? (
              <>
                Son okunan: <Text style={styles.boldText}>{surahLabel}</Text>
                {ayahLabel}
              </>
            ) : (
              <Text style={styles.boldText}>Henüz okuma kaydedilmedi</Text>
            )}
          </Text>
        </View>

        <View style={styles.percentPill}>
          <Text style={styles.percentValue}>%{percent}</Text>
          <Text style={styles.percentLabel}>tamamlandı</Text>
        </View>
      </View>

      {/* İlerleme Çubuğu */}
      <View style={styles.progressContainer}>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${percent}%` }]} />
        </View>
      </View>

      {/* Alt Bilgiler */}
      <View style={styles.footerRow}>
        <View style={styles.footerItem}>
          <Ionicons name="bookmark-outline" size={14} color={mobileTheme.colors.textMuted} />
          <Text style={styles.footerText}>
            Cüz İçi: <Text style={styles.footerValue}>{juzPage}/20 sf</Text>
          </Text>
        </View>
        <View style={styles.footerDivider} />
        <View style={styles.footerItem}>
          <Ionicons name="hourglass-outline" size={14} color={mobileTheme.colors.textMuted} />
          <Text style={styles.footerText}>
            Kalan: <Text style={styles.footerValue}>{remainingPages} sf</Text>
          </Text>
        </View>
        <View style={styles.footerDivider} />
        <View style={styles.footerItem}>
          <Ionicons name="sparkles-outline" size={14} color={mobileTheme.colors.textMuted} />
          <Text style={styles.footerText}>
            Hatim: <Text style={styles.footerValue}>{progress?.currentKhatmNumber ?? 1}. hatim</Text>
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
  juzBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: `${mobileTheme.colors.primary}18`,
  },
  juzBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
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
    fontSize: 32,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    letterSpacing: -0.5,
  },
  mainUnit: {
    fontSize: 16,
    fontWeight: "500",
    color: mobileTheme.colors.textMuted,
  },
  metricDescription: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    marginTop: 2,
  },
  boldText: {
    fontWeight: "700",
    color: mobileTheme.colors.text,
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
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    textTransform: "uppercase",
  },
  progressContainer: {
    gap: 6,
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
    fontSize: 12,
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
