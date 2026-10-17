import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  addDaysToKey,
  estimateDaysToFinish,
  fromDateKey,
  getJuzProgress,
  getJuzRange,
  getPagesRead,
  QURAN_TOTAL_PAGES,
  toDateKey,
} from "@personalhub/shared";
import { MonthlyCalendar } from "@/components/MonthlyCalendar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getMutationError, QueryState } from "@/components/ui/QueryState";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatRow, StatTile } from "@/components/ui/StatTile";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import {
  useDeleteQuranReading,
  useQuranProgress,
  useQuranReadings,
  useQuranStart,
  useRecordQuranReading,
} from "@/features/islam/quranApi";
import { formatDayTitle, monthRange } from "@/features/modules/shared";
import { mobileTheme } from "@/theme";

/** Kur'an hatim takibi: genel durum, şu anki cüz, günlük sayfa kaydı, cüz haritası ve okuma takvimi. */
export function QuranSection() {
  const todayKey = toDateKey(new Date());
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const month = (() => {
    const date = fromDateKey(selectedDate);
    return new Date(date.getFullYear(), date.getMonth(), 1, 12);
  })();
  const { from, to } = monthRange(month);
  const progress = useQuranProgress();
  const monthReadings = useQuranReadings(from, to);
  const recentReadings = useQuranReadings(addDaysToKey(todayKey, -29), todayKey);

  return (
    <QueryState query={progress} loadingText="Hatim bilgilerin yükleniyor…" errorFallback="Hatim ilerlemesi alınamadı.">
      {data => {
        const lastPage = data.lastPage;
        const completedJuz = new Set(data.completedJuzNumbers);
        const currentJuz = data.currentJuzNumber;
        const currentRange = getJuzRange(currentJuz);
        const estimate = estimateDaysToFinish(recentReadings.data ?? [], lastPage, todayKey);
        const monthEntries = monthReadings.data ?? [];
        const calendarValues = Object.fromEntries(
          monthEntries.map(entry => [entry.date.slice(0, 10), getPagesRead(entry)])
        );
        const selectedEntry = monthEntries.find(entry => entry.date.slice(0, 10) === selectedDate);

        return (
          <>
            <Card>
              <View style={styles.overview}>
                <Text style={styles.bigNumber}>%{Math.round((lastPage / QURAN_TOTAL_PAGES) * 100)}</Text>
                <View style={styles.overviewCopy}>
                  <Text style={styles.overviewTitle}>{completedJuz.size} / 30 cüz</Text>
                  <Text style={styles.muted}>
                    {data.currentKhatmNumber}. hatim · {data.completedKhatms} hatim tamamlandı
                  </Text>
                </View>
              </View>
              <ProgressBar
                value={lastPage / QURAN_TOTAL_PAGES}
                label={`Hatmin yüzde ${Math.round((lastPage / QURAN_TOTAL_PAGES) * 100)}'i tamamlandı`}
              />
              <StatRow>
                <StatTile label="Bu hatimde" value={`${lastPage} / ${QURAN_TOTAL_PAGES}`} />
                <StatTile label="Tahmini bitiş" value={estimate !== null ? `${estimate} gün` : "—"} />
              </StatRow>
            </Card>

            <Card style={styles.currentCard}>
              <Text style={styles.eyebrow}>ŞU AN OKUDUĞUN</Text>
              <Text style={styles.currentTitle}>
                {currentJuz > 0 && currentRange ? `${currentJuz}. Cüz` : "Okumaya başla"}
              </Text>
              {currentJuz > 0 && currentRange ? (
                <>
                  <Text style={styles.muted}>
                    Sayfa {currentRange.start} – {currentRange.end} · %
                    {Math.round(getJuzProgress(currentJuz, lastPage) * 100)}
                  </Text>
                  <ProgressBar
                    value={getJuzProgress(currentJuz, lastPage)}
                    color={mobileTheme.colors.accent}
                    label={`${currentJuz}. cüz ilerlemesi`}
                  />
                </>
              ) : (
                <Text style={styles.muted}>İlk sayfa ilerlemeni aşağıdan kaydet.</Text>
              )}
            </Card>

            <ReadingForm
              key={`${selectedDate}-${selectedEntry?.lastPage ?? "new"}`}
              date={selectedDate}
              todayKey={todayKey}
              onChangeDate={setSelectedDate}
              entry={selectedEntry}
              currentJuzEnd={currentRange && currentRange.end > lastPage ? currentRange.end : undefined}
            />

            <SectionHeader title="Okuma takvimi" />
            <MonthlyCalendar
              month={month}
              values={calendarValues}
              selectedDate={selectedDate}
              onSelect={date => date <= todayKey && setSelectedDate(date)}
              onMonthChange={next => setSelectedDate(toDateKey(next) > todayKey ? todayKey : toDateKey(next))}
              valueLabel="sayfa"
            />
            <Text style={styles.muted}>Bir güne dokununca o günün kaydı yukarıda açılır.</Text>
          </>
        );
      }}
    </QueryState>
  );
}

type ReadingFormProps = {
  date: string;
  todayKey: string;
  onChangeDate: (date: string) => void;
  entry?: { id: string; startPage: number; lastPage: number };
  /** Şu anki cüzün son sayfası (cüzü bitir kısayolu için). */
  currentJuzEnd?: number;
};

