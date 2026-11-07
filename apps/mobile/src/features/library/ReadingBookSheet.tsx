import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { getMutationError } from "@/components/ui/QueryState";
import { Sheet } from "@/components/ui/Sheet";
import { StatusMessage } from "@/components/ui/StatusMessage";
import type { UndoToastState } from "@/components/ui/UndoToast";
import { BOOK_STATUS, estimateFinish, statusLabel, useChangeBookStatus, useDeleteBook } from "@/features/library/api";
import { BookCover } from "@/features/library/BookCover";
import { EditBookForm } from "@/features/library/EditBookForm";
import { ProgressForm } from "@/features/library/ProgressForm";
import { mobileTheme, themedStyles } from "@/theme";

type ReadingBookSheetProps = {
  book: BookDetailDto | null;
  onClose: () => void;
  showToast: (toast: NonNullable<UndoToastState>) => void;
};

type SheetMode = "detail" | "progress" | "edit" | "confirmDelete";

const STATUS_ITEMS = [
  { status: BOOK_STATUS.reading, label: "Okunuyor" },
  { status: BOOK_STATUS.paused, label: "Ara verildi" },
  { status: BOOK_STATUS.planned, label: "Okunacak" },
  { status: BOOK_STATUS.done, label: "Bitti" },
] as const;

/**
 * Tahmini bitiş tarihini Türkçe bulunma ekiyle biçimlendirir (ör. 30 Kasım’da biter).
 */
export function formatFinishEstimate(daysLeft: number, now = new Date()): string {
  const target = new Date(now.getTime() + daysLeft * 86_400_000);
  const day = target.getDate();
  const monthName = target.toLocaleDateString("tr-TR", { month: "long" });
  // Türkçe bulunma eki (-de/-da/-te/-ta)
  const locatives = ["’ta", "’ta", "’ta", "’da", "’ta", "’da", "’da", "’ta", "’de", "’de", "’da", "’ta"];
  const suffix = locatives[target.getMonth()] ?? "’de";
  return `${day} ${monthName}${suffix} biter`;
}

/**
 * Okunan kitap detay paneli (Kitap.dc arayüzü): kapak, ilerleme özeti, hızlı sayfa ekleme butonu,
 * 4 parçalı durum segmenti ve ayrılmış silme eylemini tek panelde toplar.
 */
export function ReadingBookSheet({ book, onClose, showToast }: ReadingBookSheetProps) {
  const [mode, setMode] = useState<SheetMode>("detail");

  const close = () => {
    setMode("detail");
    onClose();
  };

  return (
    <Sheet visible={book !== null} onClose={close} header={null}>
      {book ? (
        <ReadingBookSheetBody
          key={book.id}
          book={book}
          mode={mode}
          onChangeMode={setMode}
          onClose={close}
          showToast={showToast}
        />
      ) : null}
    </Sheet>
  );
}

