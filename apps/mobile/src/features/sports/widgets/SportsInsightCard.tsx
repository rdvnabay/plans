import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

export function SportsInsightCard() {
  return (
    <Card style={styles.card}>
      <View style={styles.contentRow}>
        <View style={styles.iconWrap}>
          <Ionicons name="bulb-outline" size={20} color={mobileTheme.colors.accent} />
        </View>

        <View style={styles.textContainer}>
          <View style={styles.tagRow}>
            <Text style={styles.badgeText}>GÜNÜN FİTNESS İPUCU</Text>
            <View style={styles.apiNoticeBadge}>
              <Text style={styles.apiNoticeText}>API desteği yok</Text>
            </View>
          </View>

          <Text style={styles.title}>Aktif Dinlenmenin Gücü</Text>
          <Text style={styles.body}>
            Yoğun bacak veya ağırlık çalışması sonrası tamamen hareketsiz kalmak yerine 15-20 dakikalık hafif yürüyüş ve
            bol su tüketmek, kas içi laktat temizliğini hızlandırır.
          </Text>
        </View>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderColor: mobileTheme.colors.border,
    borderWidth: 1,
    ...mobileTheme.shadow.card,
  },
  contentRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: `${mobileTheme.colors.accent}18`,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  textContainer: {
    flex: 1,
    gap: 4,
  },
  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  badgeText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "800",
    color: mobileTheme.colors.accent,
    letterSpacing: 0.5,
  },
  apiNoticeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: `${mobileTheme.colors.warning}15`,
    borderWidth: 1,
    borderColor: `${mobileTheme.colors.warning}30`,
  },
  apiNoticeText: {
    fontSize: 9,
    fontWeight: "700",
    color: mobileTheme.colors.warning,
  },
  title: {
    ...mobileTheme.type.body,
    fontSize: 14,
    fontWeight: "700",
    color: mobileTheme.colors.text,
    marginTop: 2,
  },
  body: {
    ...mobileTheme.type.body,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
    lineHeight: 18,
  },
}));
