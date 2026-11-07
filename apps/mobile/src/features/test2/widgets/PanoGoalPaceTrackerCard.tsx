import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type GoalItem = {
  id: string;
  domain: string;
  title: string;
  progressPercent: number;
  status: "onTrack" | "delayed" | "completed";
  daysLeft: number;
};

const GOALS_DATA: GoalItem[] = [
  {
    id: "g1",
    domain: "Sınav",
    title: "TYT 90 Net Barajına Ulaş",
    progressPercent: 88,
    status: "onTrack",
    daysLeft: 12,
  },
  {
    id: "g2",
    domain: "Kitap",
    title: "Bu Ay 3 Kitap Bitir (2/3)",
    progressPercent: 66,
    status: "onTrack",
    daysLeft: 8,
  },
  {
    id: "g3",
    domain: "Dil",
    title: "B2 Seviyesi 150 Yeni Kelime",
    progressPercent: 40,
    status: "delayed",
    daysLeft: 5,
  },
  { id: "g4", domain: "Spor", title: "Haftalık 3 Koşu Seansı", progressPercent: 100, status: "completed", daysLeft: 2 },
];

/**
 * Hedef Temposu & Milestone Takibi:
 * Çoklu alan hedeflerinin gerçekleşme temposu ve riskli hedefler.
 */
export function PanoGoalPaceTrackerCard() {
  const completedCount = GOALS_DATA.filter(g => g.status === "completed").length;
  const delayedCount = GOALS_DATA.filter(g => g.status === "delayed").length;

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Durum */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="flag-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Hedef Temposu</Text>
            <Text style={styles.cardSubtitle}>Aktif hedeflerin gerçekleşme hızı</Text>
          </View>
        </View>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {completedCount} Tamam · {delayedCount} Gecikmede
          </Text>
        </View>
      </View>

      {/* Hedef Listesi */}
      <View style={styles.goalsList}>
        {GOALS_DATA.map(goal => {
          const isDone = goal.status === "completed";
          const isDelayed = goal.status === "delayed";

          const statusColor = isDone
            ? mobileTheme.colors.success
            : isDelayed
              ? mobileTheme.colors.warning
              : mobileTheme.colors.primary;

          const statusText = isDone ? "Tamamlandı" : isDelayed ? "Gecikmede" : "Yolunda";

          return (
            <View key={goal.id} style={styles.goalRow}>
              <View style={styles.goalTop}>
                <View style={styles.goalTitleGroup}>
                  <View style={styles.domainTag}>
                    <Text style={styles.domainTagText}>{goal.domain}</Text>
                  </View>
                  <Text style={styles.goalTitle} numberOfLines={1}>
                    {goal.title}
                  </Text>
                </View>

                <View style={styles.statusGroup}>
                  <Text style={[styles.statusText, { color: statusColor }]}>{statusText}</Text>
                  <Text style={styles.percentText}>%{goal.progressPercent}</Text>
                </View>
              </View>

              {/* İlerleme Çubuğu */}
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${goal.progressPercent}%`, backgroundColor: statusColor }]} />
              </View>

              <View style={styles.goalBottom}>
                <Text style={styles.daysLeftText}>{goal.daysLeft} gün kaldı</Text>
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
    padding: 16,
    gap: 14,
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
    flex: 1,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
  },
  badge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  badgeText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  goalsList: {
    gap: 10,
  },
  goalRow: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  goalTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  goalTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  domainTag: {
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
  },
  domainTagText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  goalTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
    flex: 1,
  },
  statusGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "600",
  },
  percentText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 12,
    color: mobileTheme.colors.text,
  },
  track: {
    height: 6,
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: 3,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 3,
  },
  goalBottom: {
    alignItems: "flex-end",
  },
  daysLeftText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
}));
