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
 * Kitap satırındaki 3 nokta düğmesinden açılan işlem paneli: dışarı dokununca, kapat düğmesiyle veya
 * Android geri hareketiyle hiçbir işlem yapmaya zorlamadan kapanır; düzenleme ve silme onayı aynı panel içinde açılır.
 */
export function BookActionsSheet({ book, onClose, onUpdateProgress, showToast }: BookActionsSheetProps) {
  const [mode, setMode] = useState<Mode>("actions");
  const close = () => {
    setMode("actions");
    onClose();
  };
  const title = mode === "edit" ? "Kitabı düzenle" : mode === "confirmDelete" ? "Kitabı sil" : (book?.title ?? "");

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
      <View style={styles.body}>
        <BookSummaryHeader book={book} />
        <Text style={styles.warning}>
          “{book.title}” ve bu kitaba ait okuma kayıtları silinecek. Bu işlem geri alınamaz.
        </Text>
        {error ? (
          <StatusMessage status={{ tone: "error", text: getMutationError(error, "Kitap silinemedi.") }} />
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
          onPress={() => onChangeMode("actions")}
        />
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
      <BookSummaryHeader book={book} />
      <View style={styles.group}>
        {isReading ? (
          <BookActionRow
            icon="bookmark-outline"
            title="Kaldığın sayfayı gir"
            subtitle={`Şu an ${book.currentPage}. sayfadasın · %${Math.round(book.progressPercentage)}`}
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
            title={isPaused ? "Okumaya devam et" : "Okumaya başla"}
            subtitle="Kitabı okunanlar rafına alır"
            disabled={busy}
            onPress={() => moveStatus(BOOK_STATUS.reading, `“${book.title}” okunuyor; iyi okumalar.`)}
          />
        ) : null}
        {isDone ? (
          <BookActionRow
            icon="refresh-outline"
            title="Yeniden okumaya başla"
            subtitle="Sayfayı başa alır ve okunanlara taşır"
            disabled={busy}
            onPress={() => moveStatus(BOOK_STATUS.reading, `“${book.title}” yeniden okunuyor; iyi okumalar.`, 0)}
          />
        ) : null}
        <BookActionRow
          icon="create-outline"
          title="Kitap bilgilerini düzenle"
          subtitle="Ad, yazar ve sayfa sayısını değiştir"
          disabled={busy}
          onPress={() => {
            onChangeMode("edit");
            AccessibilityInfo.announceForAccessibility("Kitap bilgileri düzenleniyor");
          }}
        />
      </View>
      <View style={styles.group}>
        {!isDone ? (
          <BookActionRow
            icon="checkmark-circle-outline"
            title="Tamamlandı olarak işaretle"
            subtitle={`${book.totalPages}. sayfaya ulaşıldı olarak kaydeder`}
            disabled={busy}
            onPress={() => moveStatus(BOOK_STATUS.done, `“${book.title}” tamamlandı olarak işaretlendi.`)}
          />
        ) : null}
        {isReading ? (
          <BookActionRow
            icon="pause-circle-outline"
            title="Okumaya ara ver"
            subtitle="İlerleme korunur, istediğin zaman devam edebilirsin"
            disabled={busy}
            onPress={() =>
              moveStatus(BOOK_STATUS.paused, `“${book.title}” ara verildi; istediğinde devam edebilirsin.`)
            }
          />
        ) : null}
        {!isPlanned ? (
          <BookActionRow
            icon="time-outline"
            title="Okunacaklara taşı"
            subtitle="Sonra okumak üzere okunacaklar rafına alır"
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
      </View>
      <View style={styles.group}>
        <BookActionRow
          icon="trash-outline"
          title="Kitabı sil"
          subtitle="Kitabı ve okuma kayıtlarını kaldırır"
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
  body: { gap: 12 },
  group: {
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    overflow: "hidden",
  },
  warning: { ...mobileTheme.type.body, color: mobileTheme.colors.text },
}));
