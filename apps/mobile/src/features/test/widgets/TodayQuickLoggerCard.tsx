import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type QuickAction = {
  id: string;
  name: string;
  unit: string;
  icon: keyof typeof Ionicons.glyphMap;
  count: number;
};

const INITIAL_ACTIONS: QuickAction[] = [
  { id: "book", name: "Kitap Oku", unit: "sayfa", icon: "book-outline", count: 40 },
  { id: "exam", name: "Soru Çöz", unit: "soru", icon: "school-outline", count: 120 },
  { id: "sport", name: "Yürüyüş", unit: "dk", icon: "walk-outline", count: 35 },
  { id: "water", name: "Su İç", unit: "bardak", icon: "water-outline", count: 6 },
];

/**
 * Tek Dokunuşla Mikro Kayıt (Quick Logger):
 * Gün içinde sık yapılan alan eylemlerini tek dokunuşla kaydetme barı.
 */
export function TodayQuickLoggerCard() {
  const [actions, setActions] = useState<QuickAction[]>(INITIAL_ACTIONS);
  const [lastLogged, setLastLogged] = useState<string | null>(null);

  const increment = (id: string, amount: number, label: string) => {
    setActions(prev => prev.map(item => (item.id === id ? { ...item, count: item.count + amount } : item)));
    setLastLogged(`+${amount} ${label} kaydedildi!`);
    setTimeout(() => setLastLogged(null), 3000);
  };

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Bildirim */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="flash-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Hızlı Kayıt</Text>
            <Text style={styles.cardSubtitle}>Tek dokunuşla mikro aktivite ekle</Text>
          </View>
        </View>

        {lastLogged && (
          <View style={styles.feedbackBadge}>
            <Ionicons name="checkmark" size={12} color={mobileTheme.colors.success} />
            <Text style={styles.feedbackText}>{lastLogged}</Text>
          </View>
        )}
      </View>

      {/* 4'lü Hızlı Eylem Grid */}
      <View style={styles.grid}>
        {actions.map(item => (
          <View key={item.id} style={styles.actionTile}>
            <View style={styles.tileTop}>
              <View style={styles.actionIconWrap}>
                <Ionicons name={item.icon} size={16} color={mobileTheme.colors.primary} />
              </View>
              <Text style={styles.actionName}>{item.name}</Text>
            </View>

            <Text style={styles.currentVal}>
              {item.count} <Text style={styles.unitText}>{item.unit}</Text>
            </Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${item.name} için bir birim ekle`}
              onPress={() => increment(item.id, item.id === "water" ? 1 : 10, item.name)}
              style={styles.addBtn}
            >
              <Ionicons name="add" size={14} color={mobileTheme.colors.primary} />
              <Text style={styles.addBtnText}>{item.id === "water" ? "+1" : "+10"}</Text>
            </Pressable>
          </View>
        ))}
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
  feedbackBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  feedbackText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.success,
  },
  grid: {
    flexDirection: "row",
    gap: 8,
  },
  actionTile: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 10,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  tileTop: {
    alignItems: "center",
    gap: 4,
  },
  actionIconWrap: {
    width: 28,
    height: 28,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  actionName: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.text,
    textAlign: "center",
  },
  currentVal: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  unitText: {
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
    fontWeight: "normal",
  },
  addBtn: {
    minHeight: 48,
    width: "100%",
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: mobileTheme.radius.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  addBtnText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
}));
