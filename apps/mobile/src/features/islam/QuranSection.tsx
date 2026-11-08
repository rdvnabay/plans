import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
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
import { WeekBars } from "@/components/WeekBars";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getMutationError, QueryState } from "@/components/ui/QueryState";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import {
  useDeleteQuranReading,
  useQuranProgress,
  useQuranReadings,
  useQuranStart,
  useRecordQuranReading,
} from "@/features/islam/quranApi";
import { weekStartOf, weekTitle } from "@/features/islam/prayerStats";
import { formatDayTitle } from "@/features/modules";
import { mobileTheme, themedStyles } from "@/theme";

/** Kur'an hatim takibi: Hatim & cüz seyri, günlük sayfa kaydı ve haftalık okuma ritmi. */
export function QuranSection() {
  const todayKey = toDateKey(new Date());
  const [selectedDate, setSelectedDate] = useState(todayKey);
  // Hafta seçili günden türetilir: gün değişince hafta da onu izler.
  const weekStart = weekStartOf(selectedDate);
  const thisWeek = weekStartOf(todayKey);
  const progress = useQuranProgress();
  const weekReadings = useQuranReadings(weekStart, addDaysToKey(weekStart, 6));
  const recentReadings = useQuranReadings(addDaysToKey(todayKey, -29), todayKey);

  return (
    <QueryState query={progress} loadingText="Hatim bilgilerin yükleniyor…" errorFallback="Hatim ilerlemesi alınamadı.">
      {data => {
        const lastPage = data.lastPage;
        const completedJuz = new Set(data.completedJuzNumbers);
        const currentJuz = data.currentJuzNumber;
        const currentRange = getJuzRange(currentJuz);
        const estimate = estimateDaysToFinish(recentReadings.data ?? [], lastPage, todayKey);
        const weekEntries = weekReadings.data ?? [];
        const pagesByDay = new Map(weekEntries.map(entry => [entry.date.slice(0, 10), getPagesRead(entry)]));
        const selectedEntry = weekEntries.find(entry => entry.date.slice(0, 10) === selectedDate);
        const weekDays = Array.from({ length: 7 }, (_, index) => {
          const key = addDaysToKey(weekStart, index);
          const pages = pagesByDay.get(key) ?? 0;
          return {
            key,
            label: fromDateKey(key).toLocaleDateString("tr-TR", { weekday: "short" }),
            value: pages,
            isFuture: key > todayKey,
            accessibilityLabel: `${formatDayTitle(key)}: ${pages ? `${pages} sayfa` : "okuma yok"}`,
          };
        });
        const weekPages = weekDays.reduce((sum, item) => sum + item.value, 0);
        const percent = Math.round((lastPage / QURAN_TOTAL_PAGES) * 100);

        return (
          <View style={styles.container}>
            {/* 1. KART: Hatim Seyri & Canlı Durum Kartı */}
            <Card style={styles.card}>
              <View style={styles.headerRow}>
                <View style={styles.titleGroup}>
                  <View style={styles.iconBadge}>
                    <Ionicons name="book-outline" size={18} color={mobileTheme.colors.primary} />
                  </View>
                  <View>
                    <Text style={styles.cardTitle}>Hatim Seyri</Text>
                    <Text style={styles.cardSubtitle}>Kur&apos;an-ı Kerîm okuma takibi</Text>
                  </View>
                </View>

                <View style={styles.percentPill}>
                  <Text style={styles.percentValue}>%{percent}</Text>
                  <Text style={styles.percentLabel}>tamamlandı</Text>
                </View>
              </View>

              <View style={styles.overviewBody}>
                <Text style={styles.juzMainTitle}>
                  {currentJuz > 0 && currentRange
                    ? `${currentJuz}. cüz · s. ${currentRange.start}–${currentRange.end}`
                    : "Okumaya başla"}
                </Text>
                <Text style={styles.overviewMeta}>
                  {data.currentKhatmNumber}. hatim · {completedJuz.size}/30 cüz · {lastPage}/{QURAN_TOTAL_PAGES} sayfa
                  {estimate !== null ? ` · ~${estimate} günde biter` : ""}
                  {data.completedKhatms ? ` · ${data.completedKhatms} hatim tamam` : ""}
                </Text>
              </View>

              <View style={styles.progressStack}>
                <ProgressBar value={lastPage / QURAN_TOTAL_PAGES} label={`Hatmin yüzde ${percent}'i tamamlandı`} />
                {currentJuz > 0 && currentRange ? (
                  <View style={styles.juzProgressBlock}>
                    <View style={styles.juzProgressHeader}>
                      <Text style={styles.juzProgressLabel}>Cüz İlerlemesi</Text>
                      <Text style={styles.juzProgressPercent}>
                        %{Math.round(getJuzProgress(currentJuz, lastPage) * 100)}
                      </Text>
                    </View>
                    <ProgressBar
                      value={getJuzProgress(currentJuz, lastPage)}
                      color={mobileTheme.colors.accent}
                      label={`${currentJuz}. cüz ilerlemesi yüzde ${Math.round(getJuzProgress(currentJuz, lastPage) * 100)}`}
                    />
                  </View>
                ) : null}
              </View>
            </Card>

            {/* 2. KART: Bugünkü Okuma & Hızlı Kayıt (ReadingForm) */}
            <ReadingForm
              key={`${selectedDate}-${selectedEntry?.lastPage ?? "new"}`}
              date={selectedDate}
              todayKey={todayKey}
              onChangeDate={setSelectedDate}
              entry={selectedEntry}
              currentJuzEnd={currentRange && currentRange.end > lastPage ? currentRange.end : undefined}
            />

            {/* 3. KART: Haftalık Okuma Ritmi */}
            <Card style={styles.card}>
              <View style={styles.weekHeader}>
                <IconButton
                  icon="chevron-back"
                  label="Önceki hafta"
                  variant="plain"
                  onPress={() => setSelectedDate(addDaysToKey(weekStart, -7))}
                />
                <View style={styles.weekTitleBox}>
                  <Text style={styles.weekTitleText}>{weekTitle(weekStart, todayKey)}</Text>
                  <Text style={styles.weekSubtitleText}>
                    {weekPages ? `${weekPages} sayfa okundu` : "Bu hafta okuma yok"}
                  </Text>
                </View>
                <IconButton
                  icon="chevron-forward"
                  label="Sonraki hafta"
                  variant="plain"
                  disabled={weekStart >= thisWeek}
                  onPress={() => {
                    const next = addDaysToKey(weekStart, 7);
                    setSelectedDate(next === thisWeek ? todayKey : next);
                  }}
                />
              </View>
              <WeekBars
                days={weekDays}
                maximum={Math.max(...weekDays.map(item => item.value), 1)}
                selected={selectedDate}
                onSelect={setSelectedDate}
              />
            </Card>
          </View>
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
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="bookmark-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View style={styles.flexOne}>
            <Text style={[styles.cardTitle, !isToday && styles.capitalize]}>
              {isToday ? "Bugünkü okuma" : formatDayTitle(date)}
            </Text>
            <Text style={styles.cardSubtitle}>
              {startPage === 0 ? "Okumaya 1. sayfadan başlanır." : `Okumaya ${startPage + 1}. sayfadan devam edilir.`}
            </Text>
          </View>
        </View>

        {!isToday ? <Chip label="Bugüne dön" onPress={() => onChangeDate(todayKey)} /> : null}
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
          <View style={styles.stepperBox}>
            <NumberStepper
              label="Son okunan sayfa"
              value={page}
              onChange={setLastPage}
              min={minPage}
              max={QURAN_TOTAL_PAGES}
              presets={presets}
              format={value => `${value}`}
            />
          </View>

          <View style={styles.summaryBox}>
            <Ionicons name="sparkles" size={15} color={mobileTheme.colors.accent} />
            <Text style={styles.summary} accessibilityLiveRegion="polite">
              Bu kayıtta {Math.max(0, page - startPage)} sayfa
            </Text>
          </View>

          <StatusMessage status={status} />

          <View style={styles.actionColumn}>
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
          </View>
        </>
      )}
    </Card>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 16,
  },
  card: {
    gap: 16,
    padding: 18,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderColor: mobileTheme.colors.border,
    borderWidth: 1,
    ...mobileTheme.shadow.card,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  flexOne: {
    flex: 1,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.title,
    fontSize: 16,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    marginTop: 1,
  },
  percentPill: {
    alignItems: "flex-end",
    backgroundColor: `${mobileTheme.colors.primary}12`,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: `${mobileTheme.colors.primary}26`,
  },
  percentValue: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  percentLabel: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    textTransform: "uppercase",
  },
  overviewBody: {
    gap: 4,
  },
  juzMainTitle: {
    ...mobileTheme.type.title,
    fontSize: 18,
    fontWeight: "800",
    color: mobileTheme.colors.text,
  },
  overviewMeta: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
    lineHeight: 18,
  },
  progressStack: {
    gap: 12,
  },
  juzProgressBlock: {
    gap: 6,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  juzProgressHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  juzProgressLabel: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    fontWeight: "600",
  },
  juzProgressPercent: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.accent,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  stepperBox: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.lg,
    padding: 12,
  },
  summaryBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 4,
  },
  summary: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
    color: mobileTheme.colors.text,
    textAlign: "center",
  },
  actionColumn: {
    gap: 10,
  },
  weekHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: -8,
  },
  weekTitleBox: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  weekTitleText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 15,
    color: mobileTheme.colors.text,
    textAlign: "center",
  },
  weekSubtitleText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
  capitalize: {
    textTransform: "capitalize",
  },
  muted: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  confirmRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  confirmText: {
    flex: 1,
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.text,
  },
}));
