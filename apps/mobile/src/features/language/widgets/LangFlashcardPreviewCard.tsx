import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type FlashcardProps = {
  word?: string;
  phonetic?: string;
  partOfSpeech?: string;
  cefrLevel?: string;
  meaning?: string;
  example?: string;
  exampleTranslation?: string;
};

/**
 * İnteraktif kelime kartı (flashcard) ve SRS hatırlama kalitesi değerlendirme kartı.
 */
export function LangFlashcardPreviewCard({
  word = "Resilience",
  phonetic = "/rɪˈzɪl.jəns/",
  partOfSpeech = "isim",
  cefrLevel = "B2",
  meaning = "Zorluklar karşısında toparlanma gücü, dayanıklılık, esneklik.",
  example = "She showed immense resilience during difficult economic conditions.",
  exampleTranslation = "Zorlu ekonomik şartlarda muazzam bir toparlanma gücü sergiledi.",
}: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [rated, setRated] = useState<string | null>(null);

  const handleRate = (level: string) => {
    setRated(level);
    setTimeout(() => {
      setIsFlipped(false);
      setRated(null);
    }, 1500);
  };

  return (
    <Card style={styles.card}>
      {/* Üst Kategori & Seviye */}
      <View style={styles.headerRow}>
        <View style={styles.badgeRow}>
          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>{cefrLevel}</Text>
          </View>
          <Text style={styles.cardTag}>GÜNÜN KELİME KARTI</Text>
        </View>

        <Pressable
          accessibilityLabel="Kartı çevir"
          accessibilityRole="button"
          style={({ pressed }) => [styles.flipToggleBtn, pressed && styles.btnPressed]}
          onPress={() => setIsFlipped(!isFlipped)}
        >
          <Ionicons name="sync-outline" size={14} color={mobileTheme.colors.primary} />
          <Text style={styles.flipToggleText}>{isFlipped ? "Kelime" : "Anlamı Gör"}</Text>
        </Pressable>
      </View>

      {/* Kart Gövdesi (Tıklanabilir) */}
      <Pressable
        accessibilityLabel="Kartı çevirmek için dokunun"
        accessibilityRole="button"
        style={styles.cardBody}
        onPress={() => setIsFlipped(!isFlipped)}
      >
        {!isFlipped ? (
          <View style={styles.frontContent}>
            <Text style={styles.wordTitle}>{word}</Text>
            <View style={styles.phoneticRow}>
              <Text style={styles.phoneticText}>{phonetic}</Text>
              <View style={styles.posBadge}>
                <Text style={styles.posText}>{partOfSpeech}</Text>
              </View>
            </View>
            <Text style={styles.hintText}>Çevirmek ve örnek cümleyi görmek için dokunun</Text>
          </View>
        ) : (
          <View style={styles.backContent}>
            <Text style={styles.meaningText}>{meaning}</Text>
            <View style={styles.exampleBox}>
              <Text style={styles.exampleText}>&ldquo;{example}&rdquo;</Text>
              <Text style={styles.exampleTransText}>{exampleTranslation}</Text>
            </View>
          </View>
        )}
      </Pressable>

      {/* Değerlendirme Butonları (Arka Yüzdeyken Aktif) */}
      {isFlipped && (
        <View style={styles.srsRatingSection}>
          <Text style={styles.ratingTitle}>Hatırlama zorluğunu seç:</Text>
          <View style={styles.ratingRow}>
            <Pressable
              accessibilityLabel="Zor (1 gün sonra tekrar)"
              accessibilityRole="button"
              style={[styles.rateBtn, rated === "hard" && styles.rateBtnActive]}
              onPress={() => handleRate("hard")}
            >
              <Text style={styles.rateBtnLabel}>Zor</Text>
              <Text style={styles.rateBtnSub}>1 gün</Text>
            </Pressable>

            <Pressable
              accessibilityLabel="Orta (3 gün sonra tekrar)"
              accessibilityRole="button"
              style={[styles.rateBtn, rated === "medium" && styles.rateBtnActive]}
              onPress={() => handleRate("medium")}
            >
              <Text style={styles.rateBtnLabel}>İyi</Text>
              <Text style={styles.rateBtnSub}>3 gün</Text>
            </Pressable>

            <Pressable
              accessibilityLabel="Kolay (7 gün sonra tekrar)"
              accessibilityRole="button"
              style={[styles.rateBtnPrimary, rated === "easy" && styles.rateBtnActive]}
              onPress={() => handleRate("easy")}
            >
              <Text style={styles.rateBtnPrimaryLabel}>Kolay</Text>
              <Text style={styles.rateBtnPrimarySub}>7 gün</Text>
            </Pressable>
          </View>
        </View>
      )}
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
    gap: 8,
  },
  levelBadge: {
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  levelText: {
    ...mobileTheme.type.label,
    fontSize: 10,
    color: mobileTheme.colors.primary,
  },
  cardTag: {
    ...mobileTheme.type.label,
    fontSize: 10,
    letterSpacing: 0.8,
    color: mobileTheme.colors.textMuted,
  },
  flipToggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  flipToggleText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.primary,
    fontWeight: "600",
  },
  btnPressed: {
    opacity: 0.7,
  },
  cardBody: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 16,
    minHeight: 120,
    justifyContent: "center",
    alignItems: "center",
  },
  frontContent: {
    alignItems: "center",
    gap: 8,
  },
  wordTitle: {
    ...mobileTheme.type.heading,
    fontSize: 24,
    lineHeight: 28,
    color: mobileTheme.colors.text,
    letterSpacing: 0.3,
  },
  phoneticRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  phoneticText: {
    ...mobileTheme.type.body,
    fontSize: 13,
    color: mobileTheme.colors.textSecondary,
    fontStyle: "italic",
  },
  posBadge: {
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  posText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  hintText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
    marginTop: 6,
  },
  backContent: {
    width: "100%",
    gap: 10,
  },
  meaningText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
    color: mobileTheme.colors.text,
    textAlign: "center",
  },
  exampleBox: {
    backgroundColor: mobileTheme.colors.surface,
    padding: 10,
    borderRadius: mobileTheme.radius.sm,
    gap: 4,
  },
  exampleText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    lineHeight: 18,
    color: mobileTheme.colors.text,
    fontStyle: "italic",
  },
  exampleTransText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  srsRatingSection: {
    gap: 8,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  ratingTitle: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  ratingRow: {
    flexDirection: "row",
    gap: 8,
  },
  rateBtn: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    paddingVertical: 8,
    alignItems: "center",
    gap: 2,
  },
  rateBtnPrimary: {
    flex: 1,
    backgroundColor: mobileTheme.colors.primary,
    borderRadius: mobileTheme.radius.md,
    paddingVertical: 8,
    alignItems: "center",
    gap: 2,
  },
  rateBtnActive: {
    opacity: 0.6,
  },
  rateBtnLabel: {
    ...mobileTheme.type.label,
    fontSize: 11,
    color: mobileTheme.colors.text,
  },
  rateBtnSub: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    color: mobileTheme.colors.textMuted,
  },
  rateBtnPrimaryLabel: {
    ...mobileTheme.type.label,
    fontSize: 11,
    color: mobileTheme.colors.surface,
  },
  rateBtnPrimarySub: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    color: mobileTheme.colors.surface,
    opacity: 0.8,
  },
}));
