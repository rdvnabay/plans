import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { useQuickAdd } from "@/features/quick-add";
import { mobileTheme, themedStyles } from "@/theme";

const VITALITY_ITEMS = [
  {
    key: "sports",
    title: "Spor",
    value: "45 dk",
    sub: "2 seans",
    icon: "fitness-outline" as const,
    route: "/sports" as const,
    actionLabel: "Kaydet",
  },
  {
    key: "exams",
    title: "Sınav",
    value: "85 s.",
    sub: "Net: 64.5",
    icon: "school-outline" as const,
    route: "/exams" as const,
    actionLabel: "Kaydet",
  },
  {
    key: "budget",
    title: "Bütçe",
    value: "₺1.450",
    sub: "Kalan limit",
    icon: "wallet-outline" as const,
    route: "/budget" as const,
    actionLabel: "Ekle",
  },
];

export function DashboardVitalityCard() {
  const { openQuickAdd } = useQuickAdd();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>BEDEN, ZİHİN & BEREKET</Text>
      </View>

      <View style={styles.cardsRow}>
        {VITALITY_ITEMS.map(item => (
          <Card key={item.key} style={styles.card}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${item.title} detayına git`}
              onPress={() => router.push(item.route)}
              style={({ pressed }) => [styles.cardPressable, pressed && styles.pressed]}
            >
              <View style={styles.cardTop}>
                <View style={styles.iconCircle}>
                  <Ionicons name={item.icon} size={15} color={mobileTheme.colors.primary} />
                </View>
                <Text style={styles.valueText}>{item.value}</Text>
              </View>

              <View style={styles.cardInfo}>
                <Text style={styles.titleText}>{item.title}</Text>
                <Text style={styles.subText}>{item.sub}</Text>
              </View>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${item.title} için hızlı kayıt ekle`}
              onPress={() => openQuickAdd("log")}
              style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
            >
              <Ionicons name="add" size={13} color={mobileTheme.colors.primary} />
              <Text style={styles.actionButtonText}>{item.actionLabel}</Text>
            </Pressable>
          </Card>
        ))}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 8,
  },
  header: {
    paddingHorizontal: 2,
  },
  sectionTitle: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
    color: mobileTheme.colors.textMuted,
  },
  cardsRow: {
    flexDirection: "row",
    gap: 8,
  },
  card: {
    flex: 1,
    padding: 10,
    justifyContent: "space-between",
    minHeight: 140,
  },
  cardPressable: {
    gap: 8,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  valueText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  cardInfo: {
    gap: 1,
  },
  titleText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 12,
    color: mobileTheme.colors.text,
  },
  subText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  actionButton: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    marginTop: 6,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  actionButtonText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  pressed: {
    opacity: 0.75,
  },
}));
