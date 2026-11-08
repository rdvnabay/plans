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
  estimateFinish,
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

/**
 * Tahmini bitiş tarihini Türkçe bulunma ekiyle biçimlendirir (ör. 30 Kasım’da biter).
 */
export function formatFinishEstimate(daysLeft: number, now = new Date()): string {
  const target = new Date(now.getTime() + daysLeft * 86_400_000);
  const day = target.getDate();
  const monthName = target.toLocaleDateString("tr-TR", { month: "long" });
  const locatives = ["’ta", "’ta", "’ta", "’da", "’ta", "’da", "’da", "’ta", "’de", "’de", "’da", "’ta"];
  const suffix = locatives[target.getMonth()] ?? "’de";
  return `${day} ${monthName}${suffix} biter`;
}

/**
 * Kitap okuma ilerleme güncelleme alt paneli:
 * Doğrudan odaklı sayfa stepper'ı, hızlı sayfa atlama hapları, ilerleme ve bitiş tahmini.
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

  const deleteBook = useDeleteBook();
  const record = useRecordReading();

  const [targetPage, setTargetPage] = useState(
    Math.min(currentBook.currentPage + 10, currentBook.totalPages)
  );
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

  const readPages = targetPage - currentBook.currentPage;
  const isFinishing = targetPage === currentBook.totalPages;

  const handleSaveProgress = () => {
    setAddError(null);
    if (readPages <= 0) return;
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
          onClose();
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
      {/* Üst başlık: Kapak, kitap adı, yazar, düzenle ikonu, kapat ikonu */}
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

      {/* İlerleme özeti kartı */}
      <View style={styles.progressBox}>
        <View style={styles.progressRow}>
          <Text style={styles.pagesNumbers}>
            <Text style={styles.currentPageText}>{currentBook.currentPage}</Text>
            <Text style={styles.totalPagesText}> / {currentBook.totalPages} sayfa</Text>
          </Text>
          <View style={styles.percentBadge}>
            <Text style={styles.percentText}>%{percent}</Text>
          </View>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${percent}%` }]} />
        </View>
        <Text style={styles.estimateText}>{detailText}</Text>
      </View>

      {/* Hızlı İlerleme Güncelleme Bölümü */}
      <View style={styles.updateCard}>
        <View style={styles.updateCardHeader}>
          <Text style={styles.updateCardTitle}>Kaldığın Sayfayı Güncelle</Text>
          {readPages > 0 ? (
            <View style={styles.diffBadge}>
              <Text style={styles.diffBadgeText}>+{readPages} sayfa</Text>
            </View>
          ) : null}
        </View>

        {/* Stepper Kontrolü */}
        <View style={styles.stepperContainer}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="1 sayfa azalt"
            disabled={targetPage <= currentBook.currentPage || record.isPending}
            onPress={() => setTargetPage(p => Math.max(currentBook.currentPage, p - 1))}
            style={({ pressed }) => [
              styles.stepBtn,
              (targetPage <= currentBook.currentPage || record.isPending) && styles.stepBtnDisabled,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name="remove"
              size={22}
              color={targetPage <= currentBook.currentPage ? mobileTheme.colors.textMuted : mobileTheme.colors.text}
            />
          </Pressable>

          <View style={styles.stepCenter}>
            <Text style={styles.targetPageText}>{targetPage}</Text>
            <Text style={styles.targetTotalText}>/ {currentBook.totalPages} sayfa</Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="1 sayfa artır"
            disabled={targetPage >= currentBook.totalPages || record.isPending}
            onPress={() => setTargetPage(p => Math.min(currentBook.totalPages, p + 1))}
            style={({ pressed }) => [
              styles.stepBtn,
              (targetPage >= currentBook.totalPages || record.isPending) && styles.stepBtnDisabled,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name="add"
              size={22}
              color={targetPage >= currentBook.totalPages ? mobileTheme.colors.textMuted : mobileTheme.colors.text}
            />
          </Pressable>
        </View>

        {/* Hızlı Atlama Çipleri */}
        <View style={styles.chipsRow}>
          {[5, 10, 20, 50]
            .filter(jump => currentBook.currentPage + jump <= currentBook.totalPages)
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

        {/* Kaydet Eylem Butonu */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isFinishing ? "Kitabı bitir ve kaydet" : "İlerlemeyi kaydet"}
          disabled={record.isPending || readPages <= 0}
          onPress={handleSaveProgress}
          style={({ pressed }) => [
            styles.saveProgressBtn,
            (record.isPending || readPages <= 0) && styles.btnDisabled,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name={isFinishing ? "ribbon-outline" : "checkmark-circle-outline"}
            size={20}
            color={mobileTheme.colors.onPrimary}
          />
          <Text style={styles.saveProgressText}>
            {record.isPending
              ? "Kaydediliyor…"
              : isFinishing
                ? "Kitabı Bitirdim 🎉"
                : readPages > 0
                  ? `+${readPages} Sayfa Kaydet`
                  : "Sayfa Seçin"}
          </Text>
        </Pressable>
      </View>

      {/* Kitabı sil eylemi */}
      <View style={styles.deleteSection}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Kitabı sil"
          onPress={() => onChangeMode("confirmDelete")}
          style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}
        >
          <Ionicons name="trash-outline" size={18} color={mobileTheme.colors.danger} />
          <Text style={styles.deleteButtonText}>Kitabı kütüphaneden sil</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  content: {
    gap: 16,
    paddingTop: 4,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
  },
  metaInfo: {
    flex: 1,
    paddingTop: 4,
    gap: 4,
  },
  bookTitle: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  bookAuthor: {
    ...mobileTheme.type.body,
    fontSize: 14,
    color: mobileTheme.colors.textSecondary,
  },
  headerIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  progressBox: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 8,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pagesNumbers: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
  },
  currentPageText: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  totalPagesText: {
    fontSize: 14,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  percentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  percentText: {
    ...mobileTheme.type.caption,
    fontSize: 13,
    fontWeight: "700",
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
  },
  track: {
    height: 8,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.border,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primary,
  },
  estimateText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    lineHeight: 16,
    color: mobileTheme.colors.textSecondary,
  },
  updateCard: {
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 14,
    ...mobileTheme.shadow.card,
  },
  updateCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  updateCardTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 15,
    color: mobileTheme.colors.text,
  },
  diffBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  diffBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primaryDeep,
  },
  stepperContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.lg,
    padding: 8,
  },
  stepBtn: {
    width: 48,
    height: 48,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  stepBtnDisabled: {
    opacity: 0.4,
  },
  stepCenter: {
    alignItems: "center",
    gap: 2,
  },
  targetPageText: {
    fontSize: 26,
    lineHeight: 30,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  targetTotalText: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  chipsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  quickChip: {
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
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
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  quickChipTextSelected: {
    color: mobileTheme.colors.primaryDeep,
    fontWeight: "700",
  },
  saveProgressBtn: {
    minHeight: 50,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 4,
  },
  saveProgressText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 15,
    color: mobileTheme.colors.onPrimary,
  },
  btnDisabled: {
    opacity: 0.45,
  },
  deleteSection: {
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
    paddingTop: 8,
    alignItems: "center",
  },
  deleteButton: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 16,
  },
  deleteButtonText: {
    ...mobileTheme.type.body,
    fontSize: 13,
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
