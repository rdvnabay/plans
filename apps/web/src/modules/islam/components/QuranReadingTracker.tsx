import React, { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, CalendarDays, Check, LoaderCircle, Save, Trash2 } from "lucide-react";
import {
  apiClient,
  ApiRequestError,
  type QuranReadingProgressDayDto,
} from "@personalhub/api-client";
import { toast } from "sonner";
import {
  CalendarGrid,
  CalendarNavigation,
  DateInput,
  RangeInput,
} from "../../../shared/ui";

type ReadingPeriod = "daily" | "weekly" | "monthly" | "yearly";
const PERIODS: Array<{ key: ReadingPeriod; label: string }> = [
  { key: "daily", label: "Günlük" },
  { key: "weekly", label: "Haftalık" },
  { key: "monthly", label: "Aylık" },
  { key: "yearly", label: "Yıllık" },
];
const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const MONTHS = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
];
const JUZ_START_PAGES = [1, 22, 42, 62, 82, 102, 121, 142, 162, 182, 202, 222, 242, 262, 282, 302, 322, 342, 362, 382, 402, 422, 442, 462, 482, 502, 522, 542, 562, 582];
const TOTAL_PAGES = 604;

function dateKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

function todayInTimeZone(timeZoneId: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timeZoneId,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  return `${values.year}-${values.month}-${values.day}`;
}

function dateRange(
  period: ReadingPeriod,
  value: string,
): { from: string; to: string } {
  const [year = 1970, month = 1, day = 1] = value.split("-").map(Number);
  const selected = new Date(Date.UTC(year, month - 1, day));
  if (period === "daily") return { from: value, to: value };
  if (period === "weekly") {
    const start = new Date(selected);
    start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 6);
    return { from: dateKey(start), to: dateKey(end) };
  }
  if (period === "monthly")
    return {
      from: dateKey(new Date(Date.UTC(year, month - 1, 1))),
      to: dateKey(new Date(Date.UTC(year, month, 0))),
    };
  return { from: `${year}-01-01`, to: `${year}-12-31` };
}

function shiftDate(
  value: string,
  period: ReadingPeriod,
  direction: number,
): string {
  const [year = 1970, month = 1, day = 1] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (period === "daily") date.setUTCDate(date.getUTCDate() + direction);
  else if (period === "weekly")
    date.setUTCDate(date.getUTCDate() + direction * 7);
  else {
    const targetYear = year + (period === "yearly" ? direction : 0);
    const targetMonth = month - 1 + (period === "monthly" ? direction : 0);
    const lastDay = new Date(
      Date.UTC(targetYear, targetMonth + 1, 0),
    ).getUTCDate();
    return dateKey(
      new Date(Date.UTC(targetYear, targetMonth, Math.min(day, lastDay))),
    );
  }
  return dateKey(date);
}

function daysForMonth(year: number, monthIndex: number): Array<string | null> {
  const first = new Date(Date.UTC(year, monthIndex, 1));
  const count = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const offset = (first.getUTCDay() + 6) % 7;
  return [
    ...Array<string | null>(offset).fill(null),
    ...Array.from({ length: count }, (_, index) =>
      dateKey(new Date(Date.UTC(year, monthIndex, index + 1))),
    ),
  ];
}

function formatDate(
  value: string,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat("tr-TR", {
    ...options,
    timeZone: "UTC",
  }).format(new Date(`${value}T12:00:00Z`));
}

function getErrorMessage(error: unknown, action: "read" | "save"): string {
  if (error instanceof TypeError)
    return "API sunucusuna ulaşılamadı. PersonalHub API'nin http://localhost:5000 adresinde çalıştığını kontrol edin.";
  if (error instanceof ApiRequestError && error.status === 401)
    return "Oturum doğrulanamadı. Oturumu yenileyip tekrar deneyin.";
  if (error instanceof ApiRequestError && error.status === 404)
    return "Kur’an sayfa takibi API uç noktası bulunamadı. API'yi güncel sürümle yeniden başlatın.";
  if (error instanceof ApiRequestError && error.status >= 500)
    return action === "read"
      ? "Sunucu Kur’an sayfa kayıtlarını okuyamadı. API günlüğünü kontrol edin ve veritabanı geçişlerini uygulayın."
      : "Sayfa ilerlemesi kaydedilemedi. API günlüğünü kontrol edin ve veritabanı geçişlerini uygulayın.";
  return action === "read" ? "Kur’an sayfa kayıtları alınamadı." : "Sayfa ilerlemesi kaydedilemedi.";
}

