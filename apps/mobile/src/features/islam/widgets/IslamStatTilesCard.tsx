import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { QURAN_TOTAL_PAGES } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { usePrayerMonth } from "@/features/islam/api";
import { useQuranProgress } from "@/features/islam/quranApi";
import { mobileTheme, themedStyles } from "@/theme";

type StatItem = {
  id: string;
  label: string;
  value: string;
  subValue: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  lightBg: string;
};

/**
 * Üçlü hızlı bakış (glanceable) İslami gelişim ve ibadet KPI karoları.
 */
export function IslamStatTilesCard() {
  const prayerMonth = usePrayerMonth(new Date());
  const quranProgress = useQuranProgress();

  const days = prayerMonth.data ?? [];
  const totalPossible = days.length * 5;
  const completedPrayers = days.reduce(
    (sum, d) =>
      sum +
      Number(Boolean(d.fajrFard)) +
      Number(Boolean(d.dhuhrFard)) +
      Number(Boolean(d.asrFard)) +
      Number(Boolean(d.maghribFard)) +
      Number(Boolean(d.ishaFard)),
    0
  );
  const prayerPercent = totalPossible > 0 ? Math.round((completedPrayers / totalPossible) * 100) : 0;

  const lastPage = quranProgress.data?.lastPage ?? 0;
  const totalPages = quranProgress.data?.totalPages ?? QURAN_TOTAL_PAGES;
  const currentJuz = quranProgress.data?.currentJuzNumber ?? (lastPage > 0 ? Math.floor((lastPage - 1) / 20) + 1 : 1);

  const stats: StatItem[] = [
    {
      id: "prayer",
      label: "Namaz Devamı",
      value: totalPossible > 0 ? `%${prayerPercent}` : "—",
      subValue: totalPossible > 0 ? `${completedPrayers}/${totalPossible} Vakit` : "Kayıt yok",
      icon: "shield-checkmark-outline",
      color: mobileTheme.colors.primary,
      lightBg: mobileTheme.colors.primarySoft,
    },
    {
      id: "quran",
      label: "Hatim Seyri",
      value: `${currentJuz}. Cüz`,
      subValue: `${lastPage} / ${totalPages} sf`,
      icon: "book-outline",
      color: mobileTheme.colors.accent,
      lightBg: mobileTheme.colors.surfaceRaised,
    },
    {
      id: "dhikr",
      label: "Haftalık Zikir",
      value: "—",
      subValue: "API desteği yok",
      icon: "warning-outline",
      color: mobileTheme.colors.warning,
      lightBg: mobileTheme.colors.surfaceRaised,
    },
  ];

  return (
    <View style={styles.container}>
      {stats.map(stat => (
        <Card key={stat.id} style={styles.tileCard}>
          <View style={[styles.iconWrapper, { backgroundColor: stat.lightBg }]}>
            <Ionicons name={stat.icon} size={16} color={stat.color} />
          </View>
          <Text style={styles.valueText}>{stat.value}</Text>
          <Text style={styles.labelText} numberOfLines={1}>
            {stat.label}
          </Text>
          <Text style={styles.subText} numberOfLines={1}>
            {stat.subValue}
          </Text>
        </Card>
      ))}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    flexDirection: "row",
    gap: 8,
  },
  tileCard: {
    flex: 1,
    padding: 12,
    alignItems: "center",
    gap: 4,
  },
  iconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  valueText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 15,
    color: mobileTheme.colors.text,
  },
  labelText: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
  subText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
}));
