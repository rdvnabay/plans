import React, { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Check, LoaderCircle, Save, Trash2 } from "lucide-react";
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
  const currentDate = todayInTimeZone(preferences?.timeZoneId ?? "Europe/Istanbul");
  const recentRange = useMemo(() => ({ from: shiftDate(currentDate, "daily", -29), to: currentDate }), [currentDate]);
  const recentReadingQuery = useQuery({
    queryKey: ["islam-quran-reading", "recent-days", recentRange.from, recentRange.to],
    queryFn: () => apiClient.getQuranReading(recentRange.from, recentRange.to).then(response => response.data),
  });
  const startPageQuery = useQuery({
    queryKey: ["islam-quran-reading-start", selectedDate],
    queryFn: () => apiClient.getQuranReadingStart(selectedDate).then((response) => response.data),
    enabled: !readingQuery.isError,
  });
  const entries = readingQuery.data ?? [];
  const recentEntries = recentReadingQuery.data ?? [];
  const progressLastPage = progressQuery.data?.lastPage ?? 0;
  const currentJuzNumber = progressQuery.data?.currentJuzNumber ?? 0;
  const currentJuzStart = currentJuzNumber > 0 ? JUZ_START_PAGES[currentJuzNumber - 1] ?? 1 : 1;
  const currentJuzEnd = currentJuzNumber > 0 ? (JUZ_START_PAGES[currentJuzNumber] ?? TOTAL_PAGES + 1) - 1 : 0;
  const currentJuzPages = Math.max(1, currentJuzEnd - currentJuzStart + 1);
  const currentJuzProgress = currentJuzNumber > 0 ? Math.min(100, Math.max(0, ((progressLastPage - currentJuzStart + 1) / currentJuzPages) * 100)) : 0;
  const overallProgress = Math.min(100, (progressLastPage / TOTAL_PAGES) * 100);
  const averageDailyPages = recentEntries
    .filter(entry => entry.date >= shiftDate(currentDate, "daily", -6))
    .reduce((total, entry) => total + Math.max(0, entry.lastPage - entry.startPage), 0) / 7;
  const estimatedDays = averageDailyPages > 0 && progressLastPage > 0
    ? Math.ceil((TOTAL_PAGES - progressLastPage) / averageDailyPages)
    : null;
  const lastPageInputRef = useRef<HTMLInputElement>(null);
  const entriesByDate = useMemo(() => new Map(entries.map((entry) => [entry.date, entry])), [entries]);
  const selectedEntry = entriesByDate.get(selectedDate);
  const selectedStartPage = selectedEntry?.startPage ?? startPageQuery.data?.startPage ?? 0;
  const minRecordablePage = Math.min(TOTAL_PAGES, Math.max(1, selectedStartPage + 1));
  const selectedPage = Number(lastPageInput || selectedEntry?.lastPage || selectedStartPage);
  const rangePage = Math.max(minRecordablePage, selectedPage);
  const pagesRead = Math.max(0, selectedPage - selectedStartPage);
  const pagesReadInPeriod = entries.reduce((total, entry) => total + Math.max(0, entry.lastPage - entry.startPage), 0);
  const selectedCompletedJuz = JUZ_START_PAGES.filter((_, index) => {
    const nextJuzStart = JUZ_START_PAGES[index + 1];
    const lastPageOfJuz = nextJuzStart === undefined ? TOTAL_PAGES : nextJuzStart - 1;
    return selectedPage >= lastPageOfJuz;
  }).length;

  useEffect(() => {
    setLastPageInput(selectedEntry ? String(selectedEntry.lastPage) : "");
  }, [selectedDate, selectedEntry?.lastPage, startPageQuery.data?.startPage]);

  const saveMutation = useMutation({
    mutationFn: (input?: { date?: string; lastPage?: number }) =>
      apiClient.recordQuranReading({
        date: input?.date ?? selectedDate,
        lastPage: input?.lastPage ?? Number(lastPageInput),
      }),
    onSuccess: () => {
      toast.success("Sayfa ilerlemesi kaydedildi.");
      void queryClient.invalidateQueries({ queryKey: ["islam-quran-reading"] });
      void queryClient.invalidateQueries({ queryKey: ["islam-quran-reading-start"] });
      void queryClient.invalidateQueries({ queryKey: ["islam-quran-progress"] });
    },
    onError: error => toast.error(getErrorMessage(error, "save")),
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
    onError: error => toast.error(getErrorMessage(error, "save")),
  });

  const header = period === "daily"
    ? formatDate(selectedDate, { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    : period === "weekly"
      ? `${formatDate(range.from, { day: "numeric", month: "short" })} – ${formatDate(range.to, { day: "numeric", month: "short", year: "numeric" })}`
      : period === "monthly"
        ? formatDate(selectedDate, { month: "long", year: "numeric" })
        : selectedDate.slice(0, 4);
  const renderDayButton = (date: string, compact = false, onSelect?: () => void) => {
    const entry = entriesByDate.get(date);
    const pages = entry ? Math.max(0, entry.lastPage - entry.startPage) : 0;
    return (
      <button key={date} type="button" onClick={() => { setSelectedDate(date); onSelect?.(); }} aria-pressed={date === selectedDate}
        aria-label={`${formatDate(date, { weekday: "long", day: "numeric", month: "long" })}: ${entry ? `${pages} sayfa okundu` : "kayıt yok"}`}
        className={`flex ${compact ? "min-h-6 rounded-sm" : "min-h-12 rounded-lg"} flex-col items-center justify-center border px-0.5 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${date === selectedDate ? "border-emerald-500 bg-emerald-500/10 text-emerald-100" : entry ? "border-emerald-800/60 bg-emerald-950/40 text-emerald-200" : "border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700"}`}>
        <span className={compact ? "text-[10px]" : "text-xs"}>{Number(date.slice(-2))}</span><span className="text-[9px] opacity-80">{entry ? `+${pages}` : ""}</span>
      </button>
    );
  };

  return (
    <section aria-labelledby="quran-reading-title" className="space-y-4 rounded-2xl border border-emerald-900/30 bg-zinc-900/80 p-3 sm:p-4">
      <header className="flex flex-col gap-3 border-b border-zinc-800 pb-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-3"><span className="rounded-xl border border-emerald-900/50 bg-emerald-950/40 p-2.5 text-emerald-300"><BookOpen className="h-5 w-5"/></span><div><h3 id="quran-reading-title" className="text-base font-semibold text-white">Kur’an Hatim Takibi</h3><p className="mt-0.5 text-xs text-zinc-500">Okuma ilerlemenizi, cüzlerinizi ve hatim sürecinizi takip edin.</p></div></div>
        <div className="flex flex-wrap items-center gap-2"><div role="group" aria-label="Takvim dönemi" className="flex rounded-lg border border-zinc-800 bg-zinc-950 p-1">{PERIODS.map(item => <button key={item.key} type="button" onClick={() => setPeriod(item.key)} aria-pressed={period === item.key} className={`min-h-9 rounded-md px-2.5 text-[11px] ${period === item.key ? "bg-emerald-900/60 font-semibold text-emerald-200" : "text-zinc-400 hover:text-white"}`}>{item.label}</button>)}</div><CalendarNavigation accent="emerald" title={header} onPrevious={() => setSelectedDate(date => shiftDate(date, period, -1))} onNext={() => setSelectedDate(date => shiftDate(date, period, 1))}><DateInput aria-label="Takip tarihi" value={selectedDate} onChange={event => event.target.value && setSelectedDate(event.target.value)} controlSize="sm" className="h-8 w-8 cursor-pointer rounded-md border-0 bg-transparent p-0 opacity-70"/></CalendarNavigation></div>
      </header>
      <div className="grid min-w-0 gap-4 2xl:grid-cols-[minmax(0,1fr)_minmax(19rem,0.85fr)]">
        <div className="min-w-0">
          <section aria-label="Okuma takvimi" className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-3"><div><h4 className="text-sm font-semibold text-zinc-100">Takvim</h4><p className="mt-1 text-[10px] text-zinc-500">Bir güne dokunarak o günün ilerlemesini açın.</p></div>{period === "monthly" && <span className="text-xs text-zinc-400">{entries.length} gün · {pagesReadInPeriod} sayfa</span>}</div>
            {readingQuery.isError ? <div role="alert" className="rounded-lg border border-rose-900/60 bg-rose-950/20 p-4 text-center text-xs text-rose-300">{getErrorMessage(readingQuery.error, "read")}<button type="button" onClick={() => void readingQuery.refetch()} className="ml-3 underline">Yeniden dene</button></div> : readingQuery.isLoading ? <div role="status" className="flex min-h-20 items-center justify-center gap-2 text-xs text-zinc-500"><LoaderCircle className="h-4 w-4 animate-spin"/>Takvim yükleniyor…</div> : period === "yearly" ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">{MONTHS.map((month, monthIndex) => <div key={month} className="rounded-xl border border-zinc-800 bg-zinc-950/40 p-2"><h5 className="mb-1 text-xs font-semibold text-zinc-300">{month}</h5><div className="mb-1 grid grid-cols-7 gap-0.5">{WEEKDAYS.map(day => <span key={day} className="text-center text-[8px] text-zinc-600">{day.slice(0, 1)}</span>)}</div><div className="grid grid-cols-7 gap-0.5">{daysForMonth(Number(selectedDate.slice(0, 4)), monthIndex).map((date, index) => date ? renderDayButton(date, true, () => setPeriod("daily")) : <span key={`blank-${monthIndex}-${index}`}/>)}</div></div>)}</div> : period === "monthly" ? <div className="rounded-xl border border-zinc-800 bg-zinc-950/40 p-3"><CalendarGrid weekdays={WEEKDAYS} weekdayClassName="py-2">{daysForMonth(Number(selectedDate.slice(0, 4)), Number(selectedDate.slice(5, 7)) - 1).map((date, index) => date ? renderDayButton(date) : <span key={`blank-${index}`}/>)}</CalendarGrid><div className="mt-3 flex items-center gap-2 border-t border-zinc-800 pt-3 text-[10px] text-zinc-500"><i className="h-2 w-2 rounded-full bg-emerald-500"/>Sayfa ilerlemesi kaydedilen gün</div></div> : <div className="rounded-xl border border-zinc-800 bg-zinc-950/40 p-3"><div className="mb-2 grid grid-cols-7 gap-1">{WEEKDAYS.map(day => <span key={day} className="py-1 text-center text-[10px] text-zinc-500">{day}</span>)}</div><div className="grid grid-cols-7 gap-1">{Array.from({ length: 7 }, (_, index) => renderDayButton(shiftDate(selectedDate, "daily", period === "daily" ? index - 3 : index - 6)))}</div></div>}
          </section>
        </div>
        <aside className="flex min-w-0 flex-col gap-4">
          <section aria-label="Hatim genel ilerlemesi" className="order-first flex flex-col items-center gap-5 rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-900 to-zinc-950 p-5 sm:flex-row sm:gap-7 sm:p-6">
            <svg className="h-36 w-36 shrink-0" viewBox="0 0 140 140" role="img" aria-label={`Hatmin yüzde ${Math.round(overallProgress)}'i tamamlandı`}>
              <circle cx="70" cy="70" r="54" fill="none" stroke="#27272a" strokeWidth="13"/>
              <circle cx="70" cy="70" r="54" fill="none" stroke="#059669" strokeWidth="13" strokeLinecap="round" strokeDasharray={`${overallProgress * 3.393} 339.3`} transform="rotate(-90 70 70)" className="transition-all duration-500"/>
              <text x="70" y="75" textAnchor="middle" fontFamily="inherit" fontSize="26" fontWeight="800" fill="#f4f4f5">%{Math.round(overallProgress)}</text>
              <text x="70" y="94" textAnchor="middle" fontFamily="inherit" fontSize="10" fontWeight="600" fill="#a1a1aa">tamamlandı</text>
            </svg>
            <div className="min-w-0 flex-1 text-center sm:text-left">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-300">Genel durum</p>
              <h4 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">{progressQuery.data?.completedJuzNumbers.length ?? 0} / 30 cüz <span className="text-base font-medium text-zinc-400">tamamlandı</span></h4>
              <p className="mt-1 text-xs text-zinc-500">{progressQuery.data?.currentKhatmNumber ?? 1}. hatim · {progressQuery.data?.completedKhatms ?? 0} hatim tamamlandı</p>
              <div className="mt-5 grid w-full grid-cols-2 gap-3 border-t border-zinc-800 pt-4">
                <div><p className="text-[10px] text-zinc-500">Bu hatimde</p><p className="mt-1 text-sm font-semibold tabular-nums text-zinc-100">{progressLastPage} / {TOTAL_PAGES} sayfa</p></div>
                <div><p className="text-[10px] text-zinc-500">Tahmini bitiş</p><p className="mt-1 text-sm font-semibold text-zinc-100">{estimatedDays !== null ? `${estimatedDays} gün` : "—"}</p></div>
              </div>
            </div>
          </section>
          <section aria-label="Cüz haritası" className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5"><div className="mb-4"><p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">Cüz haritası</p><h4 className="mt-1 text-lg font-bold text-white">30 cüzde yolculuğun</h4></div>{progressQuery.isError ? <p role="alert" className="rounded-lg border border-rose-900/60 bg-rose-950/20 p-3 text-xs text-rose-300">Hatim ilerlemesi alınamadı. {getErrorMessage(progressQuery.error, "read")}</p> : <div className="grid grid-cols-5 gap-2 sm:grid-cols-6 lg:grid-cols-10">{Array.from({ length: 30 }, (_, index) => { const juz = index + 1; const completed = progressQuery.data?.completedJuzNumbers.includes(juz) ?? juz <= selectedCompletedJuz; const active = !completed && currentJuzNumber === juz && progressLastPage > 0; return <div key={juz} role="img" aria-label={`${juz}. cüz ${completed ? "tamamlandı" : active ? "devam ediyor" : "kalan"}`} className={`relative flex aspect-square min-h-10 items-center justify-center rounded-xl border text-sm font-bold ${completed ? "border-emerald-800 bg-emerald-800/70 text-emerald-50" : active ? "border-amber-500 bg-amber-400/10 text-amber-100" : "border-zinc-800 bg-zinc-950/70 text-zinc-500"}`}>{completed ? <Check className="h-4 w-4"/> : juz}</div>; })}</div>}</section>
          <section className="rounded-2xl border border-amber-600/40 bg-zinc-900/80 p-4 shadow-sm sm:p-5">
            <div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-semibold uppercase tracking-wider text-amber-300">Şu an okuduğun</p><h4 className="mt-1 text-2xl font-bold text-white">{currentJuzNumber > 0 ? `${currentJuzNumber}. Cüz` : "Okumaya başla"}</h4></div><span lang="ar" dir="rtl" className="text-2xl text-amber-300">{currentJuzNumber > 0 ? `الجزء ${new Intl.NumberFormat("ar-EG").format(currentJuzNumber)}` : "القرآن الكريم"}</span></div>
            <p className="mt-2 text-xs text-zinc-400">{currentJuzNumber > 0 ? `Sayfa ${currentJuzStart} – ${currentJuzEnd}` : "İlk sayfa ilerlemenizi kaydedin."}</p>
            <div className="mt-5 flex justify-between text-xs font-medium"><span className="text-zinc-300">{currentJuzNumber > 0 ? `${Math.max(0, Math.min(currentJuzPages, progressLastPage - currentJuzStart + 1))} / ${currentJuzPages} sayfa` : "0 / 20 sayfa"}</span><span className="text-amber-200">%{Math.round(currentJuzProgress)}</span></div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-zinc-800"><div className="h-full rounded-full bg-amber-400 transition-[width]" style={{ width: `${currentJuzProgress}%` }}/></div>
            <div className="mt-5 border-t border-zinc-800 pt-4">
              <div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">İlerleme kaydı</p><p className="mt-1 text-xs font-medium capitalize text-zinc-200">{formatDate(selectedDate, { weekday: "long", day: "numeric", month: "long" })}</p></div><BookOpen className="h-4 w-4 shrink-0 text-emerald-300"/></div>
              {readingQuery.isError ? <div role="alert" className="mt-3 rounded-lg border border-rose-900/50 bg-rose-950/20 p-3 text-xs text-rose-300"><p>{getErrorMessage(readingQuery.error, "read")}</p><button type="button" onClick={() => void readingQuery.refetch()} className="mt-2 underline">Yeniden dene</button></div> : <>
                <p className="mt-3 text-[11px] text-zinc-500">{selectedStartPage === 0 ? "Okumaya 1. sayfadan başlanır." : `Okumaya ${selectedStartPage + 1}. sayfadan devam edilir.`}</p>
                <label className="mt-3 block text-xs font-medium text-zinc-300" htmlFor="quran-last-page">Son okunan sayfa</label>
                <div className="mt-1.5 flex items-center gap-2"><input ref={lastPageInputRef} id="quran-last-page" type="number" min={minRecordablePage} max={TOTAL_PAGES} placeholder={`${minRecordablePage}–${TOTAL_PAGES}`} inputMode="numeric" value={lastPageInput} onChange={event => { const value = event.target.value; setLastPageInput(value === "" ? "" : String(Math.min(TOTAL_PAGES, Math.max(minRecordablePage, Number(value))))); }} className="h-11 min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-base font-semibold tabular-nums text-zinc-100 outline-none focus:border-emerald-600"/><span className="text-xs text-zinc-500">/ {TOTAL_PAGES}</span></div>
                <RangeInput aria-label="Okunan son sayfa" aria-valuetext={`Son okunan sayfa ${rangePage}; bu kayıtta ${pagesRead} sayfa`} min={minRecordablePage} max={TOTAL_PAGES} step={1} value={rangePage} disabled={startPageQuery.isLoading || minRecordablePage > TOTAL_PAGES} onChange={event => setLastPageInput(String(Math.max(minRecordablePage, Number(event.target.value))))} accent="emerald" className="mt-4"/>
                <div className="mt-2 flex justify-between text-[10px] tabular-nums text-zinc-500"><span>Başlangıç {selectedStartPage + 1}. sayfa</span><span>Bu kayıtta {pagesRead} sayfa</span></div>
                {startPageQuery.isError && <p role="alert" className="mt-3 text-xs text-rose-300">Önceki sayfa bilgisi alınamadı. {getErrorMessage(startPageQuery.error, "read")}</p>}
                <div className="mt-4 flex items-center justify-between gap-3">{selectedEntry ? <button type="button" aria-label="Günlük kaydı sil" disabled={deleteMutation.isPending} onClick={() => deleteMutation.mutate()} className="inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-xs text-zinc-500 hover:text-rose-300 disabled:opacity-50"><Trash2 className="h-4 w-4"/>Kaydı sil</button> : <span/>}<button type="button" disabled={saveMutation.isPending || startPageQuery.isLoading || startPageQuery.isError || !lastPageInput || !Number.isInteger(Number(lastPageInput)) || Number(lastPageInput) <= selectedStartPage || Number(lastPageInput) > TOTAL_PAGES} onClick={() => saveMutation.mutate({ date: selectedDate, lastPage: Number(lastPageInput) })} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 text-xs font-semibold text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50">{saveMutation.isPending ? <LoaderCircle className="h-4 w-4 animate-spin"/> : <Save className="h-4 w-4"/>}İlerlemeyi kaydet</button></div>
              </>}
            </div>
            <div className="mt-3"><button type="button" disabled={currentJuzNumber <= 0 || currentJuzEnd <= progressLastPage || saveMutation.isPending} onClick={() => { setSelectedDate(currentDate); setLastPageInput(String(currentJuzEnd)); saveMutation.mutate({ date: currentDate, lastPage: currentJuzEnd }); }} className="min-h-11 w-full rounded-xl border border-emerald-800 px-4 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-950/40 disabled:cursor-not-allowed disabled:opacity-40">Cüzü tamamladım olarak işaretle</button></div>
          </section>
        </aside>
      </div>
    </section>
  );
};
