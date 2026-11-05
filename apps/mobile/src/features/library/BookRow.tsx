import { Ionicons } from "@expo/vector-icons";
import { Alert, Pressable, Text, View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { BOOK_STATUS, statusLabel } from "@/features/library/api";
import { BookCover } from "@/features/library/BookCover";
import { mobileTheme, themedStyles } from "@/theme";

/** Sabit satır yüksekliği: uzun listede `getItemLayout` ile ölçümsüz kaydırma. */
export const BOOK_ROW_HEIGHT = 76;

type BookRowProps = {
  book: BookDetailDto;
  /** Okunacak / ara verilmiş kitap için "Başla" / "Devam et". */
  onStart: (book: BookDetailDto) => void;
  /** Okunan kitap için kaldığın sayfa girişi. */
  onUpdate: (book: BookDetailDto) => void;
  onEdit: (book: BookDetailDto) => void;
  onFinish: (book: BookDetailDto) => void;
  onAbandon: (book: BookDetailDto) => void;
  onDelete: (book: BookDetailDto) => void;
  busy?: boolean;
  /** Durum etiketini göster (karışık listelerde). */
  showStatus?: boolean;
};

/** Kitap satırı: küçük kapak, ad, yazar ve duruma göre tek eylem. */
// memo yok: tema değişince satırların da yeniden çizilmesi gerekir; liste zaten sanallaştırılmış.
export function BookRow({
  book,
  onStart,
  onUpdate,
  onEdit,
  onFinish,
  onAbandon,
  onDelete,
  busy = false,
  showStatus = false,
}: BookRowProps) {
  const isReading = book.status === BOOK_STATUS.reading;
  const isDone = book.status === BOOK_STATUS.done;
  const meta = [
    book.author || "Yazar belirtilmemiş",
    showStatus ? statusLabel(book.status) : `${book.totalPages} sayfa`,
  ].join(" · ");
  return (
    <View style={styles.row}>
      <BookCover title={book.title} size="sm" />
      <View style={styles.copy}>
        <Text numberOfLines={1} style={styles.title}>
          {book.title}
        </Text>
        <Text numberOfLines={1} style={styles.muted}>
          {meta}
        </Text>
      </View>
      {isDone ? (
        <Ionicons
          name="checkmark-circle"
          size={24}
          color={mobileTheme.colors.success}
          accessibilityLabel="Tamamlandı"
        />
      ) : isReading ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${book.title}: yüzde ${Math.round(book.progressPercentage)}, kaldığın sayfayı gir`}
          onPress={() => onUpdate(book)}
          style={({ pressed }) => [styles.action, styles.progressAction, pressed && styles.pressed]}
        >
          <Ionicons name="bookmark" size={14} color={mobileTheme.colors.onPrimary} />
          <Text style={styles.progressText}>%{Math.round(book.progressPercentage)}</Text>
        </Pressable>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${book.title}: ${book.status === BOOK_STATUS.paused ? "Devam et" : "Okumaya başla"}`}
          disabled={busy}
          onPress={() => onStart(book)}
          style={({ pressed }) => [styles.action, styles.startAction, pressed && styles.pressed]}
        >
          <Text style={styles.startText}>{book.status === BOOK_STATUS.paused ? "Devam et" : "Başla"}</Text>
        </Pressable>
      )}
      <BookActionsButton book={book} onEdit={onEdit} onFinish={onFinish} onAbandon={onAbandon} onDelete={onDelete} />
    </View>
  );
}

export function BookActionsButton({
  book,
  onEdit,
  onFinish,
  onAbandon,
  onDelete,
}: Pick<BookRowProps, "book" | "onEdit" | "onFinish" | "onAbandon" | "onDelete">) {
  const isDone = book.status === BOOK_STATUS.done;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${book.title}: kitap işlemleri`}
      accessibilityHint="Düzenleme, bitirme, bırakma veya silme seçeneklerini açar"
      onPress={() =>
        Alert.alert(book.title, "Kitap işlemleri", [
          { text: "Düzenle", onPress: () => onEdit(book) },
          ...(isDone ? [] : [{ text: "Bitir", onPress: () => onFinish(book) }]),
          ...(book.status === BOOK_STATUS.paused || isDone ? [] : [{ text: "Bırak", onPress: () => onAbandon(book) }]),
          {
            text: "Sil",
            style: "destructive",
            onPress: () =>
              Alert.alert(
                "Kitabı sil",
                `“${book.title}” ve bu kitaba ait okuma kayıtları silinecek. Bu işlem geri alınamaz.`,
                [
                  { text: "Vazgeç", style: "cancel" },
                  { text: "Sil", style: "destructive", onPress: () => onDelete(book) },
                ]
              ),
          },
          { text: "Vazgeç", style: "cancel" },
        ])
      }
      style={({ pressed }) => [styles.more, pressed && styles.pressed]}
    >
      <Ionicons name="ellipsis-vertical" size={20} color={mobileTheme.colors.textSecondary} />
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  row: { height: BOOK_ROW_HEIGHT, flexDirection: "row", alignItems: "center", gap: 12 },
  copy: { flex: 1, gap: 2 },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  action: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    borderRadius: mobileTheme.touchTarget.min / 2,
  },
  more: {
    width: mobileTheme.touchTarget.min,
    height: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.touchTarget.min / 2,
  },
  startAction: { backgroundColor: mobileTheme.colors.primarySoft },
  startText: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep },
  progressAction: { backgroundColor: mobileTheme.colors.primaryDeep },
  progressText: { ...mobileTheme.type.label, color: mobileTheme.colors.onPrimary, fontVariant: ["tabular-nums"] },
  pressed: { opacity: 0.8 },
}));