export const QuranReadingTracker: React.FC = () => {
  const queryClient = useQueryClient();
  const [period, setPeriod] = useState<ReadingPeriod>("monthly");
  const [lastPageInput, setLastPageInput] = useState("");
  const [selectedDate, setSelectedDate] = useState(() =>
    todayInTimeZone("Europe/Istanbul"),
  );
  const { data: preferences } = useQuery({
    queryKey: ["user-preferences"],
    queryFn: () =>
      apiClient.getUserPreferences().then((response) => response.data),
  });
  useEffect(() => {
    if (preferences?.timeZoneId)
      setSelectedDate(todayInTimeZone(preferences.timeZoneId));
  }, [preferences?.timeZoneId]);

  const range = useMemo(
    () => dateRange(period, selectedDate),
    [period, selectedDate],
  );
  const readingQuery = useQuery({
    queryKey: ["islam-quran-reading", range.from, range.to],
    queryFn: () =>
      apiClient
        .getQuranReading(range.from, range.to)
        .then((response) => response.data),
  });
  const progressQuery = useQuery({
    queryKey: ["islam-quran-progress"],
    queryFn: () =>
      apiClient.getQuranReadingProgress().then((response) => response.data),
  });
  const startPageQuery = useQuery({
    queryKey: ["islam-quran-reading-start", selectedDate],
    queryFn: () => apiClient.getQuranReadingStart(selectedDate).then((response) => response.data),
    enabled: !readingQuery.isError,
  });
  const entries = readingQuery.data ?? [];
  const entriesByDate = useMemo(() => new Map(entries.map((entry) => [entry.date, entry])), [entries]);
  const selectedEntry = entriesByDate.get(selectedDate);
  const selectedStartPage = selectedEntry?.startPage ?? startPageQuery.data?.startPage ?? 0;
  const selectedPage = Number(lastPageInput || selectedEntry?.lastPage || selectedStartPage);
  const pagesRead = Math.max(0, selectedPage - selectedStartPage);
  const pagesReadInPeriod = entries.reduce((total, entry) => total + Math.max(0, entry.lastPage - entry.startPage), 0);
  const selectedCompletedJuz = JUZ_START_PAGES.filter((_, index) => {
    const nextJuzStart = JUZ_START_PAGES[index + 1];
    const lastPageOfJuz = nextJuzStart === undefined ? TOTAL_PAGES : nextJuzStart - 1;
    return selectedPage >= lastPageOfJuz;
  }).length;
  const selectedJuz = selectedPage > 0 ? Math.max(JUZ_START_PAGES.reduce((result, page, index) => page <= selectedPage ? index + 1 : result, 0), selectedCompletedJuz + 1) : 0;

  useEffect(() => {
    const initialPage = selectedEntry?.lastPage ?? startPageQuery.data?.startPage;
    setLastPageInput(initialPage !== undefined ? String(initialPage) : "0");
  }, [selectedDate, selectedEntry?.lastPage, startPageQuery.data?.startPage]);

  const saveMutation = useMutation({
    mutationFn: () => apiClient.recordQuranReading({ date: selectedDate, lastPage: Number(lastPageInput) }),
    onSuccess: () => {
      toast.success("Sayfa ilerlemesi kaydedildi.");
      void queryClient.invalidateQueries({ queryKey: ["islam-quran-reading"] });
      void queryClient.invalidateQueries({ queryKey: ["islam-quran-reading-start"] });
      void queryClient.invalidateQueries({
        queryKey: ["islam-quran-progress"],
      });
    },
    onError: (error) => toast.error(getErrorMessage(error, "save")),
  });

  const deleteMutation = useMutation({
    mutationFn: () => apiClient.deleteQuranReading(selectedEntry!.id),
    onSuccess: () => {
      toast.success("Günlük kayıt silindi.");
      setLastPageInput("");
      void queryClient.invalidateQueries({ queryKey: ["islam-quran-reading"] });
      void queryClient.invalidateQueries({ queryKey: ["islam-quran-reading-start"] });
      void queryClient.invalidateQueries({ queryKey: ["islam-quran-progress"] });
    },
    onError: (error) => toast.error(getErrorMessage(error, "save")),
  });

  const header =
    period === "daily"
      ? formatDate(selectedDate, {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : period === "weekly"
        ? `${formatDate(range.from, { day: "numeric", month: "short" })} – ${formatDate(range.to, { day: "numeric", month: "short", year: "numeric" })}`
        : period === "monthly"
          ? formatDate(selectedDate, { month: "long", year: "numeric" })
          : selectedDate.slice(0, 4);

  const renderDayButton = (
    date: string,
    compact = false,
    onSelect?: () => void,
  ) => {
    const entry = entriesByDate.get(date);
    const pagesReadOnDate = entry ? Math.max(0, entry.lastPage - entry.startPage) : 0;
    const active = date === selectedDate;
    return (
      <button
        key={date}
        type="button"
        onClick={() => {
          setSelectedDate(date);
          onSelect?.();
        }}
        aria-pressed={active}
        aria-label={`${formatDate(date, { weekday: "long", day: "numeric", month: "long" })}: ${entry ? `${pagesReadOnDate} sayfa okundu, son sayfa ${entry.lastPage}` : "kayıt yok"}`}
        className={`flex ${compact ? "min-h-6 rounded-sm" : "min-h-12 rounded-lg"} flex-col items-center justify-center border px-0.5 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${active ? "border-emerald-500 bg-emerald-500/10 text-emerald-100" : entry ? "border-emerald-800/60 bg-emerald-950/40 text-emerald-200" : "border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700"}`}
      >
        <span className={compact ? "text-[10px]" : "text-xs"}>
          {Number(date.slice(-2))}
        </span>
        <span className="text-[9px] opacity-80">
          {entry ? `+${pagesReadOnDate}` : ""}
        </span>
      </button>
    );
  };

  const renderReadingDetails = () => {
    const selectedProgress = Math.min(100, (selectedPage / TOTAL_PAGES) * 100);
    const startProgress = Math.min(100, (selectedStartPage / TOTAL_PAGES) * 100);
    const readingTrackStyle = {
      "--range-session": "#10b981",
      "--reading-track": `linear-gradient(to right, var(--range-read) 0%, var(--range-read) ${startProgress}%, var(--range-session) ${startProgress}%, var(--range-session) ${selectedProgress}%, var(--range-unread) ${selectedProgress}%, var(--range-unread) 100%)`,
    } as React.CSSProperties;
    return (
    <section
      aria-label="Seçilen günün Kur’an sayfa ilerlemesi"
      className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950/40"
    >
      <div className="flex items-center justify-between gap-3 border-b border-zinc-800 px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <h4 className="text-base font-semibold capitalize text-zinc-100">
            {formatDate(selectedDate, {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </h4>
          <p className="mt-0.5 text-sm text-zinc-500">Günlük okuma kaydı</p>
        </div>
      </div>
      {readingQuery.isError ? (
        <div
          role="alert"
          className="rounded-lg border border-red-900/50 bg-red-950/20 p-4 text-center text-sm text-red-300"
        >
          <p>{getErrorMessage(readingQuery.error, "read")}</p>
          <button
            type="button"
            onClick={() => void readingQuery.refetch()}
            className="mt-3 min-h-10 w-full rounded-md border border-red-800/60 px-3"
          >
            Yeniden dene
          </button>
        </div>
      ) : (
        <div className="space-y-5 p-4 sm:p-5">
          <section aria-labelledby="quran-page-range-title" className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h5 id="quran-page-range-title" className="text-sm font-semibold text-zinc-200">Okuma aralığı</h5>
                <p className="mt-1 text-sm text-zinc-500">Başlangıç sayfası önceki kayıttan alınır.</p>
              </div>
              <label className="flex items-center gap-2 text-sm text-zinc-500" htmlFor="quran-last-page">
                <span>Son sayfa</span>
                <input
                  id="quran-last-page"
                  type="number"
                  min={selectedStartPage}
                  max={TOTAL_PAGES}
                  inputMode="numeric"
                  value={lastPageInput}
                  onChange={(event) => setLastPageInput(String(Math.min(TOTAL_PAGES, Math.max(selectedStartPage, Number(event.target.value) || selectedStartPage))))}
                  className="h-10 w-24 rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-base font-semibold tabular-nums text-zinc-100 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-700/30"
                />
              </label>
            </div>
            <div className="mt-5 space-y-2">
              <RangeInput
                aria-label="Okunan son sayfa"
                aria-valuetext={`Sayfa ${selectedPage}; bu aralıkta ${pagesRead} sayfa okundu`}
                min={0}
                max={TOTAL_PAGES}
                step={1}
                value={selectedPage}
                disabled={startPageQuery.isLoading || selectedStartPage >= TOTAL_PAGES}
                onChange={(event) => setLastPageInput(String(Math.max(selectedStartPage, Number(event.target.value))))}
                accent="emerald"
                className="reading-progress-range"
                style={readingTrackStyle}
              />
              <div className="flex justify-between text-xs tabular-nums text-zinc-500">
                <span>0</span><span>{TOTAL_PAGES}</span>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 divide-x divide-zinc-800 border-t border-zinc-800 pt-3">
              <div className="pr-3">
                <p className="text-sm text-zinc-500">Başlangıç</p>
                <p className="mt-1 text-base font-semibold tabular-nums text-zinc-200">{selectedStartPage}</p>
              </div>
              <div className="pl-3 text-right">
                <p className="text-sm text-zinc-500">Bu kayıtta okunan</p>
                <p className="mt-1 text-base font-semibold tabular-nums text-zinc-200">{pagesRead} sayfa <span className="text-sm font-normal text-zinc-500">· {Math.round(selectedProgress)}%</span></p>
              </div>
            </div>
          </section>
          {startPageQuery.isError && <p role="alert" className="text-xs text-red-300">Önceki sayfa ilerlemesi alınamadı. {getErrorMessage(startPageQuery.error, "read")}</p>}
          <div className="flex items-center justify-between gap-3">
            {selectedEntry ? (
              <button type="button" aria-label="Günlük kaydı sil" disabled={deleteMutation.isPending} onClick={() => deleteMutation.mutate()} className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm text-zinc-500 transition hover:bg-zinc-900 hover:text-red-300 disabled:opacity-50"><Trash2 className="h-4 w-4" />Kaydı sil</button>
            ) : <span />}
            <button
              type="button"
              disabled={saveMutation.isPending || startPageQuery.isLoading || startPageQuery.isError || !Number.isInteger(Number(lastPageInput)) || Number(lastPageInput) <= selectedStartPage || Number(lastPageInput) > TOTAL_PAGES}
              onClick={() => saveMutation.mutate()}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-medium text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saveMutation.isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Kaydet
            </button>
          </div>
          <div className="grid gap-4 border-t border-zinc-800 pt-4 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3 text-sm">
                <h5 className="font-semibold text-zinc-200">Hatim</h5>
                <span className="tabular-nums text-zinc-500">{selectedPage} / {TOTAL_PAGES}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-zinc-800" role="progressbar" aria-label="Hatim ilerlemesi" aria-valuemin={0} aria-valuemax={TOTAL_PAGES} aria-valuenow={Math.min(selectedPage, TOTAL_PAGES)}>
                <div className="h-full rounded-full bg-emerald-600 transition-[width]" style={{ width: `${Math.min(100, (selectedPage / TOTAL_PAGES) * 100)}%` }} />
              </div>
              <p className="text-sm text-zinc-500">{selectedCompletedJuz} / 30 cüz tamamlandı</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <h5 className="font-semibold text-zinc-200">Cüz durumu</h5>
                <span className="text-zinc-500">Tamamlananlar işaretlidir</span>
              </div>
              <div className="grid grid-cols-10 gap-1.5" aria-label="Tamamlanan ve kalan cüzler">
                {Array.from({ length: 30 }, (_, index) => {
                  const juzNumber = index + 1;
                  const isCompleted = juzNumber <= selectedCompletedJuz;
                  return (
                    <div
                      key={juzNumber}
                      role="img"
                      aria-label={`Cüz ${juzNumber}: ${isCompleted ? "tamamlandı" : "kalan"}`}
                      title={`Cüz ${juzNumber}${isCompleted ? " · tamamlandı" : " · kalan"}`}
                      className={`flex h-7 items-center justify-center rounded-md text-xs tabular-nums ${isCompleted ? "bg-emerald-900/60 font-medium text-emerald-200" : "bg-zinc-900 text-zinc-500"}`}
                    >
                      {isCompleted ? <Check aria-hidden="true" className="h-3.5 w-3.5" /> : juzNumber}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
  };

  return (
    <section
      aria-labelledby="quran-reading-title"
      className="space-y-3 rounded-2xl border border-emerald-900/30 bg-zinc-900/80 p-3"
    >
      <header className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <span className="rounded-xl border border-emerald-900/50 bg-emerald-950/40 p-2.5 text-emerald-300">
            <BookOpen className="h-5 w-5" />
          </span>
          <div>
            <h3
              id="quran-reading-title"
              className="text-sm font-semibold text-white"
            >
              Kur’an Hatim Takibi
            </h3>
            <p className="mt-0.5 text-xs text-zinc-500">
              Günlük sayfa ilerlemenizi kaydedin. Cüz ve hatim durumu otomatik hesaplanır.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Kur’an okuma takvimi dönemi"
            className="flex rounded-lg border border-zinc-800 bg-zinc-950 p-1"
          >
            {PERIODS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setPeriod(item.key)}
                aria-pressed={period === item.key}
                className={`min-h-9 rounded-md px-2.5 text-[11px] ${period === item.key ? "bg-emerald-900/60 font-semibold text-emerald-200" : "text-zinc-400 hover:text-white"}`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <CalendarNavigation
            accent="emerald"
            title={header}
            onPrevious={() =>
              setSelectedDate((date) => shiftDate(date, period, -1))
            }
            onNext={() => setSelectedDate((date) => shiftDate(date, period, 1))}
          >
            <DateInput
              aria-label="Takip tarihi"
              value={selectedDate}
              onChange={(event) =>
                event.target.value && setSelectedDate(event.target.value)
              }
              controlSize="sm"
              className="h-8 w-8 cursor-pointer rounded-md border-0 bg-transparent p-0 opacity-70"
            />
          </CalendarNavigation>
        </div>
      </header>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-lg border border-zinc-800 bg-zinc-950/50 p-3">
          <p className="text-sm text-zinc-500">Aktif hatim</p>
          <p className="mt-1 text-sm font-semibold text-zinc-100">
            {progressQuery.data?.currentKhatmNumber ?? 1}. hatim
          </p>
        </div>
        <div className="rounded-lg border border-zinc-800 bg-zinc-950/50 p-3">
          <p className="text-sm text-zinc-500">Sayfa ilerlemesi</p>
          <p className="mt-1 text-sm font-semibold text-zinc-100">
            {progressQuery.data?.lastPage ?? 0} / {progressQuery.data?.totalPages ?? TOTAL_PAGES} sayfa
          </p>
          <p className="mt-0.5 text-[10px] text-zinc-500">{progressQuery.data?.currentJuzNumber ? `${progressQuery.data.currentJuzNumber}. cüzdesiniz` : "Henüz başlanmadı"}</p>
        </div>
        <div className="rounded-lg border border-zinc-800 bg-zinc-950/50 p-3">
          <p className="text-sm text-zinc-500">Tamamlanan hatim</p>
          <p className="mt-1 text-sm font-semibold text-zinc-100">
            {progressQuery.data?.completedKhatms ?? 0}
          </p>
        </div>
      </div>
      {progressQuery.isError && (
        <p role="alert" className="text-xs text-red-300">
          Hatim ilerlemesi alınamadı:{" "}
          {getErrorMessage(progressQuery.error, "read")}
        </p>
      )}

      {period !== "daily" && (
        <div className="space-y-2">
          {readingQuery.isLoading ? (
            <div
              role="status"
              className="flex min-h-20 items-center justify-center gap-2 text-xs text-zinc-500"
            >
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Takvim yükleniyor…
            </div>
          ) : period === "yearly" ? (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-6">
              {MONTHS.map((month, monthIndex) => (
                <div
                  key={month}
                  className="rounded-lg border border-zinc-800 bg-zinc-950/40 p-1.5"
                >
                  <h4 className="mb-1 text-[10px] font-semibold text-zinc-300">
                    {month}
                  </h4>
                  <div className="mb-0.5 grid grid-cols-7 gap-0.5">
                    {WEEKDAYS.map((weekday) => (
                      <span
                        key={weekday}
                        className="text-center text-[8px] text-zinc-600"
                      >
                        {weekday.slice(0, 1)}
                      </span>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-0.5">
                    {daysForMonth(
                      Number(selectedDate.slice(0, 4)),
                      monthIndex,
                    ).map((date, index) =>
                      date ? (
                        renderDayButton(date, true, () => setPeriod("daily"))
                      ) : (
                        <span key={`blank-${monthIndex}-${index}`} />
                      ),
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : period === "monthly" ? (
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(32rem,0.85fr)]">
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-lg border border-zinc-800 bg-zinc-950/50 p-3">
                    <p className="text-[10px] text-zinc-500">Okuma günü</p>
                    <p className="mt-1 text-sm font-semibold text-zinc-100">
                      {entries.length} gün
                    </p>
                  </div>
                  <div className="rounded-lg border border-zinc-800 bg-zinc-950/50 p-3">
                    <p className="text-[10px] text-zinc-500">Günlük ortalama</p>
                    <p className="mt-1 text-sm font-semibold text-zinc-100">
                      {entries.length ? Math.round(pagesReadInPeriod / entries.length) : 0} sayfa
                    </p>
                  </div>
                  <div className="rounded-lg border border-zinc-800 bg-zinc-950/50 p-3">
                    <p className="text-[10px] text-zinc-500">Okunan sayfa</p>
                    <p className="mt-1 text-sm font-semibold text-zinc-100">
                      {pagesReadInPeriod} sayfa
                    </p>
                  </div>
                </div>
                <div className="rounded-xl border border-zinc-800 bg-zinc-950/40 p-3 sm:p-4">
                  <CalendarGrid weekdays={WEEKDAYS} weekdayClassName="py-2">
                    {daysForMonth(
                      Number(selectedDate.slice(0, 4)),
                      Number(selectedDate.slice(5, 7)) - 1,
                    ).map((date, index) =>
                      date ? (
                        renderDayButton(date)
                      ) : (
                        <span key={`blank-${index}`} />
                      ),
                    )}
                  </CalendarGrid>
                  <div className="mt-3 flex items-center gap-2 border-t border-zinc-800 pt-3 text-[10px] text-zinc-500">
                    <i className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                    Sayfa ilerlemesi kaydedilen gün
                  </div>
                </div>
              </div>
              <div className="xl:sticky xl:top-4 xl:self-start">
                {renderReadingDetails()}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/40 p-3">
              <div className="mb-2 grid grid-cols-7 gap-1">
                {WEEKDAYS.map((weekday) => (
                  <span
                    key={weekday}
                    className="py-1 text-center text-[10px] text-zinc-500"
                  >
                    {weekday}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: 7 }, (_, index) =>
                  dateKey(
                    new Date(
                      Date.parse(`${range.from}T00:00:00Z`) +
                        index * 86_400_000,
                    ),
                  ),
                ).map((date) => renderDayButton(date))}
              </div>
            </div>
          )}
        </div>
      )}
      {(period === "daily" || period === "weekly") && renderReadingDetails()}
      <div className="flex items-center gap-2 text-sm text-zinc-500">
        <CalendarDays className="h-3.5 w-3.5" />
        Takvimden bir gün seçerek o güne ait ilerlemeyi görüntüleyin veya güncelleyin.
      </div>
    </section>
  );
};
