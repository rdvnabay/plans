import { useState } from "react";
import { Text, View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { addDaysToKey, formatDuration, fromDateKey, toDateKey } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { PropertyPill } from "@/components/ui/PropertyPill";
import { getMutationError } from "@/components/ui/QueryState";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import { formatLogDate } from "@/features/modules/shared";
import { useRecordReading } from "@/features/library/api";
import type { PlanPrefill } from "@/features/plan/planKinds";
import { mobileTheme, themedStyles } from "@/theme";

const PAGE_JUMPS = [10, 20, 50] as const;

type ProgressFormProps = {
  book: BookDetailDto;
  /** Plandan açıldıysa sayfa hedefi ve süre plandan gelir; kayıt plana bağlanır. */
  plan?: PlanPrefill;
  onSaved: (message: string) => void;
};

/** Okunan sayfa "kaçıncı sayfadasın?" diye girilir; okunan miktar ve yüzde anında görünür. */
export function ProgressForm({ book, plan, onSaved }: ProgressFormProps) {
  const record = useRecordReading();
  const todayKey = toDateKey(new Date());
  const firstPage = Math.min(book.currentPage + 1, book.totalPages);
  const plannedPages = plan?.target?.unit === "pages" ? plan.target.value : 10;
  const [page, setPage] = useState(Math.min(book.currentPage + plannedPages, book.totalPages));
  const [minutes, setMinutes] = useState(plan?.minutes ?? 0);
  const [dateKey, setDateKey] = useState(todayKey);
  const [expanded, setExpanded] = useState<"date" | "duration" | null>(null);
  const [status, setStatus] = useState<Status>(null);
  const read = page - book.currentPage;
  const finishing = page === book.totalPages;
  const presets = [...new Set([...PAGE_JUMPS.map(jump => book.currentPage + jump).filter(value => value < book.totalPages), book.totalPages])];

  const toggle = (section: "date" | "duration") => setExpanded(current => (current === section ? null : section));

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
          sessionDate: (dateKey === todayKey ? new Date() : fromDateKey(dateKey)).toISOString(),
          ...(plan ? { planBlockId: plan.blockId } : {}),
        },
      },
      {
        onSuccess: () => onSaved(finishing ? `Tebrikler, “${book.title}” bitti!` : `+${read} sayfa kaydedildi; ${page}. sayfadasın.`),
        onError: error => setStatus({ tone: "error", text: getMutationError(error, "Okuma kaydedilemedi.") }),
      }
    );
  };

  return (
    <View style={styles.form}>
      <NumberStepper
        label="Kaçıncı sayfadasın?"
        value={page}
        onChange={setPage}
        min={firstPage}
        max={book.totalPages}
        unit={`/ ${book.totalPages}`}
        presets={presets}
        presetLabel={preset => (preset === book.totalPages ? "Bitirdim" : `+${preset - book.currentPage}`)}
        hint={`+${read} sayfa · %${Math.round((page / book.totalPages) * 100)}${finishing ? " · kitap bitiyor" : ""}`}
      />

      <View style={styles.pills}>
        <PropertyPill icon="calendar-outline" label="Tarih" value={formatLogDate(dateKey, todayKey)} expanded={expanded === "date"} onPress={() => toggle("date")} />
        <PropertyPill
          icon="time-outline"
          label="Süre"
          value={minutes ? formatDuration(minutes) : "Süre ekle"}
          expanded={expanded === "duration"}
          empty={minutes === 0}
          onPress={() => toggle("duration")}
        />
      </View>
      {expanded === "date" ? (
        <View style={styles.chips}>
          <Chip label="Bugün" selected={dateKey === todayKey} onPress={() => setDateKey(todayKey)} />
          <Chip label="Dün" selected={dateKey === addDaysToKey(todayKey, -1)} onPress={() => setDateKey(addDaysToKey(todayKey, -1))} />
          <Chip label="2 gün önce" selected={dateKey === addDaysToKey(todayKey, -2)} onPress={() => setDateKey(addDaysToKey(todayKey, -2))} />
        </View>
      ) : null}
      {expanded === "duration" ? (
        <NumberStepper label="Okuma süresi" unit="dk" value={minutes} onChange={setMinutes} step={5} max={600} presets={[15, 30, 45, 60]} />
      ) : null}

      <StatusMessage status={status} />
      <Button label={finishing ? "Kitabı bitirdim" : "Kaydet"} loading={record.isPending} onPress={save} />
      <Text style={styles.muted}>
        Son kayıt: {book.currentPage}. sayfa
      </Text>
    </View>
  );
}

const styles = themedStyles(() => ({
  form: { gap: 16 },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, textAlign: "center" },
}));
