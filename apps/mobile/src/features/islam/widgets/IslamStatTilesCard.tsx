import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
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
  const stats: StatItem[] = [
    {
      id: "prayer",
      label: "Namaz Devamı",
      value: "%94",
      subValue: "132/140 Vakit",
      icon: "shield-checkmark-outline",
      color: mobileTheme.colors.primary,
      lightBg: mobileTheme.colors.primarySoft,
    },
    {
      id: "quran",
      label: "Hatim Seyri",
      value: "14. Cüz",
      subValue: "285 / 604 sf",
      icon: "book-outline",
      color: mobileTheme.colors.accent,
      lightBg: mobileTheme.colors.surfaceRaised,
    },
    {
      id: "dhikr",
      label: "Haftalık Zikir",
      value: "1.4K",
      subValue: "+340 adet",
      icon: "sparkles-outline",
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
