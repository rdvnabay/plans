import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type BookQuoteCardProps = {
  quote?: string;
  author?: string;
  bookTitle?: string;
  tag?: string;
};

export function BookQuoteCard({
  quote = "Bizi değiştirmeyen hiçbir kitap okunmaya değmez.",
  author = "Franz Kafka",
  bookTitle = "Dönüşüm",
  tag = "Edebiyat & Felsefe",
}: BookQuoteCardProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.contentRow}>
        <View style={styles.iconWrap}>
          <Ionicons name="chatbox-ellipses-outline" size={20} color={mobileTheme.colors.accent} />
        </View>

        <View style={styles.textContainer}>
          <View style={styles.tagRow}>
            <Text style={styles.badgeText}>GÜNÜN ALINTISI</Text>
            <Text style={styles.sourceText}>{tag}</Text>
          </View>

          <Text style={styles.quoteText}>&ldquo;{quote}&rdquo;</Text>

          <View style={styles.authorRow}>
            <Text style={styles.authorText}>— {author}, </Text>
            <Text style={styles.bookText}>{bookTitle}</Text>
          </View>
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
    gap: 6,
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
  sourceText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  quoteText: {
    ...mobileTheme.type.body,
    fontSize: 14,
    fontStyle: "italic",
    lineHeight: 20,
    color: mobileTheme.colors.text,
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 2,
  },
  authorText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  bookText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontStyle: "italic",
    color: mobileTheme.colors.textMuted,
  },
}));