function ReadingBookSheetBody({
  book,
  mode,
  onChangeMode,
  onClose,
  showToast,
}: {
  book: BookDetailDto;
  mode: SheetMode;
  onChangeMode: (mode: SheetMode) => void;
  onClose: () => void;
  showToast: (toast: NonNullable<UndoToastState>) => void;
}) {
  const changeStatus = useChangeBookStatus();
  const deleteBook = useDeleteBook();

  if (mode === "edit") {
    return (
      <View style={styles.subContainer}>
        <View style={styles.subHeader}>
          <Text accessibilityRole="header" style={styles.subTitle}>
            Kitap bilgilerini düzenle
          </Text>
          <IconButton icon="close" label="Geri dön" variant="plain" onPress={() => onChangeMode("detail")} />
        </View>
        <EditBookForm
          book={book}
          onCancel={() => onChangeMode("detail")}
          onSaved={updated => {
            onChangeMode("detail");
            showToast({ id: `edit-${updated.id}`, message: `“${updated.title}” bilgileri güncellendi.` });
          }}
        />
      </View>
    );
  }

  if (mode === "progress") {
    return (
      <View style={styles.subContainer}>
        <View style={styles.subHeader}>
          <Text accessibilityRole="header" style={styles.subTitle}>
            Sayfa ekle
          </Text>
          <IconButton icon="close" label="Geri dön" variant="plain" onPress={() => onChangeMode("detail")} />
        </View>
        <ProgressForm
          book={book}
          onSaved={message => {
            onClose();
            showToast({ id: `read-${Date.now()}`, message });
          }}
        />
      </View>
    );
  }

  if (mode === "confirmDelete") {
    return (
      <View style={styles.subContainer}>
        <View style={styles.subHeader}>
          <Text accessibilityRole="header" style={styles.subTitle}>
            Kitabı sil
          </Text>
          <IconButton icon="close" label="Geri dön" variant="plain" onPress={() => onChangeMode("detail")} />
        </View>
        <Text style={styles.warningText}>
          “{book.title}” ve bu kitaba ait okuma kayıtları silinecek. Bu işlem geri alınamaz.
        </Text>
        {deleteBook.error ? (
          <StatusMessage status={{ tone: "error", text: getMutationError(deleteBook.error, "Kitap silinemedi.") }} />
        ) : null}
        <Button
          label="Kitabı sil"
          variant="danger"
          loading={deleteBook.isPending}
          onPress={() =>
            deleteBook.mutate(book.id, {
              onSuccess: () => {
                AccessibilityInfo.announceForAccessibility(`${book.title} silindi`);
                onClose();
                showToast({ id: `delete-${book.id}`, message: `“${book.title}” silindi.` });
              },
            })
          }
        />
        <Button
          label="Vazgeç"
          variant="secondary"
          disabled={deleteBook.isPending}
          onPress={() => onChangeMode("detail")}
        />
      </View>
    );
  }

  const estimate = estimateFinish(book);
  const percent = Math.min(100, Math.max(0, Math.round(book.progressPercentage)));
  const left = Math.max(0, book.totalPages - book.currentPage);
  const detailText =
    left === 0
      ? "Tüm sayfalar okundu."
      : estimate
        ? `${left} sayfa kaldı · Günde ${estimate.pagesPerDay} sayfayla ${formatFinishEstimate(estimate.daysLeft)}`
        : `${left} sayfa kaldı`;

  const handleStatusChange = (nextStatus: number) => {
    if (nextStatus === book.status) return;
    const previousStatus = book.status;
    const previousPage = book.currentPage;
    changeStatus.mutate(
      {
        book,
        status: nextStatus,
        currentPage: nextStatus === BOOK_STATUS.done ? book.totalPages : book.currentPage,
      },
      {
        onSuccess: () => {
          showToast({
            id: `status-${book.id}-${nextStatus}`,
            message: `“${book.title}” ${statusLabel(nextStatus).toLocaleLowerCase("tr-TR")} olarak güncellendi.`,
            onUndo: () =>
              changeStatus.mutate({
                book,
                status: previousStatus,
                currentPage: previousPage,
              }),
          });
        },
      }
    );
  };

  return (
    <View style={styles.content}>
      {/* Kitap.dc üst başlık: 64x88 kapak, ad, yazar, düzenle ikonu, kapat ikonu */}
      <View style={styles.topRow}>
        <BookCover title={book.title} size="sheet" />
        <View style={styles.metaInfo}>
          <Text numberOfLines={2} style={styles.bookTitle}>
            {book.title}
          </Text>
          <Text numberOfLines={1} style={styles.bookAuthor}>
            {book.author || "Yazar belirtilmemiş"}
          </Text>
        </View>
        <View style={styles.headerIcons}>
          <IconButton
            icon="create-outline"
            label="Kitap bilgilerini düzenle"
            variant="plain"
            onPress={() => onChangeMode("edit")}
          />
          <IconButton icon="close" label="Kapat" variant="plain" onPress={onClose} style={styles.closeIcon} />
        </View>
      </View>

      {/* İlerleme kutusu */}
      <View style={styles.progressBox}>
        <View style={styles.progressRow}>
          <Text style={styles.pagesNumbers}>
            <Text style={styles.currentPageText}>{book.currentPage}</Text>
            <Text style={styles.totalPagesText}> / {book.totalPages} sayfa</Text>
          </Text>
          <Text style={styles.percentText}>%{percent}</Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${percent}%` }]} />
        </View>
        <Text style={styles.estimateText}>{detailText}</Text>
      </View>

      {/* Birincil eylem: Sayfa ekle */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sayfa ekle"
        onPress={() => onChangeMode("progress")}
        style={({ pressed }) => [styles.addPageButton, pressed && styles.pressed]}
      >
        <Ionicons name="add" size={22} color={mobileTheme.colors.onPrimary} />
        <Text style={styles.addPageText}>Sayfa ekle</Text>
      </Pressable>

      {/* Durum seçici */}
      <View style={styles.statusSection}>
        <Text style={styles.statusLabel}>Durum</Text>
        <View style={styles.statusSegment}>
          {STATUS_ITEMS.map(item => {
            const isSelected = book.status === item.status;
            return (
              <Pressable
                key={item.status}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`Durum: ${item.label}`}
                disabled={changeStatus.isPending}
                onPress={() => handleStatusChange(item.status)}
                style={({ pressed }) => [
                  styles.segmentOption,
                  isSelected && styles.segmentOptionSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.segmentText, isSelected && styles.segmentTextSelected]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.statusHint}>Durumu değiştirdiğinde ilerlemen korunur.</Text>
      </View>

      {/* Kitabı sil */}
      <View style={styles.deleteSection}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Kitabı sil"
          onPress={() => onChangeMode("confirmDelete")}
          style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}
        >
          <Ionicons name="trash-outline" size={20} color={mobileTheme.colors.danger} />
          <Text style={styles.deleteButtonText}>Kitabı sil</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  content: { gap: 0 },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    paddingTop: 4,
  },
  metaInfo: {
    flex: 1,
    paddingTop: 4,
    gap: 2,
  },
  bookTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  bookAuthor: {
    ...mobileTheme.type.body,
    fontSize: 14,
    color: mobileTheme.colors.textSecondary,
    marginTop: 2,
  },
  headerIcons: {
    flexDirection: "row",
    alignItems: "center",
  },
  closeIcon: {
    marginLeft: -8,
  },
  progressBox: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 16,
    marginTop: 18,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
  },
  pagesNumbers: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  currentPageText: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "700",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  totalPagesText: {
    fontSize: 16,
    lineHeight: 22,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  percentText: {
    fontSize: 16,
    fontWeight: "600",
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.border,
    marginVertical: 10,
    overflow: "hidden",
  },
  fill: {
    height: 8,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.primary,
  },
  estimateText: {
    ...mobileTheme.type.caption,
    fontSize: 13,
    lineHeight: 18,
    color: mobileTheme.colors.textSecondary,
  },
  addPageButton: {
    minHeight: 56,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
  },
  addPageText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 16,
    color: mobileTheme.colors.onPrimary,
  },
  statusSection: {
    marginTop: 26,
  },
  statusLabel: {
    ...mobileTheme.type.label,
    fontSize: 14,
    color: mobileTheme.colors.textSecondary,
    marginBottom: 8,
  },
  statusSegment: {
    flexDirection: "row",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.lg,
    padding: 4,
    gap: 2,
  },
  segmentOption: {
    flex: 1,
    minHeight: 44,
    borderRadius: mobileTheme.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentOptionSelected: {
    backgroundColor: mobileTheme.colors.primary,
  },
  segmentText: {
    ...mobileTheme.type.label,
    fontSize: 13,
    color: mobileTheme.colors.textSecondary,
  },
  segmentTextSelected: {
    color: mobileTheme.colors.onPrimary,
    fontWeight: "600",
  },
  statusHint: {
    ...mobileTheme.type.caption,
    fontSize: 13,
    color: mobileTheme.colors.textSecondary,
    marginTop: 8,
  },
  deleteSection: {
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
    marginTop: 20,
    paddingTop: 8,
    alignItems: "center",
  },
  deleteButton: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
  },
  deleteButtonText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 15,
    color: mobileTheme.colors.danger,
  },
  subContainer: {
    gap: 16,
  },
  subHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  subTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  warningText: {
    ...mobileTheme.type.body,
    color: mobileTheme.colors.text,
  },
  pressed: {
    opacity: 0.8,
  },
}));
