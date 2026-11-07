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
 * Üçlü hızlı bakış (glanceable) sınav hazırlık KPI metrik karoları.
 */
export function ExamStatTilesCard() {
  const stats: StatItem[] = [
    {
      id: "questions",
      label: "Bugün Çözülen",
      value: "140 Soru",
      subValue: "Hedef: 160 soru",
      icon: "checkmark-done-circle-outline",
      color: mobileTheme.colors.primary,
      lightBg: mobileTheme.colors.primarySoft,
    },
    {
      id: "net",
      label: "Son Deneme",
      value: "88.5 Net",
      subValue: "+4.5 net artış",
      icon: "trending-up-outline",
      color: mobileTheme.colors.success,
      lightBg: mobileTheme.colors.surfaceRaised,
    },
    {
      id: "focus",
      label: "Odak Süresi",
      value: "4.5 Saat",
      subValue: "6 Pomodoro seansı",
      icon: "time-outline",
      color: mobileTheme.colors.accent,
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
    fontSize: 14,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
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
