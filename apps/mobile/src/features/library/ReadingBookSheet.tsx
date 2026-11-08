import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { AccessibilityInfo, Pressable, Text, TextInput, View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { getMutationError } from "@/components/ui/QueryState";
import { Sheet } from "@/components/ui/Sheet";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import type { UndoToastState } from "@/components/ui/UndoToast";
import { useDeleteBook, useLibrarySummary, useRecordReading } from "@/features/library/api";
import { EditBookForm } from "@/features/library/EditBookForm";
import { mobileTheme, themedStyles } from "@/theme";

type ReadingBookSheetProps = {
  book: BookDetailDto | null;
  onClose: () => void;
  showToast: (toast: NonNullable<UndoToastState>) => void;
};

type SheetMode = "detail" | "edit" | "confirmDelete";

/**
 * Minimalist ve modern kitap ilerleme güncelleme paneli:
 * Gereksiz kutulardan arındırılmış, doğrudan sayfa girişine odaklanan pürüzsüz arayüz.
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

  const initialPage = Math.min(currentBook.currentPage + 10, currentBook.totalPages);
  const [targetPage, setTargetPage] = useState(initialPage);
  const [inputVal, setInputVal] = useState(String(initialPage));
  const [addError, setAddError] = useState<Status>(null);

  const updatePage = (newPage: number) => {
    const clamped = Math.max(0, Math.min(currentBook.totalPages, newPage));
    setTargetPage(clamped);
    setInputVal(String(clamped));
  };

  const handleInputChange = (text: string) => {
    const clean = text.replace(/[^0-9]/g, "");
    setInputVal(clean);
    const num = Number.parseInt(clean, 10);
    if (!Number.isNaN(num)) {
      setTargetPage(Math.min(currentBook.totalPages, num));
    }
  };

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
            Kitabı Sil
          </Text>
          <IconButton icon="close" label="Geri dön" variant="plain" onPress={() => onChangeMode("detail")} />
        </View>
        <Text style={styles.warningText}>“{currentBook.title}” ve tüm okuma kayıtları kalıcı olarak silinecek.</Text>
        {deleteBook.error ? (
          <StatusMessage status={{ tone: "error", text: getMutationError(deleteBook.error, "Kitap silinemedi.") }} />
        ) : null}
        <View style={styles.confirmButtons}>
          <Button
            label="Kitabı Kalıcı Olarak Sil"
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
      </View>
    );
  }

  const readPages = targetPage - currentBook.currentPage;
  const isFinishing = targetPage === currentBook.totalPages;
  const percent = Math.min(100, Math.max(0, Math.round((targetPage / Math.max(currentBook.totalPages, 1)) * 100)));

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
      {/* 1. Sade Başlık Satırı */}
      <View style={styles.headerRow}>
        <View style={styles.titleArea}>
          <Text numberOfLines={1} style={styles.bookTitle}>
            {currentBook.title}
          </Text>
          <Text numberOfLines={1} style={styles.bookAuthor}>
            {currentBook.author || "Yazar belirtilmemiş"}
          </Text>
        </View>
        <View style={styles.headerActions}>
          <IconButton
            icon="create-outline"
            label="Kitap bilgilerini düzenle"
            variant="plain"
            onPress={() => onChangeMode("edit")}
          />
          <IconButton icon="close" label="Kapat" variant="plain" onPress={onClose} />
        </View>
      </View>

      {/* 2. Merkez Sahne: Büyük, Akıcı Sayfa Stepper'ı */}
      <View style={styles.heroStepper}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sayfa azalt"
          disabled={targetPage <= currentBook.currentPage || record.isPending}
          onPress={() => updatePage(targetPage - 1)}
          style={({ pressed }) => [
            styles.roundStepBtn,
            (targetPage <= currentBook.currentPage || record.isPending) && styles.btnDisabled,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name="remove"
            size={22}
            color={targetPage <= currentBook.currentPage ? mobileTheme.colors.textMuted : mobileTheme.colors.text}
          />
        </Pressable>

        <View style={styles.counterCenter}>
          <View style={styles.numberInputRow}>
            <TextInput
              keyboardType="number-pad"
              value={inputVal}
              onChangeText={handleInputChange}
              onBlur={() => {
                if (!inputVal || Number.isNaN(Number(inputVal))) {
                  updatePage(currentBook.currentPage);
                }
              }}
              style={styles.bigNumberInput}
              selectTextOnFocus
              maxLength={5}
            />
            <Text style={styles.slashTotal}>/ {currentBook.totalPages} sf</Text>
          </View>

          {readPages > 0 ? (
            <View style={styles.diffPill}>
              <Text style={styles.diffPillText}>+{readPages} sayfa okunuyor</Text>
            </View>
          ) : (
            <Text style={styles.currentHint}>Kaldığın yerdesin ({currentBook.currentPage}. sf)</Text>
          )}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sayfa artır"
          disabled={targetPage >= currentBook.totalPages || record.isPending}
          onPress={() => updatePage(targetPage + 1)}
          style={({ pressed }) => [
            styles.roundStepBtn,
            (targetPage >= currentBook.totalPages || record.isPending) && styles.btnDisabled,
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

      {/* 3. İnce, Minimal İlerleme Çubuğu */}
      <View style={styles.progressSection}>
        <View style={styles.miniTrack}>
          <View style={[styles.miniFill, { width: `${percent}%` }]} />
        </View>
        <View style={styles.progressMeta}>
          <Text style={styles.progressPercentText}>%{percent} tamamlandı</Text>
          <Text style={styles.remainingText}>{Math.max(0, currentBook.totalPages - targetPage)} sf kaldı</Text>
        </View>
      </View>

      {/* 4. Hızlı Atlama Hapları (Minimal Pills) */}
      <View style={styles.pillsRow}>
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
                onPress={() => updatePage(val)}
                style={({ pressed }) => [
                  styles.quickPill,
                  isSelected && styles.quickPillSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.quickPillText, isSelected && styles.quickPillTextSelected]}>+{jump}</Text>
              </Pressable>
            );
          })}
        {currentBook.currentPage < currentBook.totalPages ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Kitabı bitir"
            disabled={record.isPending}
            onPress={() => updatePage(currentBook.totalPages)}
            style={({ pressed }) => [
              styles.quickPill,
              targetPage === currentBook.totalPages && styles.quickPillSelected,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.quickPillText, targetPage === currentBook.totalPages && styles.quickPillTextSelected]}>
              Bitir
            </Text>
          </Pressable>
        ) : null}
      </View>

      {addError ? <StatusMessage status={addError} /> : null}

      {/* 5. Birincil Aksiyon Butonu */}
      <Button
        label={
          record.isPending
            ? "Kaydediliyor…"
            : isFinishing
              ? "Kitabı Bitirdim 🎉"
              : readPages > 0
                ? `+${readPages} Sayfa Kaydet`
                : "Kaldığın Sayfayı Seç"
        }
        variant="primary"
        disabled={record.isPending || readPages <= 0}
        loading={record.isPending}
        onPress={handleSaveProgress}
      />

      {/* 6. Sade Kütüphaneden Kaldır Eylemi */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Kitabı kütüphaneden sil"
        onPress={() => onChangeMode("confirmDelete")}
        style={({ pressed }) => [styles.minimalDeleteBtn, pressed && styles.pressed]}
      >
        <Ionicons name="trash-outline" size={15} color={mobileTheme.colors.danger} />
        <Text style={styles.minimalDeleteText}>Kitabı sil</Text>
      </Pressable>
    </View>
  );
}

