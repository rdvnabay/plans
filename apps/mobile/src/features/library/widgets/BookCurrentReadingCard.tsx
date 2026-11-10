import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { BookCover } from "@/features/library/BookCover";
import { mobileTheme, themedStyles } from "@/theme";

export type BookCurrentReadingCardProps = {
  title?: string;
  author?: string;
  currentPage?: number;
  totalPages?: number;
  onUpdatePress?: () => void;
  width?: number;
};

export function BookCurrentReadingCard({
  title = "Kitap",
  author = "Yazar",
  currentPage = 0,
  totalPages = 100,
  onUpdatePress,
  width,
}: BookCurrentReadingCardProps) {
  const percent = Math.min(Math.round((currentPage / Math.max(totalPages, 1)) * 100), 100);
  const remainingPages = Math.max(0, totalPages - currentPage);

  return (
    <Card style={[styles.card, width ? { width } : null]}>
      {/* Üst Bilgi Satırı */}
      <View style={styles.headerRow}>
        <View style={styles.badgeRow}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>ŞU AN OKUNUYOR</Text>
        </View>

        <View style={styles.pctBadge}>
          <Text style={styles.pctText}>%{percent}</Text>
        </View>
      </View>

      {/* Kitap Detay Hero */}
      <Pressable
        onPress={onUpdatePress}
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${author}, sayfa ${currentPage}/${totalPages}, yüzde ${percent}`}
        style={({ pressed }) => [styles.bookContent, pressed && styles.pressed]}
      >
        {/* Kitap Kapağı Görseli */}
        <BookCover title={title} author={author} size="sheet" />

        {/* Başlık, Yazar ve İlerleme */}
        <View style={styles.bookInfo}>
          <Text numberOfLines={2} style={styles.bookTitle}>
            {title}
          </Text>
          <Text numberOfLines={1} style={styles.bookAuthor}>
            {author}
          </Text>

          <View style={styles.pagesRow}>
            <Text style={styles.pagesNumber}>
              {currentPage} <Text style={styles.pagesTotal}>/ {totalPages} sf</Text>
            </Text>
            <Text style={styles.remainingText}>
              {remainingPages > 0 ? `${remainingPages} sayfa kaldı` : "Tamamlandı"}
            </Text>
          </View>
        </View>
      </Pressable>

      {/* İlerleme Çubuğu */}
      <View style={styles.progressContainer}>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${percent}%` }]} />
        </View>
      </View>

      {/* Güncelleme Eylem Satırı */}
      <View style={styles.actionRow}>
        <Text style={styles.hintText}>İlerlemeyi kaydetmek için dokun</Text>

        <Pressable
          style={({ pressed }) => [styles.detailBtn, pressed && styles.pressed]}
          onPress={onUpdatePress}
          accessibilityRole="button"
          accessibilityLabel="İlerlemeyi güncelle"
        >
          <Ionicons name="create-outline" size={14} color={mobileTheme.colors.primary} />
          <Text style={styles.detailBtnText}>İlerleme Gir</Text>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 14,
    padding: 16,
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
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.primary,
  },
  liveText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
    letterSpacing: 0.5,
  },
  pctBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: `${mobileTheme.colors.primary}14`,
  },
  pctText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
  },
  bookContent: {
    flexDirection: "row",
    gap: 14,
    alignItems: "center",
  },
  pressed: {
    opacity: 0.75,
  },
  bookInfo: {
    flex: 1,
    gap: 3,
  },
  bookTitle: {
    ...mobileTheme.type.title,
    fontSize: 16,
    fontWeight: "700",
    color: mobileTheme.colors.text,
    lineHeight: 21,
  },
  bookAuthor: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  pagesRow: {
    marginTop: 4,
    gap: 2,
  },
  pagesNumber: {
    ...mobileTheme.type.body,
    fontSize: 15,
    fontWeight: "800",
    color: mobileTheme.colors.text,
  },
  pagesTotal: {
    fontSize: 12,
    fontWeight: "500",
    color: mobileTheme.colors.textMuted,
  },
  remainingText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
  },
  progressContainer: {
    gap: 4,
  },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.primary,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  hintText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  detailBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: `${mobileTheme.colors.primary}14`,
  },
  detailBtnText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
}));
