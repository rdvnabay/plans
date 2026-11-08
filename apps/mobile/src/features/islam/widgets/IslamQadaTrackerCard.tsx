import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type QadaItem = {
  id: string;
  name: string;
  count: number;
};

const INITIAL_QADA: QadaItem[] = [
  { id: "fajr", name: "Sabah", count: 18 },
  { id: "dhuhr", name: "Öğle", count: 24 },
  { id: "asr", name: "İkindi", count: 26 },
  { id: "maghrib", name: "Akşam", count: 14 },
  { id: "isha", name: "Yatsı", count: 32 },
  { id: "witr", name: "Vitir", count: 28 },
];

/**
 * Kaza namazları borç takibi, tek dokunuşla düşme ve telafi planı kartı.
 */
export function IslamQadaTrackerCard() {
  const [qadaList, setQadaList] = useState<QadaItem[]>(INITIAL_QADA);

  const totalCount = qadaList.reduce((acc, curr) => acc + curr.count, 0);
  const totalDays = Math.ceil(totalCount / 6);

  const handleDecrement = (id: string) => {
    setQadaList(prev => prev.map(item => (item.id === id ? { ...item, count: Math.max(0, item.count - 1) } : item)));
  };

  const handleIncrement = (id: string) => {
    setQadaList(prev => prev.map(item => (item.id === id ? { ...item, count: item.count + 1 } : item)));
  };

  return (
    <Card style={styles.card}>
      {/* Başlık ve Toplam Kaza Özeti */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="checkbox-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Kaza Namazları</Text>
            <Text style={styles.cardSubtitle}>Düzenli telafi ve borç takibi</Text>
          </View>
        </View>

        <View style={styles.badgePill}>
          <Text style={styles.badgeValue}>{totalCount} Vakit</Text>
          <Text style={styles.badgeSub}>~{totalDays} gün</Text>
        </View>
      </View>

      {/* Vakit Izgarası (2 satır x 3 sütun) */}
      <View style={styles.grid}>
        {qadaList.map(item => (
          <View key={item.id} style={styles.gridItem}>
            <Text style={styles.itemName}>{item.name}</Text>
            <Text style={styles.itemCount}>{item.count}</Text>
            <View style={styles.buttonRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.name} kazasını bir artır`}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                style={({ pressed }) => [styles.adjBtn, pressed && styles.btnPressed]}
                onPress={() => handleIncrement(item.id)}
              >
                <Ionicons name="add" size={14} color={mobileTheme.colors.textMuted} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.name} kazasını kıldım, bir eksilt`}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                style={({ pressed }) => [styles.adjBtnPrimary, pressed && styles.btnPressed]}
                onPress={() => handleDecrement(item.id)}
              >
                <Ionicons name="checkmark" size={14} color={mobileTheme.colors.onPrimary} />
              </Pressable>
            </View>
          </View>
        ))}
      </View>

      {/* Alt Bilgi & İlerleme Notu */}
      <View style={styles.footerRow}>
        <View style={styles.motivationalRow}>
          <Ionicons name="sparkles" size={15} color={mobileTheme.colors.accent} />
          <Text style={styles.motivationalText}>Bu hafta 6 kaza namazı kılındı. Maşallah!</Text>
        </View>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 14,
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
    borderRadius: 10,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontSize: 12,
  },
  badgePill: {
    alignItems: "flex-end",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  badgeValue: {
    ...mobileTheme.type.label,
    fontSize: 13,
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  badgeSub: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  gridItem: {
    flexBasis: "31%",
    flexGrow: 1,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 10,
    alignItems: "center",
    gap: 4,
  },
  itemName: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    fontWeight: "600",
  },
  itemCount: {
    ...mobileTheme.type.heading,
    fontSize: 18,
    color: mobileTheme.colors.text,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  buttonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  adjBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  adjBtnPrimary: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: mobileTheme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  btnPressed: {
    opacity: 0.7,
  },
  footerRow: {
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  motivationalRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  motivationalText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
}));