const styles = themedStyles(() => ({
  content: {
    gap: 18,
    paddingTop: 4,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleArea: {
    flex: 1,
    gap: 2,
    marginRight: 8,
  },
  bookTitle: {
    ...mobileTheme.type.heading,
    fontSize: 18,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  bookAuthor: {
    ...mobileTheme.type.caption,
    fontSize: 13,
    color: mobileTheme.colors.textMuted,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  heroStepper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  roundStepBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  counterCenter: {
    alignItems: "center",
    gap: 6,
  },
  numberInputRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
  },
  bigNumberInput: {
    fontSize: 40,
    lineHeight: 46,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
    textAlign: "center",
    minWidth: 80,
    padding: 0,
  },
  slashTotal: {
    fontSize: 15,
    fontWeight: "500",
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  diffPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  diffPillText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.primaryDeep,
  },
  currentHint: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  progressSection: {
    gap: 6,
  },
  miniTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  miniFill: {
    height: "100%",
    borderRadius: 2,
    backgroundColor: mobileTheme.colors.primary,
  },
  progressMeta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  progressPercentText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
  },
  remainingText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  pillsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  quickPill: {
    minHeight: 34,
    paddingHorizontal: 14,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  quickPillSelected: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderColor: mobileTheme.colors.primary,
  },
  quickPillText: {
    ...mobileTheme.type.caption,
    fontSize: 13,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  quickPillTextSelected: {
    color: mobileTheme.colors.primaryDeep,
    fontWeight: "700",
  },
  minimalDeleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
  },
  minimalDeleteText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.danger,
    fontWeight: "500",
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
    fontSize: 18,
    color: mobileTheme.colors.text,
  },
  warningText: {
    ...mobileTheme.type.body,
    color: mobileTheme.colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  confirmButtons: {
    gap: 10,
    marginTop: 8,
  },
  btnDisabled: {
    opacity: 0.35,
  },
  pressed: {
    opacity: 0.75,
  },
}));
