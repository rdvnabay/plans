import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Text, View } from "react-native";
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
  const items: RecordItem[] = (records ?? []).map((r, idx) => ({
    id: r.id,
    title: r.title,
    value: `${r.value.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} ${r.unit}`,
    subtitle: `${r.branch} · ${r.achievedAt.slice(0, 10)}`,
    icon: (idx % 2 === 0 ? "trophy" : "flame") as keyof typeof Ionicons.glyphMap,
    color: idx % 2 === 0 ? mobileTheme.colors.accent : mobileTheme.colors.primary,
  }));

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

        {items.length > 0 ? <Text style={styles.scrollHint}>Kaydır →</Text> : null}
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="trophy-outline" size={24} color={mobileTheme.colors.textMuted} />
          <Text style={styles.emptyTitle}>Henüz kişisel rekor bulunmuyor</Text>
          <Text style={styles.emptyText}>
            Yeni antrenmanlar tamamladıkça elde ettiğin rekorlar API üzerinden otomatik burada listelenecektir.
          </Text>
        </View>
      ) : (
        /* Yatay Kaydırılabilir Mini Kartlar */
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
      )}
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
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  scrollHint: {
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
  },
  emptyContainer: {
    paddingVertical: 16,
    alignItems: "center",
    gap: 6,
  },
  emptyTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  emptyText: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
    lineHeight: 18,
    paddingHorizontal: 16,
  },
  scrollList: {
    gap: 12,
    paddingRight: 4,
  },
  recordCard: {
    width: 130,
    padding: 12,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 6,
  },
  cardIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  itemTitle: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
  },
  itemValue: {
    ...mobileTheme.type.body,
    fontSize: 15,
    fontWeight: "800",
    color: mobileTheme.colors.text,
  },
  itemSubtitle: {
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
}));
