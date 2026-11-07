import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { getMutationError } from "@/components/ui/QueryState";
import { Sheet } from "@/components/ui/Sheet";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import type { UndoToastState } from "@/components/ui/UndoToast";
import {
  BOOK_STATUS,
  estimateFinish,
  statusLabel,
  useChangeBookStatus,
  useDeleteBook,
  useLibrarySummary,
  useRecordReading,
} from "@/features/library/api";
import { BookCover } from "@/features/library/BookCover";
import { EditBookForm } from "@/features/library/EditBookForm";
import { mobileTheme, themedStyles } from "@/theme";

type ReadingBookSheetProps = {
  book: BookDetailDto | null;
  onClose: () => void;
  showToast: (toast: NonNullable<UndoToastState>) => void;
};

type SheetMode = "detail" | "edit" | "confirmDelete";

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
 * Kitap detay alt paneli (Kitap.dc arayüzü): kapak, ilerleme özeti, inline sayfa ekleme,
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
          initialBook={book}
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
  initialBook,
  mode,
  onChangeMode,
  onClose,
  showToast,
}: {
  initialBook: BookDetailDto;
  mode: SheetMode;
  onChangeMode: (mode: SheetMode) => void;
  onClose: () => void;
  showToast: (toast: NonNullable<UndoToastState>) => void;
}) {
  const summary = useLibrarySummary();
  const currentBook = summary.data?.books.find(b => b.id === initialBook.id) ?? initialBook;

  const changeStatus = useChangeBookStatus();
  const deleteBook = useDeleteBook();
  const record = useRecordReading();

  const [isAddingPages, setIsAddingPages] = useState(false);
  const [targetPage, setTargetPage] = useState(Math.min(currentBook.currentPage + 10, currentBook.totalPages));
  const [addError, setAddError] = useState<Status>(null);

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
          book={currentBook}
          onCancel={() => onChangeMode("detail")}
          onSaved={updated => {
            onChangeMode("detail");
            showToast({ id: `edit-${updated.id}`, message: `“${updated.title}” bilgileri güncellendi.` });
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
          “{currentBook.title}” ve bu kitaba ait okuma kayıtları silinecek. Bu işlem geri alınamaz.
        </Text>
        {deleteBook.error ? (
          <StatusMessage status={{ tone: "error", text: getMutationError(deleteBook.error, "Kitap silinemedi.") }} />
        ) : null}
        <Button
          label="Kitabı sil"
          variant="danger"
          loading={deleteBook.isPending}
          onPress={() =>
            deleteBook.mutate(currentBook.id, {
              onSuccess: () => {
                AccessibilityInfo.announceForAccessibility(`${currentBook.title} silindi`);
                onClose();
                showToast({ id: `delete-${currentBook.id}`, message: `“${currentBook.title}” silindi.` });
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

  const estimate = estimateFinish(currentBook);
  const percent = Math.min(100, Math.max(0, Math.round(currentBook.progressPercentage)));
  const left = Math.max(0, currentBook.totalPages - currentBook.currentPage);
  const detailText =
    left === 0
      ? "Tüm sayfalar okundu."
      : estimate
        ? `${left} sayfa kaldı · Günde ${estimate.pagesPerDay} sayfayla ${formatFinishEstimate(estimate.daysLeft)}`
        : `${left} sayfa kaldı`;

  const handleStatusChange = (nextStatus: number) => {
    if (nextStatus === currentBook.status) return;
    const previousStatus = currentBook.status;
    const previousPage = currentBook.currentPage;
    changeStatus.mutate(
      {
        book: currentBook,
        status: nextStatus,
        currentPage: nextStatus === BOOK_STATUS.done ? currentBook.totalPages : currentBook.currentPage,
      },
      {
        onSuccess: () => {
          showToast({
            id: `status-${currentBook.id}-${nextStatus}`,
            message: `“${currentBook.title}” ${statusLabel(nextStatus).toLocaleLowerCase("tr-TR")} olarak güncellendi.`,
            onUndo: () =>
              changeStatus.mutate({
                book: currentBook,
                status: previousStatus,
                currentPage: previousPage,
              }),
          });
        },
      }
    );
  };

  const handleSaveProgress = () => {
    setAddError(null);
    const readPages = targetPage - currentBook.currentPage;
    if (readPages <= 0) return;
    const isFinishing = targetPage === currentBook.totalPages;
    record.mutate(
      {
        bookId: currentBook.id,
        payload: {
          newCurrentPage: targetPage,
          startPage: currentBook.currentPage,
          endPage: targetPage,
          durationMinutes: 0,
          sessionDate: new Date().toISOString(),
        },
      },
      {
        onSuccess: () => {
          setIsAddingPages(false);
          showToast({
            id: `read-${Date.now()}`,
            message: isFinishing
              ? `Tebrikler, “${currentBook.title}” bitti!`
              : `+${readPages} sayfa kaydedildi; ${targetPage}. sayfadasın.`,
          });
        },
        onError: error => setAddError({ tone: "error", text: getMutationError(error, "Okuma kaydedilemedi.") }),
      }
    );
  };

  return (
    <View style={styles.content}>
      {/* Kitap.dc üst başlık: 64x88 kapak, ad, yazar, düzenle ikonu, kapat ikonu */}
      <View style={styles.topRow}>
        <BookCover title={currentBook.title} size="sheet" />
        <View style={styles.metaInfo}>
          <Text numberOfLines={2} style={styles.bookTitle}>
            {currentBook.title}
          </Text>
          <Text numberOfLines={1} style={styles.bookAuthor}>
            {currentBook.author || "Yazar belirtilmemiş"}
          </Text>
        </View>
        <View style={styles.headerIcons}>
          <IconButton
            icon="create-outline"
            label="Kitap bilgilerini düzenle"
            variant="plain"
            onPress={() => onChangeMode("edit")}
          />
          <IconButton icon="close" label="Kapat" variant="plain" onPress={onClose} />
        </View>
      </View>

      {/* İlerleme kutusu */}
      <View style={styles.progressBox}>
        <View style={styles.progressRow}>
          <Text style={styles.pagesNumbers}>
            <Text style={styles.currentPageText}>{currentBook.currentPage}</Text>
            <Text style={styles.totalPagesText}> / {currentBook.totalPages} sayfa</Text>
          </Text>
          <Text style={styles.percentText}>%{percent}</Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${percent}%` }]} />
        </View>
        <Text style={styles.estimateText}>{detailText}</Text>
      </View>

      {/* Sayfa ekle: Mevcut popup içinde inline çözüm */}
      {isAddingPages ? (
        <View style={styles.inlineAddBox}>
          <View style={styles.stepperRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="1 sayfa azalt"
              disabled={targetPage <= currentBook.currentPage + 1 || record.isPending}
              onPress={() => setTargetPage(p => Math.max(currentBook.currentPage + 1, p - 1))}
              style={({ pressed }) => [
                styles.stepCircle,
                (targetPage <= currentBook.currentPage + 1 || record.isPending) && styles.stepCircleDisabled,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="remove" size={20} color={mobileTheme.colors.text} />
            </Pressable>
            <View style={styles.stepCenter}>
              <Text style={styles.stepPageNumber}>
                <Text style={styles.stepBold}>{targetPage}</Text>
                <Text style={styles.stepTotal}> / {currentBook.totalPages} sayfa</Text>
              </Text>
              <Text style={styles.stepDiff}>
                +{targetPage - currentBook.currentPage} sayfa
                {targetPage === currentBook.totalPages ? " · Kitap bitiyor" : ""}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="1 sayfa artır"
              disabled={targetPage >= currentBook.totalPages || record.isPending}
              onPress={() => setTargetPage(p => Math.min(currentBook.totalPages, p + 1))}
              style={({ pressed }) => [
                styles.stepCircle,
                (targetPage >= currentBook.totalPages || record.isPending) && styles.stepCircleDisabled,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="add" size={20} color={mobileTheme.colors.text} />
            </Pressable>
          </View>

          <View style={styles.chipsRow}>
            {[5, 10, 20, 50]
              .filter(jump => currentBook.currentPage + jump < currentBook.totalPages)
              .map(jump => {
                const val = currentBook.currentPage + jump;
                const isSelected = targetPage === val;
                return (
                  <Pressable
                    key={jump}
                    accessibilityRole="button"
                    accessibilityLabel={`${jump} sayfa ekle`}
                    disabled={record.isPending}
                    onPress={() => setTargetPage(val)}
                    style={({ pressed }) => [
                      styles.quickChip,
                      isSelected && styles.quickChipSelected,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={[styles.quickChipText, isSelected && styles.quickChipTextSelected]}>+{jump}</Text>
                  </Pressable>
                );
              })}
            {currentBook.currentPage < currentBook.totalPages ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Kitabı bitir"
                disabled={record.isPending}
                onPress={() => setTargetPage(currentBook.totalPages)}
                style={({ pressed }) => [
                  styles.quickChip,
                  targetPage === currentBook.totalPages && styles.quickChipSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[styles.quickChipText, targetPage === currentBook.totalPages && styles.quickChipTextSelected]}
                >
                  Bitir
                </Text>
              </Pressable>
            ) : null}
          </View>

          {addError ? <StatusMessage status={addError} /> : null}

          <View style={styles.inlineActionButtons}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={targetPage === currentBook.totalPages ? "Kitabı bitir ve kaydet" : "Kaydet"}
              disabled={record.isPending || targetPage <= currentBook.currentPage}
              onPress={handleSaveProgress}
              style={({ pressed }) => [
                styles.saveProgressBtn,
                (record.isPending || targetPage <= currentBook.currentPage) && styles.btnDisabled,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="checkmark" size={18} color={mobileTheme.colors.onPrimary} />
              <Text style={styles.saveProgressText}>
                {record.isPending
                  ? "Kaydediliyor…"
                  : targetPage === currentBook.totalPages
                    ? "Kitabı bitirdim"
                    : "Kaydet"}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Vazgeç"
              disabled={record.isPending}
              onPress={() => {
                setAddError(null);
                setIsAddingPages(false);
              }}
              style={({ pressed }) => [styles.cancelProgressBtn, pressed && styles.pressed]}
            >
              <Text style={styles.cancelProgressText}>Vazgeç</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sayfa ekle"
          onPress={() => {
            setTargetPage(Math.min(currentBook.currentPage + 10, currentBook.totalPages));
            setIsAddingPages(true);
          }}
          style={({ pressed }) => [styles.addPageButton, pressed && styles.pressed]}
        >
          <Ionicons name="add" size={22} color={mobileTheme.colors.onPrimary} />
          <Text style={styles.addPageText}>Sayfa ekle</Text>
        </Pressable>
      )}

      {/* Durum seçici */}
      <View style={styles.statusSection}>
        <Text style={styles.statusLabel}>Durum</Text>
        <View style={styles.statusSegment}>
          {STATUS_ITEMS.map(item => {
            const isSelected = currentBook.status === item.status;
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
  inlineAddBox: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 14,
    marginTop: 16,
    gap: 12,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stepCircle: {
    width: mobileTheme.touchTarget.min,
    height: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.touchTarget.min / 2,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  stepCircleDisabled: {
    opacity: 0.35,
  },
  stepCenter: {
    alignItems: "center",
    gap: 2,
  },
  stepPageNumber: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  stepBold: {
    fontSize: 22,
    fontWeight: "700",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  stepTotal: {
    fontSize: 14,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  stepDiff: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.primary,
    fontWeight: "600",
  },
  chipsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  quickChip: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  quickChipSelected: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderColor: mobileTheme.colors.primary,
  },
  quickChipText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  quickChipTextSelected: {
    color: mobileTheme.colors.primaryDeep,
    fontWeight: "700",
  },
  inlineActionButtons: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  saveProgressBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  saveProgressText: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.onPrimary,
  },
  cancelProgressBtn: {
    minHeight: 46,
    paddingHorizontal: 18,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelProgressText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.textSecondary,
  },
  btnDisabled: {
    opacity: 0.5,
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
