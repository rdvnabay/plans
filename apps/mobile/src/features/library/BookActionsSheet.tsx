import { useState } from "react";
import { AccessibilityInfo, Text, View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { Button } from "@/components/ui/Button";
import { getMutationError } from "@/components/ui/QueryState";
import { Sheet } from "@/components/ui/Sheet";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { type UndoToastState } from "@/components/ui/UndoToast";
import { BOOK_STATUS, useChangeBookStatus, useDeleteBook } from "@/features/library/api";
import { BookActionRow, BookSummaryHeader } from "@/features/library/BookActionRow";
import { EditBookForm } from "@/features/library/EditBookForm";
import { mobileTheme, themedStyles } from "@/theme";

type BookActionsSheetProps = {
  book: BookDetailDto | null;
  onClose: () => void;
  onUpdateProgress: (book: BookDetailDto) => void;
  showToast: (toast: NonNullable<UndoToastState>) => void;
};

type Mode = "actions" | "edit" | "confirmDelete";

/**
 * Kitap satırındaki 3 nokta düğmesinden açılan minimalist işlem paneli:
 * Sade eylem listesi, hızlı durum geçişleri ve doğrudan yönetim.
 */
export function BookActionsSheet({ book, onClose, onUpdateProgress, showToast }: BookActionsSheetProps) {
  const [mode, setMode] = useState<Mode>("actions");
  const close = () => {
    setMode("actions");
    onClose();
  };
  const title =
    mode === "edit" ? "Kitap Bilgilerini Düzenle" : mode === "confirmDelete" ? "Kitabı Sil" : "Kitap İşlemleri";

  return (
    <Sheet visible={book !== null} title={title} onClose={close}>
      {book ? (
        <BookActionsBody
          key={book.id}
          book={book}
          mode={mode}
          onChangeMode={setMode}
          onClose={close}
          onUpdateProgress={onUpdateProgress}
          showToast={showToast}
        />
      ) : null}
    </Sheet>
  );
}

function BookActionsBody({
  book,
  mode,
  onChangeMode,
  onClose,
  onUpdateProgress,
  showToast,
}: {
  book: BookDetailDto;
  mode: Mode;
  onChangeMode: (mode: Mode) => void;
  onClose: () => void;
  onUpdateProgress: (book: BookDetailDto) => void;
  showToast: (toast: NonNullable<UndoToastState>) => void;
}) {
  const changeStatus = useChangeBookStatus();
  const deleteBook = useDeleteBook();
  const busy = changeStatus.isPending || deleteBook.isPending;
  const error = changeStatus.error ?? deleteBook.error;

  if (mode === "edit") {
    return (
      <EditBookForm
        book={book}
        onCancel={() => onChangeMode("actions")}
        onSaved={updated => {
          onClose();
          showToast({ id: `edit-${updated.id}`, message: `“${updated.title}” bilgileri güncellendi.` });
        }}
      />
    );
  }

  if (mode === "confirmDelete") {
    return (
      <View style={styles.confirmContainer}>
        <BookSummaryHeader book={book} />
        <Text style={styles.warningText}>“{book.title}” ve tüm okuma kayıtları kalıcı olarak silinecek.</Text>
        {error ? (
          <StatusMessage status={{ tone: "error", text: getMutationError(error, "Kitap silinemedi.") }} />
        ) : null}
        <View style={styles.confirmButtons}>
          <Button
            label="Kitabı Kalıcı Olarak Sil"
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
            onPress={() => onChangeMode("actions")}
          />
        </View>
      </View>
    );
  }

  const isReading = book.status === BOOK_STATUS.reading;
  const isPlanned = book.status === BOOK_STATUS.planned;
  const isPaused = book.status === BOOK_STATUS.paused;
  const isDone = book.status === BOOK_STATUS.done;

  const moveStatus = (status: number, message: string, currentPage?: number) => {
    const previousStatus = book.status;
    const previousPage = book.currentPage;
    changeStatus.mutate(
      { book, status, ...(currentPage !== undefined ? { currentPage } : {}) },
      {
        onSuccess: () => {
          onClose();
          showToast({
            id: `status-${book.id}-${status}`,
            message,
            onUndo: () => changeStatus.mutate({ book, status: previousStatus, currentPage: previousPage }),
          });
        },
      }
    );
  };

  return (
    <View style={styles.body}>
      {/* Kitap Özet Başlığı */}
      <BookSummaryHeader book={book} />

      {/* Minimal Tek Satırlık Eylemler Listesi */}
      <View style={styles.actionList}>
        {isReading ? (
          <BookActionRow
            icon="bookmark-outline"
            title="Kaldığın Sayfayı Güncelle"
            disabled={busy}
            onPress={() => {
              onClose();
              onUpdateProgress(book);
            }}
          />
        ) : null}

        {isPlanned || isPaused ? (
          <BookActionRow
            icon="play-outline"
            title={isPaused ? "Okumaya Devam Et" : "Okumaya Başla"}
            disabled={busy}
            onPress={() => moveStatus(BOOK_STATUS.reading, `“${book.title}” okunuyor; iyi okumalar.`)}
          />
        ) : null}

        {isDone ? (
          <BookActionRow
            icon="refresh-outline"
            title="Yeniden Okumaya Başla"
            disabled={busy}
            onPress={() => moveStatus(BOOK_STATUS.reading, `“${book.title}” yeniden okunuyor; iyi okumalar.`, 0)}
          />
        ) : null}

        <BookActionRow
          icon="create-outline"
          title="Kitap Bilgilerini Düzenle"
          disabled={busy}
          onPress={() => {
            onChangeMode("edit");
            AccessibilityInfo.announceForAccessibility("Kitap bilgileri düzenleniyor");
          }}
        />

        {!isDone ? (
          <BookActionRow
            icon="checkmark-circle-outline"
            title="Tamamlandı Olarak İşaretle"
            disabled={busy}
            onPress={() => moveStatus(BOOK_STATUS.done, `“${book.title}” tamamlandı olarak işaretlendi.`)}
          />
        ) : null}

        {isReading ? (
          <BookActionRow
            icon="pause-circle-outline"
            title="Okumaya Ara Ver"
            disabled={busy}
            onPress={() =>
              moveStatus(BOOK_STATUS.paused, `“${book.title}” ara verildi; istediğinde devam edebilirsin.`)
            }
          />
        ) : null}

        {!isPlanned ? (
          <BookActionRow
            icon="time-outline"
            title="Okunacaklara Taşı"
            disabled={busy}
            onPress={() =>
              moveStatus(
                BOOK_STATUS.planned,
                `“${book.title}” okunacaklar rafına taşındı.`,
                isDone ? 0 : book.currentPage
              )
            }
          />
        ) : null}

        <BookActionRow
          icon="trash-outline"
          title="Kitabı Kütüphaneden Sil"
          danger
          disabled={busy}
          onPress={() => {
            onChangeMode("confirmDelete");
            AccessibilityInfo.announceForAccessibility(`${book.title} silme onayı`);
          }}
        />
      </View>

      {error ? (
        <StatusMessage status={{ tone: "error", text: getMutationError(error, "İşlem tamamlanamadı.") }} />
      ) : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  body: {
    gap: 16,
    paddingTop: 4,
  },
  actionList: {
    gap: 2,
  },
  confirmContainer: {
    gap: 16,
  },
  warningText: {
    ...mobileTheme.type.body,
    fontSize: 14,
    lineHeight: 20,
    color: mobileTheme.colors.textSecondary,
  },
  confirmButtons: {
    gap: 10,
    marginTop: 8,
  },
}));