function ReadingForm({ date, todayKey, onChangeDate, entry, currentJuzEnd }: ReadingFormProps) {
  const start = useQuranStart(date);
  const record = useRecordQuranReading();
  const remove = useDeleteQuranReading();
  const startPage = entry?.startPage ?? start.data?.startPage ?? 0;
  const minPage = Math.min(QURAN_TOTAL_PAGES, startPage + 1);
  // Kullanıcı seçene kadar öneri: başlangıçtan 5 sayfa sonrası (başlangıç sayfası yüklendikten sonra hesaplanır).
  const [lastPage, setLastPage] = useState<number | null>(entry?.lastPage ?? null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const page = Math.max(minPage, lastPage ?? Math.min(QURAN_TOTAL_PAGES, startPage + 5));
  const presets = [1, 5, 10, 20].map(step => startPage + step).filter(value => value <= QURAN_TOTAL_PAGES);
  const isToday = date === todayKey;

  const save = (target = page) => {
    setStatus(null);
    record.mutate(
      { date, lastPage: target },
      {
        onSuccess: () =>
          setStatus({
            tone: "success",
            text: `${target}. sayfaya kadar kaydedildi (+${Math.max(0, target - startPage)} sayfa).`,
          }),
        onError: error =>
          setStatus({ tone: "error", text: getMutationError(error, "Sayfa ilerlemesi kaydedilemedi.") }),
      }
    );
  };

  return (
    <Card>
      <View style={styles.dayNav}>
        <IconButton
          icon="chevron-back"
          label="Önceki gün"
          variant="plain"
          onPress={() => onChangeDate(addDaysToKey(date, -1))}
        />
        <View style={styles.dayTitleBox}>
          <Text style={[styles.dayTitle, !isToday && styles.capitalize]}>
            {isToday ? "Bugünkü okuma" : formatDayTitle(date)}
          </Text>
          {!isToday ? <Chip label="Bugüne dön" onPress={() => onChangeDate(todayKey)} /> : null}
        </View>
        <IconButton
          icon="chevron-forward"
          label="Sonraki gün"
          variant="plain"
          disabled={isToday}
          onPress={() => onChangeDate(addDaysToKey(date, 1))}
        />
      </View>

      {start.isPending && !entry ? (
        <Text style={styles.muted}>Başlangıç sayfası hesaplanıyor…</Text>
      ) : start.isError && !entry ? (
        <StatusMessage
          status={{ tone: "error", text: getMutationError(start.error, "Önceki sayfa bilgisi alınamadı.") }}
        />
      ) : minPage > QURAN_TOTAL_PAGES || startPage >= QURAN_TOTAL_PAGES ? (
        <Text style={styles.muted}>Bu hatim tamamlandı. Bir sonraki günden yeni hatme başlanır.</Text>
      ) : (
        <>
          <Text style={styles.muted}>
            {startPage === 0 ? "Okumaya 1. sayfadan başlanır." : `Okumaya ${startPage + 1}. sayfadan devam edilir.`}
          </Text>
          <NumberStepper
            label="Son okunan sayfa"
            value={page}
            onChange={setLastPage}
            min={minPage}
            max={QURAN_TOTAL_PAGES}
            presets={presets}
            format={value => `${value}`}
          />
          <Text style={styles.summary} accessibilityLiveRegion="polite">
            Bu kayıtta {Math.max(0, page - startPage)} sayfa
          </Text>
          <StatusMessage status={status} />
          <Button
            label={entry ? "Kaydı güncelle" : "İlerlemeyi kaydet"}
            loading={record.isPending}
            onPress={() => save()}
          />
          {currentJuzEnd && isToday ? (
            <Button
              label={`Cüzü bitirdim (${currentJuzEnd}. sayfa)`}
              variant="secondary"
              disabled={record.isPending}
              onPress={() => {
                setLastPage(currentJuzEnd);
                save(currentJuzEnd);
              }}
            />
          ) : null}
          {entry ? (
            confirmDelete ? (
              <View style={styles.confirmRow}>
                <Text style={styles.confirmText}>Bu günün kaydı silinsin mi?</Text>
                <Button label="Vazgeç" variant="secondary" block={false} onPress={() => setConfirmDelete(false)} />
                <Button
                  label="Sil"
                  variant="danger"
                  block={false}
                  loading={remove.isPending}
                  onPress={() =>
                    remove.mutate(entry.id, {
                      onSuccess: () => setStatus({ tone: "success", text: "Günün kaydı silindi." }),
                      onError: error =>
                        setStatus({ tone: "error", text: getMutationError(error, "Kayıt silinemedi.") }),
                      onSettled: () => setConfirmDelete(false),
                    })
                  }
                />
              </View>
            ) : (
              <Button label="Günün kaydını sil" variant="danger" onPress={() => setConfirmDelete(true)} />
            )
          ) : null}
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  overview: { flexDirection: "row", alignItems: "center", gap: 16 },
  bigNumber: { ...mobileTheme.type.display, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  overviewCopy: { flex: 1, gap: 2 },
  overviewTitle: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  currentCard: { backgroundColor: mobileTheme.colors.accentSoft, borderColor: mobileTheme.colors.accent },
  eyebrow: { ...mobileTheme.type.caption, color: mobileTheme.colors.primaryDeep, letterSpacing: 1 },
  currentTitle: { ...mobileTheme.type.title, color: mobileTheme.colors.text },
  dayNav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginHorizontal: -8 },
  dayTitleBox: { flex: 1, alignItems: "center", gap: 6 },
  dayTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
    textAlign: "center",
  },
  capitalize: { textTransform: "capitalize" },
  summary: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, textAlign: "center" },
  confirmRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  confirmText: { flex: 1, ...mobileTheme.type.label, color: mobileTheme.colors.text },
});
