import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { toDateKey } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { dayKeyOf } from "@/features/modules";
import type { Practice } from "@/features/language/practice";
import { mobileTheme, themedStyles } from "@/theme";

type LangDailyGoalCardProps = {
  practices?: readonly Practice[];
  onAddPractice?: () => void;
};

/**
 * Günlük dil çalışma özeti ve beceri kırılımı kartı (gerçek API pratik verisiyle).
 */
export function LangDailyGoalCard({ practices = [], onAddPractice }: LangDailyGoalCardProps) {
  const todayKey = toDateKey(new Date());
  const todayPractices = practices.filter(p => dayKeyOf(p.createdAt) === todayKey);
  const minutes = todayPractices.reduce((sum, p) => sum + p.minutes, 0);

  const skillTotals = todayPractices.reduce(
    (acc, p) => {
      acc[p.skill] += p.minutes;
      return acc;
    },
    { reading: 0, writing: 0, listening: 0, speaking: 0 }
  );

  const activeDaysCount = new Set(practices.map(p => dayKeyOf(p.createdAt))).size;

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="flame" size={18} color={mobileTheme.colors.accent} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Bugünkü Dil Pratiği</Text>
            <Text style={styles.cardSubtitle}>
              {activeDaysCount > 0 ? `Toplam ${activeDaysCount} aktif pratik günü` : "Henüz pratik kaydı yok"}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.progressRow}>
        <View style={styles.timeInfo}>
          <View style={styles.valueRow}>
            <Text style={styles.minutesValue}>{minutes}</Text>
            <Text style={styles.goalValue}>dk bugün</Text>
          </View>
          <Text style={styles.statusLabel}>Günlük hedef süresi henüz sunucu (API) üzerinden beslenmiyor.</Text>
        </View>

        {onAddPractice ? (
          <Pressable
            accessibilityLabel="Pratik kaydet"
            accessibilityRole="button"
            style={({ pressed }) => [styles.addBtn, pressed && styles.btnPressed]}
            onPress={onAddPractice}
          >
            <Ionicons name="add" size={16} color={mobileTheme.colors.surface} />
            <Text style={styles.addBtnText}>Kaydet</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.footerRow}>
        <View style={styles.skillItem}>
          <Ionicons name="headset-outline" size={12} color={mobileTheme.colors.textMuted} />
          <Text style={styles.skillText}>Dinleme: {skillTotals.listening} dk</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.skillItem}>
          <Ionicons name="mic-outline" size={12} color={mobileTheme.colors.textMuted} />
          <Text style={styles.skillText}>Konuşma: {skillTotals.speaking} dk</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.skillItem}>
          <Ionicons name="book-outline" size={12} color={mobileTheme.colors.textMuted} />
          <Text style={styles.skillText}>Okuma: {skillTotals.reading} dk</Text>
        </View>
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
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: mobileTheme.colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  timeInfo: {
    flex: 1,
    gap: 2,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
  },
  minutesValue: {
    ...mobileTheme.type.heading,
    fontSize: 26,
    lineHeight: 30,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  goalValue: {
    ...mobileTheme.type.caption,
    fontSize: 13,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  statusLabel: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
  },
  btnPressed: {
    opacity: 0.75,
  },
  addBtnText: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.surface,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  skillItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  skillText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  divider: {
    width: 1,
    height: 12,
    backgroundColor: mobileTheme.colors.border,
  },
}));
