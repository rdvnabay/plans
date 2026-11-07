import { Ionicons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import type { PersonalRecordDto } from "@personalhub/api-client";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type RecordItem = {
  id: string;
  title: string;
  value: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
};

type SportsPersonalRecordsCardProps = {
  records?: PersonalRecordDto[];
};

export function SportsPersonalRecordsCard({ records }: SportsPersonalRecordsCardProps) {
  const defaultRecords: RecordItem[] = [
    {
      id: "1",
      title: "En Uzun Koşu",
      value: "12.4 km",
      subtitle: "14 Eki • 5'20\" tempo",
      icon: "trophy",
      color: mobileTheme.colors.accent,
    },
    {
      id: "2",
      title: "Haftalık Zirve",
      value: "380 dk",
      subtitle: "Eylül 2. Hafta",
      icon: "flame",
      color: mobileTheme.colors.primary,
    },
    {
      id: "3",
      title: "Toplam Hacim",
      value: "14.2 ton",
      subtitle: "Bacak Günü rekoru",
      icon: "barbell",
      color: mobileTheme.colors.success,
    },
    {
      id: "4",
      title: "Devamlılık Rozeti",
      value: "21 Gün Seri",
      subtitle: "Ağustos 2026",
      icon: "ribbon",
      color: mobileTheme.colors.textSecondary,
    },
  ];

  const items: RecordItem[] =
    records && records.length > 0
      ? records.map((r, idx) => ({
          id: r.id,
          title: r.title,
          value: `${r.value.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} ${r.unit}`,
          subtitle: `${r.branch} · ${r.achievedAt.slice(0, 10)}`,
          icon: (idx % 2 === 0 ? "trophy" : "flame") as keyof typeof Ionicons.glyphMap,
          color: idx % 2 === 0 ? mobileTheme.colors.accent : mobileTheme.colors.primary,
        }))
      : defaultRecords;

  return (
    <Card style={styles.card}>
      {/* Başlık */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="trophy-outline" size={18} color={mobileTheme.colors.accent} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Kişisel Rekorlar & Başarılar</Text>
            <Text style={styles.cardSubtitle}>En yüksek performans kayıtların</Text>
          </View>
        </View>

        <Text style={styles.scrollHint}>Kaydır →</Text>
      </View>

      {/* Yatay Kaydırılabilir Mini Kartlar */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollList}>
        {items.map(item => (
          <View key={item.id} style={styles.recordCard}>
            <View style={[styles.cardIconWrap, { backgroundColor: `${item.color}18` }]}>
              <Ionicons name={item.icon} size={16} color={item.color} />
            </View>
            <Text style={styles.itemTitle}>{item.title}</Text>
            <Text style={styles.itemValue}>{item.value}</Text>
            <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
          </View>
        ))}
      </ScrollView>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 14,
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
    backgroundColor: `${mobileTheme.colors.accent}18`,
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
  scrollHint: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    fontWeight: "600",
  },
  scrollList: {
    gap: 12,
    paddingRight: 8,
  },
  recordCard: {
    width: 140,
    padding: 14,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: mobileTheme.colors.border,
    gap: 6,
  },
  cardIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  itemTitle: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
    fontWeight: "600",
  },
  itemValue: {
    ...mobileTheme.type.body,
    fontSize: 18,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    letterSpacing: -0.3,
  },
  itemSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
}));
