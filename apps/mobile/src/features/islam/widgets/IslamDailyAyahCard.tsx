import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

export function IslamDailyAyahCard() {
  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.badgeRow}>
          <View style={styles.iconBadge}>
            <Ionicons name="book-outline" size={16} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTag}>GÜNÜN ÂYETİ</Text>
            <Text style={styles.surahInfo}>Günlük meal ve tefekkür</Text>
          </View>
        </View>
      </View>

      <View style={styles.warningBox}>
        <Ionicons name="warning-outline" size={24} color={mobileTheme.colors.warning} />
        <Text style={styles.warningText}>
          Günün âyeti ve tefekkür notları henüz sunucu (API) verisiyle beslenmiyor.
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
    justifyContent: "space-between",
  },
  badgeRow: {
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
  cardTag: {
    ...mobileTheme.type.label,
    fontSize: 12,
    letterSpacing: 0.8,
    color: mobileTheme.colors.primary,
  },
  surahInfo: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontSize: 12,
    fontWeight: "500",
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
