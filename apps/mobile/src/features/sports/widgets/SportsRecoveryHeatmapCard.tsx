import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

export function SportsRecoveryHeatmapCard() {
  return (
    <Card style={styles.card}>
      {/* Başlık */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="body-outline" size={18} color={mobileTheme.colors.warning} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Kas Grubu Toparlanması</Text>
            <Text style={styles.cardSubtitle}>Hazırlık & yorgunluk analizi</Text>
          </View>
        </View>

        <View style={styles.warningBadge}>
          <Text style={styles.warningBadgeText}>API Desteği Yok</Text>
        </View>
      </View>

      <View style={styles.noticeBox}>
        <Ionicons name="information-circle-outline" size={20} color={mobileTheme.colors.warning} />
        <Text style={styles.noticeText}>
          Kas gruplarının toparlanma süresi, yorgunluk düzeyi ve kas odak önerileri için sunucu (API) tarafında henüz
          bir uç nokta bulunmamaktadır.
        </Text>
      </View>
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
    backgroundColor: `${mobileTheme.colors.warning}15`,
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
  warningBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: `${mobileTheme.colors.warning}15`,
    borderWidth: 1,
    borderColor: `${mobileTheme.colors.warning}30`,
  },
  warningBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.warning,
  },
  noticeBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  noticeText: {
    flex: 1,
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
    lineHeight: 18,
  },
}));
