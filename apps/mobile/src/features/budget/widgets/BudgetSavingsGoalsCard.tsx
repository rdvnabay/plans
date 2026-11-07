import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type SavingsGoal = {
  id: string;
  name: string;
  saved: number;
  target: number;
  icon: keyof typeof Ionicons.glyphMap;
};

const INITIAL_GOALS: SavingsGoal[] = [
  { id: "emergency", name: "Acil Durum Fonu", saved: 35000, target: 50000, icon: "shield-outline" },
  { id: "travel", name: "Yaz Tatili & Seyahat", saved: 12000, target: 20000, icon: "airplane-outline" },
  { id: "laptop", name: "Yeni Laptop", saved: 28000, target: 30000, icon: "laptop-outline" },
];

/**
 * Birikim hedefleri (sinking funds), ilerleme çubukları ve kumbara kartı.
 */
export function BudgetSavingsGoalsCard() {
  const [goals, setGoals] = useState<SavingsGoal[]>(INITIAL_GOALS);

  const handleAddSavings = (id: string) => {
    setGoals(prev => prev.map(g => (g.id === id ? { ...g, saved: Math.min(g.target, g.saved + 500) } : g)));
  };

  const totalSaved = goals.reduce((acc, curr) => acc + curr.saved, 0);
  const totalTarget = goals.reduce((acc, curr) => acc + curr.target, 0);
  const overallPercent = Math.round((totalSaved / totalTarget) * 100);

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Toplam İlerleme */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="sparkles-outline" size={18} color={mobileTheme.colors.success} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Birikim Kumbaraları</Text>
            <Text style={styles.cardSubtitle}>
              Toplam: {totalSaved.toLocaleString("tr-TR")} / {totalTarget.toLocaleString("tr-TR")} ₺ (%{overallPercent})
            </Text>
          </View>
        </View>

        <View style={styles.overallBadge}>
          <Text style={styles.overallText}>%{overallPercent}</Text>
        </View>
      </View>

      {/* Hedefler Listesi */}
      <View style={styles.list}>
        {goals.map(item => {
          const percent = Math.min(Math.round((item.saved / item.target) * 100), 100);
          const remaining = item.target - item.saved;
          const isDone = item.saved >= item.target;

          return (
            <View key={item.id} style={styles.goalItem}>
              <View style={styles.goalHeader}>
                <View style={styles.goalTitleGroup}>
                  <Ionicons name={item.icon} size={15} color={mobileTheme.colors.primary} />
                  <Text style={styles.goalName}>{item.name}</Text>
                </View>
                <Pressable
                  accessibilityLabel={`${item.name} hedefine 500 TL ekle`}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.addQuickBtn, pressed && styles.btnPressed]}
                  onPress={() => handleAddSavings(item.id)}
                >
                  <Ionicons name="add" size={12} color={mobileTheme.colors.primary} />
                  <Text style={styles.addQuickText}>+500 ₺</Text>
                </Pressable>
              </View>

              <View style={styles.track}>
                <View style={[styles.fill, { width: `${percent}%` }, isDone && styles.fillDone]} />
              </View>

              <View style={styles.goalFooter}>
                <Text style={styles.savedText}>
                  {item.saved.toLocaleString("tr-TR")} ₺ / {item.target.toLocaleString("tr-TR")} ₺
                </Text>
                <Text style={styles.remainingText}>
                  {isDone ? "Tamamlandı! 🎉" : `${remaining.toLocaleString("tr-TR")} ₺ kaldı`}
                </Text>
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
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: mobileTheme.colors.surfaceRaised,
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
  overallBadge: {
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  overallText: {
    ...mobileTheme.type.label,
    fontSize: 11,
    color: mobileTheme.colors.primary,
  },
  list: {
    gap: 12,
  },
  goalItem: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    gap: 6,
  },
  goalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  goalTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  goalName: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.text,
    fontWeight: "600",
  },
  addQuickBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  btnPressed: {
    opacity: 0.7,
  },
  addQuickText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.primary,
    fontWeight: "600",
  },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.surface,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.primary,
  },
  fillDone: {
    backgroundColor: mobileTheme.colors.success,
  },
  goalFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  savedText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  remainingText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textSecondary,
    fontWeight: "500",
  },
}));
