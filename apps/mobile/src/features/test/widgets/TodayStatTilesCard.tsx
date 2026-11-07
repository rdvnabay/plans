import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type StatTilesProps = {
  completedPlans?: number;
  totalPlans?: number;
  focusMinutes?: number;
  streakDays?: number;
};

/**
 * Günün Nabzı: 3 adet glanceable özet karo
 * (Tamamlanan planlar, odak süresi ve streak serisi).
 */
export function TodayStatTilesCard({
  completedPlans = 5,
  totalPlans = 8,
  focusMinutes = 150,
  streakDays = 12,
}: StatTilesProps) {
  const focusFormatted = `${(focusMinutes / 60).toFixed(1)} sa`;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Ionicons name="stats-chart-outline" size={16} color={mobileTheme.colors.primary} />
        <Text style={styles.headerTitle}>Günün Nabzı</Text>
      </View>

      <View style={styles.grid}>
        {/* 1. Planlar */}
        <View style={styles.tile}>
          <View style={styles.iconWrap}>
            <Ionicons name="checkbox-outline" size={16} color={mobileTheme.colors.primary} />
          </View>
          <Text style={styles.tileValue}>
            {completedPlans}/{totalPlans}
          </Text>
          <Text style={styles.tileLabel}>Plan Tamamlandı</Text>
        </View>

        {/* 2. Odak Süresi */}
        <View style={styles.tile}>
          <View style={[styles.iconWrap, styles.iconWrapAccent]}>
            <Ionicons name="timer-outline" size={16} color={mobileTheme.colors.accent} />
          </View>
          <Text style={styles.tileValue}>{focusFormatted}</Text>
          <Text style={styles.tileLabel}>Derin Odak</Text>
        </View>

        {/* 3. Seri */}
        <View style={styles.tile}>
          <View style={[styles.iconWrap, styles.iconWrapSuccess]}>
            <Ionicons name="flame-outline" size={16} color={mobileTheme.colors.success} />
          </View>
          <Text style={styles.tileValue}>{streakDays} Gün</Text>
          <Text style={styles.tileLabel}>Kesintisiz Seri</Text>
        </View>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 12,
    padding: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerTitle: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  grid: {
    flexDirection: "row",
    gap: 8,
  },
  tile: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 10,
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrapAccent: {
    backgroundColor: mobileTheme.colors.accentSoft,
  },
  iconWrapSuccess: {
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  tileValue: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  tileLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textSecondary,
    textAlign: "center",
  },
}));
