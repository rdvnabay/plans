import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type DomainKpi = {
  id: string;
  name: string;
  route: string;
  value: string;
  sub: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const KPI_TILES: DomainKpi[] = [
  { id: "islam", name: "İslami", route: "/islam", value: "5 Vakit", sub: "Bugün tam", icon: "moon-outline" },
  { id: "exam", name: "Sınav", route: "/exams", value: "88.5 Net", sub: "Son deneme", icon: "school-outline" },
  { id: "library", name: "Kitap", route: "/library", value: "42 Sayfa", sub: "Hedef 50", icon: "book-outline" },
  {
    id: "lang",
    name: "Dil",
    route: "/language",
    value: "24 Kelime",
    sub: "B2 Seviyesi",
    icon: "chatbubble-ellipses-outline",
  },
  { id: "sports", name: "Spor", route: "/sports", value: "7.200", sub: "Adım tamam", icon: "fitness-outline" },
  { id: "budget", name: "Bütçe", route: "/budget", value: "450 ₺", sub: "Günlük limit", icon: "wallet-outline" },
];

/**
 * 6 Alan Canlı Metrik Paneli (Multi-Domain KPI):
 * Tüm hayat alanlarının anlık glanceable değerleri ve doğrudan modüle geçiş.
 */
export function PanoMultiDomainKpiCard() {
  return (
    <Card style={styles.card}>
      {/* Üst Başlık */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="stats-chart-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Canlı Alan Metrikleri</Text>
            <Text style={styles.cardSubtitle}>Gelişim modüllerinin anlık durumu</Text>
          </View>
        </View>

        <Text style={styles.tagText}>6 Modül Aktif</Text>
      </View>

      {/* 2x3 Grid */}
      <View style={styles.grid}>
        {KPI_TILES.map(tile => (
          <Pressable
            key={tile.id}
            accessibilityRole="button"
            accessibilityLabel={`${tile.name}: ${tile.value}, ${tile.sub}. Detaya git`}
            onPress={() => router.push(tile.route as never)}
            style={styles.kpiTile}
          >
            <View style={styles.tileHeader}>
              <View style={styles.iconCircle}>
                <Ionicons name={tile.icon} size={15} color={mobileTheme.colors.primary} />
              </View>
              <Text style={styles.tileName}>{tile.name}</Text>
            </View>

            <Text style={styles.tileValue}>{tile.value}</Text>
            <Text style={styles.tileSub}>{tile.sub}</Text>
          </Pressable>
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
  tagText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  kpiTile: {
    flex: 1,
    minWidth: "30%",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 10,
    gap: 4,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    minHeight: 48,
  },
  tileHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  iconCircle: {
    width: 24,
    height: 24,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  tileName: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  tileValue: {
    ...mobileTheme.type.heading,
    fontSize: 15,
    color: mobileTheme.colors.text,
    marginTop: 2,
  },
  tileSub: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
}));
