import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

export function IslamHijriCalendarCard() {
  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.iconBadge}>
          <Ionicons name="moon-outline" size={18} color={mobileTheme.colors.primary} />
        </View>
        <View>
          <Text style={styles.cardTitle}>Hicri Takvim & Mübarek Günler</Text>
          <Text style={styles.cardSubtitle}>Hicri tarih ve yaklaşan kandil/dönemler</Text>
        </View>
      </View>

      <View style={styles.warningBox}>
        <Ionicons name="warning-outline" size={24} color={mobileTheme.colors.warning} />
        <Text style={styles.warningText}>
          Hicri takvim ve yaklaşan mübarek günler henüz sunucu (API) verisiyle beslenmiyor.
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
    width: 36,
    height: 36,
    borderRadius: 10,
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
