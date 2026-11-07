import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

const DAYS = ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"];

type DomainActivity = {
  id: string;
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  days: boolean[]; // 7 gün
};

const DOMAIN_HEATMAP: DomainActivity[] = [
  { id: "islam", name: "İslami", icon: "moon-outline", days: [true, true, true, true, true, true, true] },
  { id: "exam", name: "Sınav", icon: "school-outline", days: [true, true, true, true, true, false, false] },
  { id: "lang", name: "Dil", icon: "chatbubble-ellipses-outline", days: [true, true, false, true, true, true, false] },
  { id: "sports", name: "Spor", icon: "fitness-outline", days: [false, true, false, true, false, true, false] },
  { id: "library", name: "Kitap", icon: "book-outline", days: [true, false, true, false, true, true, true] },
  { id: "budget", name: "Bütçe", icon: "wallet-outline", days: [true, false, false, true, false, false, false] },
];

/**
 * 7 Günlük Çoklu Alan Aktivite Matrisi:
 * Haftalık tüm gelişim alanlarının gün bazlı aktivite haritası.
 */
export function PanoWeeklyActivityHeatmapCard() {
  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Aktif Gün */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="grid-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Haftalık Aktivite Matrisi</Text>
            <Text style={styles.cardSubtitle}>Alan bazında günlük süreklilik</Text>
          </View>
        </View>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>6/7 Gün Dolu</Text>
        </View>
      </View>

      {/* Matris Izgarası */}
      <View style={styles.matrixWrapper}>
        {/* Gün Başlıkları */}
        <View style={styles.daysHeader}>
          <View style={styles.domainSpacer} />
          {DAYS.map((day, i) => (
            <Text key={day} style={[styles.dayHeaderCell, i === 4 && styles.todayHeaderCell]}>
              {day}
            </Text>
          ))}
        </View>

        {/* Alan Satırları */}
        {DOMAIN_HEATMAP.map(domain => (
          <View key={domain.id} style={styles.matrixRow}>
            <View style={styles.domainInfo}>
              <Ionicons name={domain.icon} size={14} color={mobileTheme.colors.primary} />
              <Text style={styles.domainText} numberOfLines={1}>
                {domain.name}
              </Text>
            </View>

            {domain.days.map((isActive, dIdx) => (
              <View key={dIdx} style={styles.cellWrap}>
                <View style={[styles.cell, isActive ? styles.cellActive : styles.cellInactive]} />
              </View>
            ))}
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
  badge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  badgeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  matrixWrapper: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  daysHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  domainSpacer: {
    width: 80,
  },
  dayHeaderCell: {
    flex: 1,
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
  todayHeaderCell: {
    color: mobileTheme.colors.primary,
    fontWeight: "700",
  },
  matrixRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  domainInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    width: 80,
  },
  domainText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.text,
  },
  cellWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 2,
  },
  cell: {
    width: 18,
    height: 18,
    borderRadius: 4,
  },
  cellActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  cellInactive: {
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
}));
