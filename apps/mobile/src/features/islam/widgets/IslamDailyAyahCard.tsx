import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type IslamDailyAyahCardProps = {
  arabicText?: string;
  translation?: string;
  surahInfo?: string;
  reflection?: string;
};

/**
 * Günün Ayet-i Kerîmesi meali, Arapça metni ve günlük tefekkür notu kartı.
 */
export function IslamDailyAyahCard({
  arabicText = "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا • إِنَّ مَعَ الْعُسْرِ يُسْرًا",
  translation = "Elbette her zorlukla beraber bir kolaylık vardır. Gerçekten güçlükle beraber bir kolaylık daha vardır.",
  surahInfo = "İnşirâh Sûresi, 5-6. Âyet",
  reflection = "Hayatın inişli çıkışlı yollarında karşılaştığın sıkıntılar kalıcı değildir. Sabırla niyetine sarıldığında ferahlık kapıları ardına kadar aralanır.",
}: IslamDailyAyahCardProps) {
  const [isSaved, setIsSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Eylemler */}
      <View style={styles.headerRow}>
        <View style={styles.badgeRow}>
          <View style={styles.iconBadge}>
            <Ionicons name="book-outline" size={16} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTag}>GÜNÜN ÂYETİ</Text>
            <Text style={styles.surahInfo}>{surahInfo}</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Âyeti favorilere ekle"
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={({ pressed }) => [styles.actionBtn, pressed && styles.btnPressed]}
            onPress={() => setIsSaved(!isSaved)}
          >
            <Ionicons
              name={isSaved ? "bookmark" : "bookmark-outline"}
              size={18}
              color={isSaved ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
            />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Âyeti kopyala"
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={({ pressed }) => [styles.actionBtn, pressed && styles.btnPressed]}
            onPress={handleCopy}
          >
            <Ionicons
              name={copied ? "checkmark-circle" : "copy-outline"}
              size={18}
              color={copied ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
            />
          </Pressable>
        </View>
      </View>

      {/* Arapça Metin */}
      <View style={styles.arabicContainer}>
        <Text style={styles.arabicText}>{arabicText}</Text>
      </View>

      {/* Meal Metni */}
      <View style={styles.translationContainer}>
        <Text style={styles.translationText}>&ldquo;{translation}&rdquo;</Text>
      </View>

      {/* Kısa Tefekkür Notu */}
      <View style={styles.reflectionBox}>
        <Ionicons name="bulb-outline" size={15} color={mobileTheme.colors.accent} style={styles.reflectionIcon} />
        <View style={styles.reflectionContent}>
          <Text style={styles.reflectionTitle}>Günün Tefekkürü</Text>
          <Text style={styles.reflectionText}>{reflection}</Text>
        </View>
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
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  btnPressed: {
    opacity: 0.7,
  },
  arabicContainer: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    alignItems: "center",
  },
  arabicText: {
    fontSize: 20,
    lineHeight: 34,
    textAlign: "center",
    color: mobileTheme.colors.text,
    fontWeight: "600",
  },
  translationContainer: {
    paddingHorizontal: 4,
  },
  translationText: {
    ...mobileTheme.type.body,
    fontSize: 14,
    lineHeight: 22,
    color: mobileTheme.colors.text,
    fontStyle: "italic",
  },
  reflectionBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderLeftWidth: 3,
    borderLeftColor: mobileTheme.colors.accent,
  },
  reflectionIcon: {
    marginTop: 2,
  },
  reflectionContent: {
    flex: 1,
    gap: 2,
  },
  reflectionTitle: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.accent,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  reflectionText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    lineHeight: 18,
    color: mobileTheme.colors.textMuted,
  },
}));
