import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

export function IslamTasbihCounterCard() {
  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="finger-print-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Dijital Tesbih & Zikir</Text>
            <Text style={styles.cardSubtitle}>Namaz tesbihatı ve zikirler</Text>
          </View>
        </View>
      </View>

      <View style={styles.warningBox}>
        <Ionicons name="warning-outline" size={28} color={mobileTheme.colors.warning} />
        <Text style={styles.warningTitle}>Bu Alan Henüz API&apos;den Beslenmiyor</Text>
        <Text style={styles.warningText}>
          Dijital tesbih ve zikir kayıtları için sunucu (API) uç noktası henüz aktif değil.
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
    backgroundColor: mobileTheme.colors.surfaceSoft,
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
  warningBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
    paddingHorizontal: 14,
    gap: 6,
  },
  warningTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    textAlign: "center",
  },
  warningText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
    lineHeight: 18,
  },
}));
