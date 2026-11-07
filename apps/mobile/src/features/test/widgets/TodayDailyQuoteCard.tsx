import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type DailyQuoteProps = {
  quote?: string;
  author?: string;
  category?: string;
};

/**
 * Günün Sözü & Stoik İlham (Daily Quote):
 * Günlük farkındalık, zihinsel disiplin ve motivasyon kartı.
 */
export function TodayDailyQuoteCard({
  quote = "Yapmakta ısrar ettiğimiz her şey kolaylaşır; işin doğası değiştiğinden değil, bizim yapma gücümüz arttığından.",
  author = "Ralph Waldo Emerson",
  category = "Disiplin & Momentum",
}: DailyQuoteProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const toggleLike = () => setIsLiked(prev => !prev);

  const handleCopy = () => {
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  return (
    <Card style={styles.card}>
      {/* Üst Kategori & İkon */}
      <View style={styles.headerRow}>
        <View style={styles.categoryBadge}>
          <Ionicons name="sparkles" size={12} color={mobileTheme.colors.primary} />
          <Text style={styles.categoryText}>{category}</Text>
        </View>

        <Text style={styles.dayTag}>Günün Sözü</Text>
      </View>

      {/* Alıntı Metni */}
      <View style={styles.quoteBody}>
        <Ionicons name="chatbubbles-outline" size={20} color={mobileTheme.colors.accent} style={styles.quoteIcon} />
        <Text style={styles.quoteText}>&ldquo;{quote}&rdquo;</Text>
        <Text style={styles.authorText}>— {author}</Text>
      </View>

      {/* Aksiyon Barı */}
      <View style={styles.actionRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isLiked ? "Beğeniyi kaldır" : "Sözü beğen"}
          onPress={toggleLike}
          style={[styles.btn, isLiked && styles.btnActive]}
        >
          <Ionicons
            name={isLiked ? "heart" : "heart-outline"}
            size={16}
            color={isLiked ? mobileTheme.colors.danger : mobileTheme.colors.textSecondary}
          />
          <Text style={[styles.btnText, isLiked && styles.btnTextLiked]}>{isLiked ? "Kaydedildi" : "Beğen"}</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sözü panoya kopyala"
          onPress={handleCopy}
          style={styles.btn}
        >
          <Ionicons
            name={isCopied ? "checkmark" : "copy-outline"}
            size={16}
            color={isCopied ? mobileTheme.colors.success : mobileTheme.colors.textSecondary}
          />
          <Text style={[styles.btnText, isCopied && styles.btnTextCopied]}>{isCopied ? "Kopyalandı!" : "Paylaş"}</Text>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 12,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  categoryBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
  },
  categoryText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  dayTag: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  quoteBody: {
    gap: 6,
    paddingVertical: 4,
  },
  quoteIcon: {
    marginBottom: 2,
  },
  quoteText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
    fontStyle: "italic",
    lineHeight: 22,
    color: mobileTheme.colors.text,
  },
  authorText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
    textAlign: "right",
    marginTop: 4,
  },
  actionRow: {
    flexDirection: "row",
    gap: 8,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  btn: {
    flex: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  btnActive: {
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  btnText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
    fontWeight: "600",
  },
  btnTextLiked: {
    color: mobileTheme.colors.danger,
  },
  btnTextCopied: {
    color: mobileTheme.colors.success,
  },
}));
