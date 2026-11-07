import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type BranchVolume = {
  id: string;
  name: string;
  minutes: number;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
};

type SportsVolumeBreakdownCardProps = {
  branches?: BranchVolume[];
};

export function SportsVolumeBreakdownCard({
  branches = [
    { id: "1", name: "Fitness / Ağırlık", minutes: 90, icon: "barbell-outline", color: mobileTheme.colors.primary },
    { id: "2", name: "Koşu & Kardiyo", minutes: 55, icon: "speedometer-outline", color: mobileTheme.colors.accent },
    { id: "3", name: "Yürüyüş", minutes: 30, icon: "walk-outline", color: mobileTheme.colors.success },
    { id: "4", name: "Esneme / Yoga", minutes: 20, icon: "body-outline", color: mobileTheme.colors.textSecondary },
  ],
}: SportsVolumeBreakdownCardProps) {
  const totalMinutes = branches.reduce((acc, curr) => acc + curr.minutes, 0);

  return (
    <Card style={styles.card}>
      {/* Başlık ve Toplam Süre */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="pie-chart-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Branş Dağılımı</Text>
            <Text style={styles.cardSubtitle}>Haftalık süre ve efor dengesi</Text>
          </View>
        </View>

        <View style={styles.totalBadge}>
          <Text style={styles.totalText}>{totalMinutes} dk</Text>
        </View>
      </View>

      {/* Çok Segmentli Yatay Çubuk */}
      <View style={styles.barContainer}>
        <View style={styles.multiBar}>
          {branches.map(branch => {
            const pct = totalMinutes > 0 ? (branch.minutes / totalMinutes) * 100 : 0;
            return (
              <View
                key={branch.id}
                style={[
                  styles.barSegment,
                  {
                    flex: Math.max(pct, 2),
                    backgroundColor: branch.color,
                  },
                ]}
              />
            );
          })}
        </View>
      </View>

      {/* Branş Listesi / Ayrıntı */}
      <View style={styles.branchList}>
        {branches.map(branch => {
          const pct = totalMinutes > 0 ? Math.round((branch.minutes / totalMinutes) * 100) : 0;
          return (
            <View key={branch.id} style={styles.branchRow}>
              <View style={styles.branchLeft}>
                <View style={[styles.branchDot, { backgroundColor: branch.color }]} />
                <Ionicons name={branch.icon} size={15} color={mobileTheme.colors.textSecondary} />
                <Text style={styles.branchName}>{branch.name}</Text>
              </View>

              <View style={styles.branchRight}>
                <Text style={styles.branchMinutes}>{branch.minutes} dk</Text>
                <Text style={styles.branchPct}>%{pct}</Text>
              </View>
            </View>
          );
        })}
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
  totalBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  totalText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  barContainer: {
    gap: 4,
  },
  multiBar: {
    height: 12,
    borderRadius: 6,
    flexDirection: "row",
    overflow: "hidden",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    gap: 2,
  },
  barSegment: {
    height: "100%",
    borderRadius: 2,
  },
  branchList: {
    gap: 10,
    paddingTop: 4,
  },
  branchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  branchLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  branchDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  branchName: {
    ...mobileTheme.type.body,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  branchRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  branchMinutes: {
    ...mobileTheme.type.caption,
    fontSize: 13,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  branchPct: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    width: 32,
    textAlign: "right",
  },
}));
