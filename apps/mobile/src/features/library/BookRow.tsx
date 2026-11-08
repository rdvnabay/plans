import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { BOOK_STATUS, statusLabel } from "@/features/library/api";
import { BookCover } from "@/features/library/BookCover";
import { mobileTheme, themedStyles } from "@/theme";

/** Sabit satır yüksekliği: uzun listede `getItemLayout` ile ölçümsüz kaydırma. */
export const BOOK_ROW_HEIGHT = 90;

type BookRowProps = {
  book: BookDetailDto;
  /** Okunacak / ara verilmiş kitap için "Başla" / "Devam et". */
  onStart: (book: BookDetailDto) => void;
  /** Okunan kitap için kaldığın sayfa girişi. */
  onUpdate: (book: BookDetailDto) => void;
  /** Kitap işlemleri alt panelini açar. */
  onMore: (book: BookDetailDto) => void;
  busy?: boolean;
  /** Durum etiketini göster (karışık listelerde). */
  showStatus?: boolean;
};

/**
 * Modern kitap kartı satırı: Kapak, kitap bilgileri, okuma ilerleme çubuğu,
 * duruma özel eylem hapı ve üç nokta menüsü.
 */
export function BookRow({ book, onStart, onUpdate, onMore, busy = false, showStatus = false }: BookRowProps) {
  const isReading = book.status === BOOK_STATUS.reading;
  const isDone = book.status === BOOK_STATUS.done;
  const percent = Math.min(100, Math.max(0, Math.round(book.progressPercentage)));

  return (
    <View style={styles.card}>
      {/* Kitap Kapağı */}
      <BookCover title={book.title} size="sm" />

      {/* Bilgi ve İlerleme Alanı */}
      <View style={styles.copy}>
        <Text numberOfLines={1} style={styles.title}>
          {book.title}
        </Text>
        <Text numberOfLines={1} style={styles.author}>
          {book.author || "Yazar belirtilmemiş"}
        </Text>

        {isReading ? (
          <View style={styles.progressRow}>
            <View style={styles.miniTrack}>
              <View style={[styles.miniFill, { width: `${percent}%` }]} />
            </View>
            <Text style={styles.progressText}>
              {book.currentPage} / {book.totalPages} sf
            </Text>
          </View>
        ) : (
          <Text numberOfLines={1} style={styles.meta}>
            {book.totalPages} sayfa {showStatus ? `· ${statusLabel(book.status)}` : ""}
          </Text>
        )}
      </View>

      {/* Aksiyon Alanı */}
      <View style={styles.actionsGroup}>
        {isDone ? (
          <View style={styles.doneBadge}>
            <Ionicons name="checkmark-circle" size={20} color={mobileTheme.colors.success} />
          </View>
        ) : isReading ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${book.title}: yüzde ${percent}, kaldığın sayfayı güncelle`}
            onPress={() => onUpdate(book)}
            style={({ pressed }) => [styles.actionBtn, styles.readingAction, pressed && styles.pressed]}
          >
            <Ionicons name="bookmark" size={12} color={mobileTheme.colors.primaryDeep} />
            <Text style={styles.readingActionText}>%{percent}</Text>
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${book.title}: ${book.status === BOOK_STATUS.paused ? "Devam et" : "Okumaya başla"}`}
            disabled={busy}
            onPress={() => onStart(book)}
            style={({ pressed }) => [styles.actionBtn, styles.startAction, pressed && styles.pressed]}
          >
            <Text style={styles.startActionText}>
              {book.status === BOOK_STATUS.paused ? "Devam et" : "Başla"}
            </Text>
          </Pressable>
        )}

        <BookActionsButton book={book} onPress={onMore} />
      </View>
    </View>
  );
}

export function BookActionsButton({ book, onPress }: { book: BookDetailDto; onPress: (book: BookDetailDto) => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${book.title}: kitap işlemleri`}
      accessibilityHint="Düzenleme veya silme seçeneklerini açar"
      onPress={() => onPress(book)}
      hitSlop={8}
      style={({ pressed }) => [styles.moreBtn, pressed && styles.pressed]}
    >
      <Ionicons name="ellipsis-vertical" size={18} color={mobileTheme.colors.textMuted} />
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  card: {
    height: BOOK_ROW_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    ...mobileTheme.shadow.card,
  },
  copy: {
    flex: 1,
    gap: 3,
    justifyContent: "center",
  },
  title: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 15,
    color: mobileTheme.colors.text,
  },
  author: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  meta: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
    marginTop: 2,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 3,
  },
  miniTrack: {
    width: 60,
    height: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  miniFill: {
    height: "100%",
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primary,
  },
  progressText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  actionsGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  actionBtn: {
    minHeight: 34,
    paddingHorizontal: 10,
    borderRadius: mobileTheme.radius.full,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  readingAction: {
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  readingActionText: {
    ...mobileTheme.type.label,
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
  },
  startAction: {
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  startActionText: {
    ...mobileTheme.type.label,
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.primaryDeep,
  },
  doneBadge: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  moreBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.md,
  },
  pressed: {
    opacity: 0.75,
  },
}));
