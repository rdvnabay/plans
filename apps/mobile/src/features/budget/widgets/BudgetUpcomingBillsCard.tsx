import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type BillItem = {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  daysLeft: number;
  icon: keyof typeof Ionicons.glyphMap;
};

const INITIAL_BILLS: BillItem[] = [
  { id: "rent", name: "Ev Kirası", amount: 14000, dueDate: "10 Kasım", daysLeft: 3, icon: "home-outline" },
  { id: "net", name: "TurkNet Fiber", amount: 380, dueDate: "13 Kasım", daysLeft: 6, icon: "wifi-outline" },
  { id: "nflx", name: "Netflix Premium", amount: 229, dueDate: "14 Kasım", daysLeft: 7, icon: "tv-outline" },
  { id: "spot", name: "Spotify Aile", amount: 59, dueDate: "16 Kasım", daysLeft: 9, icon: "musical-notes-outline" },
];

/**
 * Yaklaşan sabit faturalar, abonelikler ve takvim hatırlatıcı kartı.
 */
export function BudgetUpcomingBillsCard() {
  const [paidIds, setPaidIds] = useState<Record<string, boolean>>({});

  const togglePaid = (id: string) => {
    setPaidIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const pendingBills = INITIAL_BILLS.filter(b => !paidIds[b.id]);
  const totalUpcoming = pendingBills.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Toplam Yaklaşan */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="calendar-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Yaklaşan Faturalar</Text>
            <Text style={styles.cardSubtitle}>Sabit giderler & abonelikler</Text>
          </View>
        </View>

        <View style={styles.totalBadge}>
          <Text style={styles.totalAmount}>{totalUpcoming.toLocaleString("tr-TR")} ₺</Text>
          <Text style={styles.totalSub}>{pendingBills.length} ödeme</Text>
        </View>
      </View>

      {/* Fatura Listesi */}
      <View style={styles.list}>
        {INITIAL_BILLS.map(bill => {
          const isPaid = !!paidIds[bill.id];
          return (
            <View key={bill.id} style={[styles.billRow, isPaid && styles.billRowPaid]}>
              <View style={styles.billLeft}>
                <View style={[styles.billIcon, isPaid && styles.billIconPaid]}>
                  <Ionicons
                    name={bill.icon}
                    size={16}
                    color={isPaid ? mobileTheme.colors.textMuted : mobileTheme.colors.primary}
                  />
                </View>
                <View style={styles.billDetails}>
                  <Text style={[styles.billName, isPaid && styles.textStrikethrough]}>{bill.name}</Text>
                  <Text style={styles.billDate}>
                    {bill.dueDate} • {isPaid ? "Ödendi" : `${bill.daysLeft} gün kaldı`}
                  </Text>
                </View>
              </View>

              <View style={styles.billRight}>
                <Text style={[styles.billAmount, isPaid && styles.textMuted]}>
                  {bill.amount.toLocaleString("tr-TR")} ₺
                </Text>
                <Pressable
                  accessibilityLabel={`${bill.name} faturasını ödendi olarak işaretle`}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.checkBtn,
                    isPaid && styles.checkBtnActive,
                    pressed && styles.btnPressed,
                  ]}
                  onPress={() => togglePaid(bill.id)}
                >
                  <Ionicons
                    name={isPaid ? "checkmark" : "ellipse-outline"}
                    size={14}
                    color={isPaid ? mobileTheme.colors.surface : mobileTheme.colors.textMuted}
                  />
                </Pressable>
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
    backgroundColor: mobileTheme.colors.primarySoft,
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
  totalBadge: {
    alignItems: "flex-end",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  totalAmount: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  totalSub: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    color: mobileTheme.colors.textMuted,
  },
  list: {
    gap: 8,
  },
  billRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    padding: 10,
    borderRadius: mobileTheme.radius.md,
  },
  billRowPaid: {
    opacity: 0.6,
  },
  billLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  billIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  billIconPaid: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  billDetails: {
    gap: 2,
  },
  billName: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.text,
    fontWeight: "600",
  },
  billDate: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  billRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  billAmount: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  checkBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  checkBtnActive: {
    backgroundColor: mobileTheme.colors.success,
    borderColor: mobileTheme.colors.success,
  },
  btnPressed: {
    opacity: 0.7,
  },
  textStrikethrough: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  textMuted: {
    color: mobileTheme.colors.textMuted,
  },
}));
