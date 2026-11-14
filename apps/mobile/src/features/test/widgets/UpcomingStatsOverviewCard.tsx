import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type UpcomingStatsOverviewCardProps = {
  counts: {
    all: number;
    bill: number;
    homework: number;
    exam: number;
    calendar: number;
    pending: number;
    completed: number;
  };
};

export function UpcomingStatsOverviewCard({ counts }: UpcomingStatsOverviewCardProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        {/* Bekleyen Olaylar */}
        <View style={styles.statItem}>
          <View style={styles.iconBadgePending}>
            <Ionicons name="time-outline" size={16} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.statValue}>{counts.pending}</Text>
            <Text style={styles.statLabel}>Bekleyen</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Faturalar */}
        <View style={styles.statItem}>
          <View style={styles.iconBadgeBill}>
            <Ionicons name="receipt-outline" size={16} color={mobileTheme.colors.accentText} />
          </View>
          <View>
            <Text style={styles.statValue}>{counts.bill}</Text>
            <Text style={styles.statLabel}>Fatura</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Sınav & Ödev */}
        <View style={styles.statItem}>
          <View style={styles.iconBadgeAcademic}>
            <Ionicons name="school-outline" size={16} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.statValue}>{counts.exam + counts.homework}</Text>
            <Text style={styles.statLabel}>Akademi</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Tamamlanan */}
        <View style={styles.statItem}>
          <View style={styles.iconBadgeCompleted}>
            <Ionicons name="checkmark-done" size={16} color={mobileTheme.colors.success} />
          </View>
          <View>
            <Text style={styles.statValue}>{counts.completed}</Text>
            <Text style={styles.statLabel}>Bitti</Text>
          </View>
        </View>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    padding: mobileTheme.spacing.sm,
    marginBottom: mobileTheme.spacing.md,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
  },
  statValue: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  statLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  iconBadgePending: {
    width: 28,
    height: 28,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBadgeBill: {
    width: 28,
    height: 28,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBadgeAcademic: {
    width: 28,
    height: 28,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBadgeCompleted: {
    width: 28,
    height: 28,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.successSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: mobileTheme.colors.border,
  },
}));
