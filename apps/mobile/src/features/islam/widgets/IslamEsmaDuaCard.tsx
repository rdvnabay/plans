import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

export function IslamEsmaDuaCard() {
  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.iconBadge}>
          <Ionicons name="sparkles-outline" size={16} color={mobileTheme.colors.primary} />
        </View>
        <View>
          <Text style={styles.cardTitle}>Esmaü&apos;l Hüsna & Günün Duası</Text>
          <Text style={styles.cardSubtitle}>Günlük isim ve dua içerikleri</Text>
        </View>
      </View>

      <View style={styles.warningBox}>
        <Ionicons name="warning-outline" size={24} color={mobileTheme.colors.warning} />
        <Text style={styles.warningText}>
          Esmaü&apos;l Hüsna ve günün duası henüz sunucu (API) verisiyle beslenmiyor.
        </Text>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 8,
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
    color: mobileTheme.colors.textMuted,
  },
  warningBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 10,
    gap: 6,
  },
  warningText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
    lineHeight: 18,
  },
}));
