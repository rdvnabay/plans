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

export function SportsVolumeBreakdownCard({ branches = [] }: SportsVolumeBreakdownCardProps) {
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

        {totalMinutes > 0 ? (
          <View style={styles.totalBadge}>
            <Text style={styles.totalText}>{totalMinutes} dk</Text>
          </View>
        ) : (
          <View style={styles.warningBadge}>
            <Text style={styles.warningBadgeText}>API Desteği Yok</Text>
          </View>
        )}
      </View>

      {branches.length === 0 ? (
        <View style={styles.noticeBox}>
          <Ionicons name="information-circle-outline" size={20} color={mobileTheme.colors.warning} />
          <Text style={styles.noticeText}>
            Haftalık branş dağılımı analizi için sunucu (API) tarafında toplu metrik uç noktası henüz aktif değildir.
          </Text>
        </View>
      ) : (
        <>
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
        </>
      )}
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
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  totalBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  totalText: {
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  warningBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: `${mobileTheme.colors.warning}15`,
    borderWidth: 1,
    borderColor: `${mobileTheme.colors.warning}30`,
  },
  warningBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.warning,
  },
  noticeBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  noticeText: {
    flex: 1,
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
    lineHeight: 18,
  },
  barContainer: {
    paddingTop: 4,
  },
  multiBar: {
    height: 10,
    borderRadius: 5,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    flexDirection: "row",
    overflow: "hidden",
    gap: 2,
  },
  barSegment: {
    height: "100%",
    borderRadius: 2,
  },
  branchList: {
    gap: 12,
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
    fontSize: 14,
    color: mobileTheme.colors.text,
    fontWeight: "500",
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
    minWidth: 32,
    textAlign: "right",
  },
}));
