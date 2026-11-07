import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { BOOK_STATUS, statusLabel } from "@/features/library/api";
import { BookCover } from "@/features/library/BookCover";
import { mobileTheme, themedStyles } from "@/theme";

type BookActionRowProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  danger?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

/** Kitap işlem panelinin üstündeki kapak, yazar ve ilerleme özeti. */
export function BookSummaryHeader({ book }: { book: BookDetailDto }) {
  const percent = Math.round(book.progressPercentage);
  const progressText =
    book.status === BOOK_STATUS.done
      ? `${book.totalPages} sayfa · Tamamlandı`
      : book.currentPage > 0
        ? `${book.currentPage}/${book.totalPages} sayfa · %${percent} · ${statusLabel(book.status)}`
        : `${book.totalPages} sayfa · ${statusLabel(book.status)}`;

  return (
    <View style={styles.summary}>
      <BookCover title={book.title} author={book.author} size="sm" />
      <View style={styles.summaryCopy}>
        <Text numberOfLines={1} style={styles.author}>
          {book.author || "Yazar belirtilmemiş"}
        </Text>
        <Text numberOfLines={1} style={styles.progress}>
          {progressText}
        </Text>
      </View>
    </View>
  );
}

/** Kitap işlem panelindeki tekil eylem satırı (≥48dp dokunma alanı). */
export function BookActionRow({
  icon,
  title,
  subtitle,
  danger = false,
  disabled = false,
  onPress,
}: BookActionRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.actionRow, pressed && styles.pressed, disabled && styles.disabled]}
    >
      <View style={[styles.iconTile, danger && styles.dangerTile]}>
        <Ionicons name={icon} size={20} style={danger ? styles.dangerIcon : styles.primaryIcon} />
      </View>
      <View style={styles.actionCopy}>
        <Text style={[styles.actionTitle, danger && styles.dangerText]}>{title}</Text>
        {subtitle ? <Text style={styles.actionSubtitle}>{subtitle}</Text> : null}
      </View>
      <Ionicons name="chevron-forward" size={18} style={danger ? styles.dangerIcon : styles.chevronIcon} />
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  summary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  summaryCopy: { flex: 1, gap: 2 },
  author: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  progress: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  actionRow: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: mobileTheme.colors.border,
  },
  iconTile: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  dangerTile: { backgroundColor: mobileTheme.colors.dangerSoft },
  primaryIcon: { color: mobileTheme.colors.primaryDeep },
  dangerIcon: { color: mobileTheme.colors.danger },
  chevronIcon: { color: mobileTheme.colors.textMuted },
  actionCopy: { flex: 1, gap: 2 },
  actionTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  dangerText: { color: mobileTheme.colors.danger },
  actionSubtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.5 },
}));
