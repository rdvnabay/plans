import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { BOOK_STATUS, statusLabel } from "@/features/library/api";
import { BookCover } from "@/features/library/BookCover";
import { mobileTheme, themedStyles } from "@/theme";

type BookActionRowProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  danger?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

/** Kitap işlem panelinin üstündeki minimalist özet başlığı (kapak, başlık, yazar ve durum rozeti). */
export function BookSummaryHeader({ book }: { book: BookDetailDto }) {
  const percent = Math.round(book.progressPercentage);
  const isReading = book.status === BOOK_STATUS.reading;
  const isDone = book.status === BOOK_STATUS.done;

  return (
    <View style={styles.header}>
      <BookCover title={book.title} author={book.author} size="sm" />
      <View style={styles.headerCopy}>
        <Text numberOfLines={1} style={styles.title}>
          {book.title}
        </Text>
        <Text numberOfLines={1} style={styles.author}>
          {book.author || "Yazar belirtilmemiş"}
        </Text>

        <View style={styles.badgeRow}>
          <View style={[styles.badge, isReading && styles.badgeReading, isDone && styles.badgeDone]}>
            <Text style={[styles.badgeText, isReading && styles.badgeTextReading, isDone && styles.badgeTextDone]}>
              {statusLabel(book.status)}
            </Text>
          </View>
          <Text style={styles.metaText}>
            {isReading ? `${book.currentPage}/${book.totalPages} sf (%${percent})` : `${book.totalPages} sayfa`}
          </Text>
        </View>
      </View>
    </View>
  );
}

/** Minimalist tek satırlık eylem satırı (≥48dp dokunma alanı). */
export function BookActionRow({ icon, title, danger = false, disabled = false, onPress }: BookActionRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed, disabled && styles.disabled]}
    >
      <View style={[styles.iconWrap, danger && styles.dangerIconWrap]}>
        <Ionicons name={icon} size={20} color={danger ? mobileTheme.colors.danger : mobileTheme.colors.primary} />
      </View>
      <Text style={[styles.rowTitle, danger && styles.dangerTitle]}>{title}</Text>
      <Ionicons
        name="chevron-forward"
        size={18}
        color={danger ? mobileTheme.colors.danger : mobileTheme.colors.textMuted}
      />
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingBottom: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: mobileTheme.colors.border,
  },
  headerCopy: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  author: {
    ...mobileTheme.type.caption,
    fontSize: 13,
    color: mobileTheme.colors.textMuted,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  badgeReading: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderColor: mobileTheme.colors.primary,
  },
  badgeDone: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderColor: mobileTheme.colors.success,
  },
  badgeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  badgeTextReading: {
    color: mobileTheme.colors.primaryDeep,
  },
  badgeTextDone: {
    color: mobileTheme.colors.success,
  },
  metaText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  row: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  dangerIconWrap: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  rowTitle: {
    flex: 1,
    ...mobileTheme.type.body,
    fontSize: 15,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  dangerTitle: {
    color: mobileTheme.colors.danger,
  },
  pressed: {
    opacity: 0.65,
  },
  disabled: {
    opacity: 0.4,
  },
}));
