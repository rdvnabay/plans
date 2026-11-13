import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { useBudgetEntries } from "@/features/budget";
import { useDashboardSummary } from "@/features/dashboard/useDashboardSummary";
import { useQuickAdd } from "@/features/quick-add";
import { mobileTheme, themedStyles } from "@/theme";
import { buildVitalityItems } from "./vitalityItems";

/** Bütçe kapsamı: 1 kişisel. */
const PERSONAL_SCOPE = 1;

/** Pano: spor, sınav ve bütçe özetleri; değerler gerçek kayıtlardan gelir. */
export function DashboardVitalityCard() {
  const { openQuickAdd } = useQuickAdd();
  const summary = useDashboardSummary();
  const budget = useBudgetEntries(PERSONAL_SCOPE, new Date());
  const items = buildVitalityItems(summary.data, budget.data, {
    summary: summary.isPending,
    budget: budget.isPending,
  });

  const failed = summary.isError || budget.isError;
  const offline = summary.fetchStatus === "paused" || budget.fetchStatus === "paused";

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>BEDEN, ZİHİN & BEREKET</Text>
        {failed ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Özeti yeniden yükle"
            onPress={() => {
              void summary.refetch();
              void budget.refetch();
            }}
            style={({ pressed }) => [styles.status, pressed && styles.pressed]}
          >
            <Text style={styles.statusText}>Özet yüklenemedi · Yeniden dene</Text>
          </Pressable>
        ) : offline ? (
          <Text style={styles.statusText}>Çevrimdışısın; bağlantı gelince güncellenir</Text>
        ) : null}
      </View>

      <View style={styles.cardsRow}>
        {items.map(item => (
          <Card key={item.key} style={styles.card}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${item.title}: ${item.value}, ${item.sub}. Detayına git`}
              onPress={() => router.push(item.route)}
              style={({ pressed }) => [styles.cardPressable, pressed && styles.pressed]}
            >
              <View style={styles.cardTop}>
                <View style={styles.iconCircle}>
                  <Ionicons name={item.icon} size={15} color={mobileTheme.colors.primary} />
                </View>
                <Text style={styles.valueText} numberOfLines={1}>
                  {item.value}
                </Text>
              </View>

              <View style={styles.cardInfo}>
                <Text style={styles.titleText}>{item.title}</Text>
                <Text style={[styles.subText, item.value !== "—" && styles.numeric]} numberOfLines={1}>
                  {item.sub}
                </Text>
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
    gap: 2,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    ...mobileTheme.type.caption,
    fontWeight: "800",
    letterSpacing: 0.8,
    color: mobileTheme.colors.textMuted,
  },
  status: {
    minHeight: 48,
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  statusText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  cardsRow: {
    flexDirection: "row",
    gap: 8,
  },
  card: {
    flex: 1,
    padding: 10,
    justifyContent: "space-between",
    minHeight: 148,
  },
  cardPressable: {
    gap: 8,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 4,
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
    flexShrink: 1,
    textAlign: "right",
    ...mobileTheme.type.caption,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  cardInfo: {
    gap: 1,
  },
  titleText: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  subText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  numeric: {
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
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  pressed: {
    opacity: 0.75,
  },
}));
