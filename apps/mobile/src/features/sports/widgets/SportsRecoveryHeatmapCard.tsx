import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type MuscleGroup = {
  name: string;
  recoveryPct: number;
  lastWorked: string;
};

export function SportsRecoveryHeatmapCard() {
  const muscleGroups: MuscleGroup[] = [
    { name: "Göğüs & Ön Omuz", recoveryPct: 95, lastWorked: "3 gün önce" },
    { name: "Sırt & Arka Omuz", recoveryPct: 85, lastWorked: "2 gün önce" },
    { name: "Bacak & Kalf", recoveryPct: 35, lastWorked: "Dün" },
    { name: "Kol (Biceps/Triceps)", recoveryPct: 70, lastWorked: "2 gün önce" },
    { name: "Core & Karın", recoveryPct: 100, lastWorked: "4 gün önce" },
  ];

  const getStatusColor = (pct: number) => {
    if (pct >= 80) return mobileTheme.colors.success;
    if (pct >= 50) return mobileTheme.colors.accent;
    return mobileTheme.colors.danger;
  };

  return (
    <Card style={styles.card}>
      {/* Başlık */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="body-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Kas Grubu Toparlanması</Text>
            <Text style={styles.cardSubtitle}>Hazırlık & yorgunluk seviyesi</Text>
          </View>
        </View>

        <View style={styles.recommendBadge}>
          <Ionicons name="sparkles" size={12} color={mobileTheme.colors.primary} />
          <Text style={styles.recommendText}>Öneri Hazır</Text>
        </View>
      </View>

      {/* Kas Grupları İlerleme Çubukları */}
      <View style={styles.groupsContainer}>
        {muscleGroups.map(group => {
          const color = getStatusColor(group.recoveryPct);
          const isReady = group.recoveryPct >= 80;
          return (
            <View key={group.name} style={styles.groupRow}>
              <View style={styles.groupInfo}>
                <Text style={styles.groupName}>{group.name}</Text>
                <Text style={styles.groupLast}>{group.lastWorked}</Text>
              </View>

              <View style={styles.groupBarContainer}>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: `${group.recoveryPct}%`, backgroundColor: color }]} />
                </View>
                <View style={styles.pctWrapper}>
                  <Text style={[styles.pctText, { color }]}>%{group.recoveryPct}</Text>
                  <Text style={styles.statusLabel}>{isReady ? "Hazır" : "Yenileniyor"}</Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>

      {/* Günün Antrenman Odak Önerisi */}
      <View style={styles.focusBox}>
        <View style={styles.focusIcon}>
          <Ionicons name="checkmark-done-circle" size={20} color={mobileTheme.colors.success} />
        </View>
        <View style={styles.focusTextWrapper}>
          <Text style={styles.focusTitle}>Bugünün İdeal Odağı</Text>
          <Text style={styles.focusDesc}>
            Bacak kasları toparlanırken, <Text style={styles.boldText}>Göğüs & Sırt</Text> veya hafif tempolu yürüyüş
            için vücudun tam hazır durumda!
          </Text>
        </View>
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
  recommendBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: `${mobileTheme.colors.primary}14`,
  },
  recommendText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  groupsContainer: {
    gap: 12,
  },
  groupRow: {
    gap: 4,
  },
  groupInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  groupName: {
    ...mobileTheme.type.body,
    fontSize: 13,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  groupLast: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  groupBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  barTrack: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 4,
  },
  pctWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    width: 90,
    justifyContent: "flex-end",
  },
  pctText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "700",
  },
  statusLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  focusBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: mobileTheme.colors.border,
  },
  focusIcon: {
    marginTop: 2,
  },
  focusTextWrapper: {
    flex: 1,
    gap: 2,
  },
  focusTitle: {
    ...mobileTheme.type.body,
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  focusDesc: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    lineHeight: 16,
    color: mobileTheme.colors.textSecondary,
  },
  boldText: {
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
}));
