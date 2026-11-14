import { useState } from "react";
import { Text, View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { addDaysToKey, formatDuration, fromDateKey, isCalendarToday, logicalDayKey } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Chip, SegmentedControl } from "@/components/ui/Chip";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { getMutationError } from "@/components/ui/QueryState";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import { BookCover } from "@/features/library/BookCover";
import { useRecordReading } from "@/features/library/api";
import type { PlanPrefill } from "@/features/plan";
import { mobileTheme, themedStyles } from "@/theme";

const PAGE_JUMPS = [10, 20, 50] as const;
const DURATIONS = [15, 30, 45, 60] as const;

type ProgressFormProps = {
  book: BookDetailDto;
  /** Plandan açıldıysa sayfa hedefi ve süre plandan gelir; kayıt plana bağlanır. */
  plan?: PlanPrefill;
  onSaved: (message: string) => void;
};

/**
 * Okuma kaydı tek ekranda, yukarıdan aşağı üç soru: kaçıncı sayfadasın, ne zaman, ne kadar sürdü.
 * Gizli açılır alan yok; tarih ve süre tek dokunuşla seçilir, süre isteğe bağlıdır.
 */
export function ProgressForm({ book, plan, onSaved }: ProgressFormProps) {
  const record = useRecordReading();
  const todayKey = logicalDayKey(new Date());
  const firstPage = Math.min(book.currentPage + 1, book.totalPages);
  const plannedPages = plan?.target?.unit === "pages" ? plan.target.value : 10;
  const [page, setPage] = useState(Math.min(book.currentPage + plannedPages, book.totalPages));
  const [minutes, setMinutes] = useState(plan?.minutes ?? 0);
  const [dateKey, setDateKey] = useState(todayKey);
  const [status, setStatus] = useState<Status>(null);
  const read = page - book.currentPage;
  const finishing = page === book.totalPages;
  const presets = [
    ...new Set([
      ...PAGE_JUMPS.map(jump => book.currentPage + jump).filter(value => value < book.totalPages),
      book.totalPages,
    ]),
  ];
  const currentPercent = Math.round((book.currentPage / book.totalPages) * 100);
  // Plandan gelen süre hazır seçeneklerde yoksa o da seçenek olarak gösterilir.
  const durations = [...new Set([...DURATIONS, ...(minutes ? [minutes] : [])])].sort((a, b) => a - b);
  const dates = [
    { value: todayKey, label: "Bugün" },
    { value: addDaysToKey(todayKey, -1), label: "Dün" },
    { value: addDaysToKey(todayKey, -2), label: "2 gün önce" },
  ];

  const save = () => {
    setStatus(null);
    record.mutate(
      {
        bookId: book.id,
        payload: {
          newCurrentPage: page,
          startPage: book.currentPage,
          endPage: page,
          durationMinutes: minutes,
          sessionDate: (isCalendarToday(dateKey) ? new Date() : fromDateKey(dateKey)).toISOString(),
          ...(plan ? { planBlockId: plan.blockId } : {}),
        },
      },
      {
        onSuccess: () =>
          onSaved(finishing ? `Tebrikler, “${book.title}” bitti!` : `+${read} sayfa kaydedildi; ${page}. sayfadasın.`),
        onError: error => setStatus({ tone: "error", text: getMutationError(error, "Okuma kaydedilemedi.") }),
      }
    );
  };

  return (
    <View style={styles.form}>
      {/* Nerede kaldığın formun başında: eskiden düğmenin altında küçük yazıyla kalıyordu. */}
      <View
        style={styles.context}
        accessible
        accessibilityLabel={`Son kaydın ${book.currentPage}. sayfa, yüzde ${currentPercent}. ${book.totalPages - book.currentPage} sayfa kaldı.`}
      >
        <BookCover title={book.title} size="sm" />
        <View style={styles.contextCopy}>
          {book.author ? (
            <Text numberOfLines={1} style={styles.author}>
              {book.author}
            </Text>
          ) : null}
          <Text style={styles.contextText}>
            Son kaydın <Text style={styles.strong}>{book.currentPage}. sayfa</Text> · %{currentPercent}
          </Text>
          <Text style={styles.contextMuted}>{book.totalPages - book.currentPage} sayfa kaldı</Text>
        </View>
      </View>

      <NumberStepper
        label="Şimdi kaçıncı sayfadasın?"
        value={page}
        onChange={setPage}
        min={firstPage}
        max={book.totalPages}
        unit={`/ ${book.totalPages}`}
        presets={presets}
        presetLabel={preset => (preset === book.totalPages ? "Bitirdim" : `+${preset - book.currentPage}`)}
        hint={`+${read} sayfa · %${Math.round((page / book.totalPages) * 100)}${finishing ? " · kitap bitiyor" : ""}`}
      />

      <View style={styles.field}>
        <Text style={styles.label}>Ne zaman okudun?</Text>
        <SegmentedControl options={dates} value={dateKey} onChange={setDateKey} />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>
          Ne kadar sürdü? <Text style={styles.optional}>(isteğe bağlı)</Text>
        </Text>
        <View style={styles.chips}>
          <Chip label="Belirtme" selected={minutes === 0} onPress={() => setMinutes(0)} />
          {durations.map(value => (
            <Chip
              key={value}
              label={formatDuration(value)}
              selected={minutes === value}
              onPress={() => setMinutes(value)}
            />
          ))}
        </View>
      </View>

      <StatusMessage status={status} />
      <Button label={finishing ? "Kitabı bitirdim" : "Kaydet"} loading={record.isPending} onPress={save} />
    </View>
  );
}

const styles = themedStyles(() => ({
  form: { gap: 20 },
  context: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  contextCopy: { flex: 1, gap: 2 },
  author: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  contextText: { ...mobileTheme.type.body, color: mobileTheme.colors.text },
  strong: { ...mobileTheme.type.bodyStrong, fontVariant: ["tabular-nums"] },
  contextMuted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  field: { gap: 8 },
  label: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  optional: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
}));
