import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type SubjectCounter = {
  id: string;
  name: string;
  count: number;
  icon: keyof typeof Ionicons.glyphMap;
};

const INITIAL_COUNTERS: SubjectCounter[] = [
  { id: "mat", name: "Matematik", count: 45, icon: "calculator-outline" },
  { id: "tur", name: "Türkçe", count: 40, icon: "book-outline" },
  { id: "fen", name: "Fen Bilimleri", count: 25, icon: "flask-outline" },
  { id: "sos", name: "Sosyal Bil.", count: 10, icon: "earth-outline" },
];

/**
 * Branş Bazında Hızlı Soru Kaydetme Sayaçları:
 * Tek dokunuşla +10 ve +25 soru ekleme ve canlı toplam takibi.
 */
export function ExamQuickQuestionLoggerCard() {
  const [counters, setCounters] = useState<SubjectCounter[]>(INITIAL_COUNTERS);

  const increment = (id: string, amount: number) => {
    setCounters(prev => prev.map(item => (item.id === id ? { ...item, count: item.count + amount } : item)));
  };

  const totalCount = counters.reduce((sum, item) => sum + item.count, 0);

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Toplam Çözülen */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="add-circle-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Hızlı Soru Girişi</Text>
            <Text style={styles.cardSubtitle}>Branş bazlı tek dokunuş kayıt</Text>
          </View>
        </View>

        <View style={styles.totalBadge}>
          <Text style={styles.totalLabel}>Bugün Toplam</Text>
          <Text style={styles.totalValue}>{totalCount} Soru</Text>
        </View>
      </View>

      {/* Branş Sayaç Listesi */}
      <View style={styles.countersGrid}>
        {counters.map(item => (
          <View key={item.id} style={styles.counterCard}>
            <View style={styles.counterHeader}>
              <Ionicons name={item.icon} size={16} color={mobileTheme.colors.primary} />
              <Text style={styles.counterName} numberOfLines={1}>
                {item.name}
              </Text>
            </View>

            <Text style={styles.counterValue}>
              {item.count} <Text style={styles.counterUnit}>soru</Text>
            </Text>

            {/* Hızlı Ekleme Butonları */}
            <View style={styles.buttonRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.name} branşına 10 soru ekle`}
                onPress={() => increment(item.id, 10)}
                style={styles.addBtn}
              >
                <Text style={styles.addBtnText}>+10</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.name} branşına 25 soru ekle`}
                onPress={() => increment(item.id, 25)}
                style={styles.addBtn}
              >
                <Text style={styles.addBtnText}>+25</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 14,
    padding: 16,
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
  totalBadge: {
    alignItems: "flex-end",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  totalLabel: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    color: mobileTheme.colors.textMuted,
  },
  totalValue: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
    color: mobileTheme.colors.primary,
  },
  countersGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  counterCard: {
    flex: 1,
    minWidth: "46%",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  counterHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  counterName: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.text,
    flex: 1,
  },
  counterValue: {
    ...mobileTheme.type.heading,
    fontSize: 20,
    color: mobileTheme.colors.text,
  },
  counterUnit: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 6,
  },
  addBtn: {
    flex: 1,
    minHeight: 48,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  addBtnText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
}));
