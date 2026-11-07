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
 * Üçlü hızlı bakış (glanceable) dil öğrenme KPI metrik karoları.
 */
export function LangStatTilesCard() {
  const stats: StatItem[] = [
    {
      id: "hours",
      label: "Toplam Pratik",
      value: "42.5 Sa",
      subValue: "Bu hafta 4.2 sa",
      icon: "time-outline",
      color: mobileTheme.colors.primary,
      lightBg: mobileTheme.colors.primarySoft,
    },
    {
      id: "vocab",
      label: "Kelime Haznesi",
      value: "1.4K",
      subValue: "+32 bu hafta",
      icon: "layers-outline",
      color: mobileTheme.colors.accent,
      lightBg: mobileTheme.colors.surfaceRaised,
    },
    {
      id: "streak",
      label: "Günlük Seri",
      value: "12 Gün",
      subValue: "En iyi: 28 gün",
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
