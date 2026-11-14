import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { formatDurationCompact, toDateKey } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { dayKeyOf } from "@/features/modules";
import { weekSkills, type Practice } from "@/features/language/practice";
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

type LangStatTilesCardProps = {
  practices?: readonly Practice[];
};

/**
 * Üçlü hızlı bakış (glanceable) dil öğrenme KPI metrik karoları.
 */
export function LangStatTilesCard({ practices = [] }: LangStatTilesCardProps) {
  const totalMinutes = practices.reduce((sum, p) => sum + p.minutes, 0);
  const week = weekSkills(practices, toDateKey(new Date()));
  const activeDays = new Set(practices.map(p => dayKeyOf(p.createdAt))).size;

  const stats: StatItem[] = [
    {
      id: "hours",
      label: "Toplam Pratik",
      value: totalMinutes > 0 ? formatDurationCompact(totalMinutes) : "0 dk",
      subValue: `Bu hafta ${formatDurationCompact(week.total)}`,
      icon: "time-outline",
      color: mobileTheme.colors.primary,
      lightBg: mobileTheme.colors.primarySoft,
    },
    {
      id: "vocab",
      label: "Kelime Haznesi",
      value: "—",
      subValue: "API desteği yok",
      icon: "warning-outline",
      color: mobileTheme.colors.warning,
      lightBg: mobileTheme.colors.surfaceRaised,
    },
    {
      id: "streak",
      label: "Aktif Gün",
      value: `${activeDays} Gün`,
      subValue: `Bu hafta ${week.days} gün`,
      icon: "flame-outline",
      color: mobileTheme.colors.primary,
      lightBg: mobileTheme.colors.primarySoft,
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
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
  subText: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
}));
