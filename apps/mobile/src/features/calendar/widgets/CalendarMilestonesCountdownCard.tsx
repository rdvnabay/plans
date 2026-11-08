import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type MilestoneColor = "primary" | "success" | "accent";

type Milestone = {
  id: string;
  title: string;
  dateStr: string;
  daysRemaining: number;
  category: string;
  icon: keyof typeof Ionicons.glyphMap;
  colorType: MilestoneColor;
};

const UPCOMING_MILESTONES: Milestone[] = [
  {
    id: "m1",
    title: "TYT Türkiye Geneli Deneme Sınavı",
    dateStr: "15 Kasım 2026",
    daysRemaining: 7,
    category: "Sınav",
    icon: "school-outline",
    colorType: "primary",
  },
  {
    id: "m2",
    title: "10K Sonbahar Koşu Yarışı",
    dateStr: "22 Kasım 2026",
    daysRemaining: 14,
    category: "Spor",
    icon: "trophy-outline",
    colorType: "success",
  },
  {
    id: "m3",
    title: "Dune Kitap Kulübü Tartışması",
    dateStr: "28 Kasım 2026",
    daysRemaining: 20,
    category: "Kültür",
    icon: "book-outline",
    colorType: "accent",
  },
];

export function CalendarMilestonesCountdownCard() {
  return (
    <Card style={styles.card}>
      {/* Başlık */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="flag-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Önemli Tarihler & Kilometre Taşları</Text>
            <Text style={styles.cardSubtitle}>Yaklaşan sınavlar ve büyük hedefler</Text>
          </View>
        </View>
      </View>

      {/* Kilometre Taşları Listesi */}
      <View style={styles.milestonesList}>
        {UPCOMING_MILESTONES.map(item => {
          const color =
            item.colorType === "primary"
              ? mobileTheme.colors.primary
              : item.colorType === "success"
                ? mobileTheme.colors.success
                : mobileTheme.colors.accent;

          return (
            <View key={item.id} style={styles.milestoneRow}>
              <View style={styles.categoryIconBox}>
                <Ionicons name={item.icon} size={20} color={color} />
              </View>

              <View style={styles.infoCol}>
                <Text numberOfLines={1} style={styles.itemTitle}>
                  {item.title}
                </Text>
                <Text style={styles.itemDate}>{item.dateStr}</Text>
              </View>

              <View style={[styles.countdownBadge, { borderColor: color }]}>
                <Text style={[styles.countdownNumber, { color }]}>{item.daysRemaining}</Text>
                <Text style={styles.countdownLabel}>gün kaldı</Text>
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
  milestonesList: {
    gap: 10,
  },
  milestoneRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: 14,
    padding: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  categoryIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  infoCol: {
    flex: 1,
    gap: 2,
  },
  itemTitle: {
    ...mobileTheme.type.body,
    fontSize: 13,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  itemDate: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  countdownBadge: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    backgroundColor: mobileTheme.colors.surface,
  },
  countdownNumber: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    lineHeight: 18,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  countdownLabel: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    color: mobileTheme.colors.textMuted,
  },
}));
