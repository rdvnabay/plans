import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type DailyPhraseProps = {
  idiom?: string;
  literalMeaning?: string;
  actualMeaning?: string;
  exampleSentence?: string;
  exampleTranslation?: string;
};

/**
 * Günün deyimi / kalıp ifadesi, kökeni ve kullanım örneği kartı.
 */
export function LangDailyPhraseCard({
  idiom = "Bite the bullet",
  literalMeaning = "Harfi harfine: Kurşunu ısırmak",
  actualMeaning = "Kaçınılmaz ve zorlu bir durumu cesaretle göğüslemek, acı reçeteyi kabullenmek.",
  exampleSentence = "I finally decided to bite the bullet and start studying for the IELTS exam.",
  exampleTranslation = "Sonunda kaçınılmazı göğüsleyip IELTS sınavına çalışmaya başlamaya karar verdim.",
}: DailyPhraseProps) {
  const [isSaved, setIsSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Aksiyonlar */}
      <View style={styles.headerRow}>
        <View style={styles.badgeRow}>
          <View style={styles.iconBadge}>
            <Ionicons name="sparkles-outline" size={16} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTag}>GÜNÜN DEYİMİ</Text>
            <Text style={styles.literalText}>{literalMeaning}</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityLabel="Deyimi kaydet"
            accessibilityRole="button"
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
            accessibilityLabel="Deyimi kopyala"
            accessibilityRole="button"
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

      {/* Deyim Başlığı */}
      <View style={styles.idiomContainer}>
        <Text style={styles.idiomText}>&ldquo;{idiom}&rdquo;</Text>
        <Text style={styles.actualMeaningText}>{actualMeaning}</Text>
      </View>

      {/* Örnek Cümle Kutusu */}
      <View style={styles.exampleBox}>
        <Text style={styles.exampleSentence}>{exampleSentence}</Text>
        <Text style={styles.exampleTranslation}>{exampleTranslation}</Text>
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
    fontSize: 10,
    letterSpacing: 0.8,
    color: mobileTheme.colors.primary,
  },
  literalText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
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
  idiomContainer: {
    gap: 4,
  },
  idiomText: {
    ...mobileTheme.type.heading,
    fontSize: 20,
    lineHeight: 26,
    color: mobileTheme.colors.text,
  },
  actualMeaningText: {
    ...mobileTheme.type.body,
    fontSize: 13,
    lineHeight: 20,
    color: mobileTheme.colors.textSecondary,
  },
  exampleBox: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    gap: 4,
    borderLeftWidth: 3,
    borderLeftColor: mobileTheme.colors.accent,
  },
  exampleSentence: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    lineHeight: 18,
    color: mobileTheme.colors.text,
    fontStyle: "italic",
  },
  exampleTranslation: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
}));
