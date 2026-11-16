import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import { getAreaColorTokens, LIVE_AREAS_DATA } from "../mockData";
import type { AreaModuleKey } from "../types";

type Props = {
  onAreaAction?: (key: AreaModuleKey, action: string) => void;
};

export function BentoEcosystemPrototype({ onAreaAction }: Props) {
  const heroAreas = LIVE_AREAS_DATA.slice(0, 2); // Sınav & Kitap
  const quadAreas = LIVE_AREAS_DATA.slice(2, 6); // Spor, Dersler, Dil, İslami
  const budgetArea = LIVE_AREAS_DATA[6]; // Bütçe

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>BENTO EKOSİSTEMİ · CANLI DURUM PANOSU</Text>
        <Text style={styles.livePulse}>● Canlı Veri</Text>
      </View>

      {/* 1. Sıra: 2 Büyük Hero Bento Hücresi */}
      <View style={styles.heroRow}>
        {heroAreas.map(item => {
          const tokens = getAreaColorTokens(item.key);
          return (
            <View key={item.key} style={[styles.heroCard, { borderColor: tokens.color }]}>
              <View style={styles.heroTop}>
                <View style={[styles.iconCircle, { backgroundColor: tokens.soft }]}>
                  <Ionicons name={item.icon} size={20} color={tokens.color} />
                </View>
                <View style={[styles.streakBadge, { backgroundColor: tokens.soft }]}>
                  <Ionicons name="flame" size={12} color={tokens.color} />
                  <Text style={[styles.streakText, { color: tokens.color }]}>{item.streakDays}g</Text>
                </View>
              </View>

              <Text style={styles.heroTitle} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.heroSub} numberOfLines={1}>
                {item.description}
              </Text>

              {/* İlerleme Çubuğu */}
              <View style={styles.progressWrap}>
                <View style={styles.progressBg}>
                  <View
                    style={[styles.progressBar, { width: `${item.progressPercent}%`, backgroundColor: tokens.color }]}
                  />
                </View>
                <Text style={styles.progressText}>{item.statValue}</Text>
              </View>

              {/* Hızlı Aksiyon Butonu */}
              <Pressable
                accessibilityRole="button"
                onPress={() => onAreaAction?.(item.key, item.quickActionLabel)}
                style={({ pressed }) => [styles.quickBtn, { backgroundColor: tokens.color }, pressed && styles.pressed]}
              >
                <Text style={styles.quickBtnText}>{item.quickActionLabel}</Text>
              </Pressable>
            </View>
          );
        })}
      </View>

      {/* 2. Sıra: 4 Kompakt Kare Bento Kutusu (2x2) */}
      <View style={styles.quadGrid}>
        {quadAreas.map(item => {
          const tokens = getAreaColorTokens(item.key);
          return (
            <View key={item.key} style={styles.quadCard}>
              <View style={styles.quadTop}>
                <View style={[styles.quadIconCircle, { backgroundColor: tokens.soft }]}>
                  <Ionicons name={item.icon} size={16} color={tokens.color} />
                </View>
                <Text style={[styles.quadStat, { color: tokens.color }]}>{item.statValue}</Text>
              </View>
              <Text style={styles.quadTitle} numberOfLines={1}>
                {item.shortLabel}
              </Text>
              <Text style={styles.quadDesc} numberOfLines={1}>
                {item.statLabel}
              </Text>
            </View>
          );
        })}
      </View>

      {/* 3. Sıra: Yatay Finans / Bütçe Şeridi */}
      {budgetArea && (
        <View style={styles.budgetStrip}>
          <View style={styles.budgetLeft}>
            <View style={[styles.quadIconCircle, { backgroundColor: getAreaColorTokens("budget").soft }]}>
              <Ionicons name={budgetArea.icon} size={18} color={getAreaColorTokens("budget").color} />
            </View>
            <View style={styles.budgetTextWrap}>
              <Text style={styles.budgetTitle}>Aylık Bütçe Nabzı</Text>
              <Text style={styles.budgetSub}>{budgetArea.description}</Text>
            </View>
          </View>
          <View style={styles.budgetRight}>
            <Text style={styles.budgetStat}>{budgetArea.statValue}</Text>
            <Text style={styles.budgetStatSub}>harcandı</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 10,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
    letterSpacing: 0.5,
  },
  livePulse: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.success,
  },
  heroRow: {
    flexDirection: "row",
    gap: 10,
  },
  heroCard: {
    flex: 1,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1.5,
    gap: 6,
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
  },
  streakText: {
    ...mobileTheme.type.captionStrong,
  },
  heroTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    marginTop: 2,
  },
  heroSub: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  progressWrap: {
    gap: 4,
    marginVertical: 2,
  },
  progressBg: {
    height: 5,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: mobileTheme.radius.full,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    borderRadius: mobileTheme.radius.full,
  },
  progressText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  quickBtn: {
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  quickBtnText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
  },
  quadGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  quadCard: {
    width: "48.5%",
    padding: 10,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 4,
  },
  quadTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  quadIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  quadStat: {
    ...mobileTheme.type.captionStrong,
  },
  quadTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  quadDesc: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  budgetStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  budgetLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  budgetTextWrap: {
    gap: 2,
  },
  budgetTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  budgetSub: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  budgetRight: {
    alignItems: "flex-end",
  },
  budgetStat: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.accentText,
  },
  budgetStatSub: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  pressed: {
    opacity: 0.75,
  },
}));
