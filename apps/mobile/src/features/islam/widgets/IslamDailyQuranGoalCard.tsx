import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type IslamDailyQuranGoalCardProps = {
  dailyPagesRead?: number;
  dailyPagesGoal?: number;
};

export function IslamDailyQuranGoalCard({ dailyPagesRead = 3, dailyPagesGoal = 4 }: IslamDailyQuranGoalCardProps) {
  const [pages, setPages] = useState(dailyPagesRead);
  const percent = Math.min(Math.round((pages / dailyPagesGoal) * 100), 100);
  const isCompleted = pages >= dailyPagesGoal;

  const addPage = () => {
    setPages(prev => prev + 1);
  };

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="document-text-outline" size={18} color={mobileTheme.colors.success} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Günlük Kur&apos;an Hedefi</Text>
            <Text style={styles.cardSubtitle}>Günde 4 sayfa = Ayda 1 Hatim</Text>
          </View>
        </View>

        <View style={[styles.badge, isCompleted ? styles.badgeSuccess : styles.badgeNormal]}>
          <Text style={[styles.badgeText, isCompleted && styles.badgeTextSuccess]}>
            {isCompleted ? "Tamamlandı" : `${dailyPagesGoal - pages} sf kaldı`}
          </Text>
        </View>
      </View>

      {/* Büyük Sayı & Hızlı Ekle */}
      <View style={styles.contentRow}>
        <View>
          <Text style={styles.bigNumber}>
            {pages} <Text style={styles.bigUnit}>/ {dailyPagesGoal} sayfa</Text>
          </Text>
          <Text style={styles.subText}>Bugün okunan miktar</Text>
        </View>

        <Pressable
          style={styles.addBtn}
          onPress={addPage}
          accessibilityRole="button"
          accessibilityLabel="+1 sayfa oku ve ekle"
        >
          <Ionicons name="add" size={18} color={mobileTheme.colors.onPrimary} />
          <Text style={styles.addBtnText}>+1 Sayfa</Text>
        </Pressable>
      </View>

      {/* Bar */}
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${percent}%` }]} />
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
    backgroundColor: `${mobileTheme.colors.success}18`,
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
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  badgeSuccess: {
    backgroundColor: `${mobileTheme.colors.success}1A`,
  },
  badgeNormal: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  badgeText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  badgeTextSuccess: {
    color: mobileTheme.colors.success,
  },
  contentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  bigNumber: {
    fontSize: 28,
    fontWeight: "800",
    color: mobileTheme.colors.text,
  },
  bigUnit: {
    fontSize: 15,
    fontWeight: "500",
    color: mobileTheme.colors.textMuted,
  },
  subText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    marginTop: 2,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primary,
  },
  addBtnText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.onPrimary,
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.success,
  },
}));
