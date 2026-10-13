import React, { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Check, CloudSun, LoaderCircle, Moon, Sunrise, Sun, Sunset } from "lucide-react";
import { apiClient, ApiRequestError, PrayerTrackingDayDto, UpsertPrayerTrackingPayload } from "@personalhub/api-client";
import { toast } from "sonner";
import { CalendarGrid, CalendarNavigation, DateInput } from "../../../shared/ui";

type PrayerPeriod = "daily" | "weekly" | "monthly" | "yearly";
type PrayerField = keyof Omit<PrayerTrackingDayDto, "date" | "updatedAt">;
type PrayerPartColumn = "beforeSunnah" | "fard" | "afterSunnah" | "witr";

const PERIODS: Array<{ key: PrayerPeriod; label: string }> = [
  { key: "daily", label: "Günlük" },
  { key: "weekly", label: "Haftalık" },
  { key: "monthly", label: "Aylık" },
  { key: "yearly", label: "Yıllık" },
];
const PRAYERS: Array<{ label: string; parts: Array<{ field: PrayerField; title: string; rakah: number; column: PrayerPartColumn }> }> = [
  { label: "Sabah", parts: [{ field: "fajrSunnahBefore", title: "Sünnet", rakah: 2, column: "beforeSunnah" }, { field: "fajrFard", title: "Farz", rakah: 2, column: "fard" }] },
  { label: "Öğle", parts: [{ field: "dhuhrSunnahBefore", title: "İlk sünnet", rakah: 4, column: "beforeSunnah" }, { field: "dhuhrFard", title: "Farz", rakah: 4, column: "fard" }, { field: "dhuhrSunnahAfter", title: "Son sünnet", rakah: 2, column: "afterSunnah" }] },
  { label: "İkindi", parts: [{ field: "asrSunnahBefore", title: "Sünnet", rakah: 4, column: "beforeSunnah" }, { field: "asrFard", title: "Farz", rakah: 4, column: "fard" }] },
  { label: "Akşam", parts: [{ field: "maghribFard", title: "Farz", rakah: 3, column: "fard" }, { field: "maghribSunnahAfter", title: "Son sünnet", rakah: 2, column: "afterSunnah" }] },
  { label: "Yatsı", parts: [{ field: "ishaSunnahBefore", title: "İlk sünnet", rakah: 4, column: "beforeSunnah" }, { field: "ishaFard", title: "Farz", rakah: 4, column: "fard" }, { field: "ishaSunnahAfter", title: "Son sünnet", rakah: 2, column: "afterSunnah" }, { field: "ishaWitr", title: "Vitir", rakah: 3, column: "witr" }] },
];
const TOTAL_PARTS = PRAYERS.reduce((count, prayer) => count + prayer.parts.length, 0);
const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

function dateKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

function todayInTimeZone(timeZoneId: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: timeZoneId, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${value.year}-${value.month}-${value.day}`;
}

function dateRange(period: PrayerPeriod, selectedDate: string): { from: string; to: string } {
  const [year = 1970, month = 1, day = 1] = selectedDate.split("-").map(Number);
  const selected = new Date(Date.UTC(year, month - 1, day));
  if (period === "daily") return { from: selectedDate, to: selectedDate };
  if (period === "weekly") {
    const start = new Date(selected);
    start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 6);
    return { from: dateKey(start), to: dateKey(end) };
  }
  if (period === "monthly") return { from: dateKey(new Date(Date.UTC(year, month - 1, 1))), to: dateKey(new Date(Date.UTC(year, month, 0))) };
  return { from: `${year}-01-01`, to: `${year}-12-31` };
}

function shiftDate(value: string, period: PrayerPeriod, direction: number): string {
  const [year = 1970, month = 1, day = 1] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (period === "daily") date.setUTCDate(date.getUTCDate() + direction);
  if (period === "weekly") date.setUTCDate(date.getUTCDate() + 7 * direction);
  if (period === "monthly" || period === "yearly") {
    const targetYear = year + (period === "yearly" ? direction : 0);
    const targetMonth = month - 1 + (period === "monthly" ? direction : 0);
    const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
    return dateKey(new Date(Date.UTC(targetYear, targetMonth, Math.min(day, lastDay))));
  }
  return dateKey(date);
}

function daysForMonth(year: number, monthIndex: number): Array<string | null> {
  const first = new Date(Date.UTC(year, monthIndex, 1));
  const count = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const offset = (first.getUTCDay() + 6) % 7;
  return [...Array<string | null>(offset).fill(null), ...Array.from({ length: count }, (_, index) => dateKey(new Date(Date.UTC(year, monthIndex, index + 1))))];
}

function completedCount(day?: PrayerTrackingDayDto): number {
  if (!day) return 0;
  return PRAYERS.reduce((count, prayer) => count + prayer.parts.reduce((sum, part) => sum + Number(day[part.field]), 0), 0);
}

function formatDate(value: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("tr-TR", { ...options, timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`));
}

function getLoadErrorMessage(error: unknown): string {
  if (error instanceof TypeError)
    return "API sunucusuna ulaşılamadı. PersonalHub API'nin http://localhost:5000 adresinde çalıştığını kontrol edin.";
  if (error instanceof ApiRequestError && error.status === 401)
    return "Oturum doğrulanamadı. Oturumu yenileyip tekrar deneyin.";
  if (error instanceof ApiRequestError && error.status >= 500)
    return "Sunucu namaz kayıtlarını okuyamadı. API günlüğünü kontrol edin; namaz takibi tablosu eksikse AddPrayerTrackingDays geçişi uygulanmalıdır.";
  return error instanceof Error ? error.message : "Namaz kayıtları alınamadı.";
}

export const PrayerTracker: React.FC = () => {
  const queryClient = useQueryClient();
  const [period, setPeriod] = useState<PrayerPeriod>("monthly");
  const [selectedDate, setSelectedDate] = useState(() => todayInTimeZone("Europe/Istanbul"));
  const { data: userPreferences } = useQuery({ queryKey: ["user-preferences"], queryFn: () => apiClient.getUserPreferences().then((response) => response.data) });
  useEffect(() => {
    if (userPreferences?.timeZoneId) setSelectedDate(todayInTimeZone(userPreferences.timeZoneId));
  }, [userPreferences?.timeZoneId]);

  const range = useMemo(() => dateRange(period, selectedDate), [period, selectedDate]);
  const trackingQuery = useQuery({
    queryKey: ["islam-prayer-tracking", range.from, range.to],
    queryFn: () => apiClient.getPrayerTracking(range.from, range.to).then((response) => response.data),
  });
  const saveMutation = useMutation({
    mutationFn: (payload: UpsertPrayerTrackingPayload) => apiClient.savePrayerTracking(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["islam-prayer-tracking"] }),
    onError: (error) => toast.error(`Namaz kaydı kaydedilemedi. ${getLoadErrorMessage(error)}`),
  });

  const daysByDate = useMemo(() => new Map((trackingQuery.data ?? []).map((day) => [day.date, day])), [trackingQuery.data]);
  const selectedDay = daysByDate.get(selectedDate);
  const doneCount = completedCount(selectedDay);
  const retryLoading = () => void trackingQuery.refetch();
  const header = period === "daily"
    ? formatDate(selectedDate, { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    : period === "weekly"
      ? `${formatDate(range.from, { day: "numeric", month: "short" })} – ${formatDate(range.to, { day: "numeric", month: "short", year: "numeric" })}`
      : period === "monthly"
        ? formatDate(selectedDate, { month: "long", year: "numeric" })
        : selectedDate.slice(0, 4);

  const saveField = (field: PrayerField, checked: boolean) => {
    const current = selectedDay ?? {
      date: selectedDate,
      fajrSunnahBefore: false, fajrFard: false, dhuhrSunnahBefore: false, dhuhrFard: false, dhuhrSunnahAfter: false,
      asrSunnahBefore: false, asrFard: false, maghribFard: false, maghribSunnahAfter: false,
      ishaSunnahBefore: false, ishaFard: false, ishaSunnahAfter: false, ishaWitr: false,
      updatedAt: new Date().toISOString(),
    } satisfies PrayerTrackingDayDto;
    saveMutation.mutate({ ...current, [field]: checked });
  };

  const renderPrayerControl = (part: (typeof PRAYERS)[number]["parts"][number]) => {
    const checked = selectedDay?.[part.field] ?? false;
    const category = part.column === "fard" ? "Farz" : part.column === "witr" ? "Vitir" : "Sünnet";
    return <label key={part.field} className={`group flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border px-2.5 transition-all focus-within:outline-none focus-within:ring-2 focus-within:ring-emerald-500/50 ${checked ? "border-emerald-800/60 bg-emerald-950/40 text-zinc-100" : "border-zinc-800/80 bg-zinc-900/35 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/60"}`}>
      <span className="flex shrink-0 items-center">
        <input type="checkbox" aria-label={`${part.title}, ${part.rakah} rekât`} checked={checked} disabled={trackingQuery.isLoading || saveMutation.isPending} onChange={(event) => saveField(part.field, event.target.checked)} className="peer sr-only" />
        <span aria-hidden="true" className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${checked ? "border-emerald-600 bg-emerald-600 text-white" : "border-zinc-600 bg-zinc-950 text-transparent group-hover:border-zinc-500"}`}><Check className="h-3 w-3" /></span>
      </span>
      <span className="flex min-w-0 flex-col gap-0.5"><span className="truncate text-xs font-medium leading-tight">{category}</span><span className={`whitespace-nowrap text-[10px] tabular-nums ${checked ? "text-emerald-200/80" : "text-zinc-500"}`}>{part.rakah} rekât</span></span>
    </label>;
  };

  const renderSelectedDayDetails = () => (
    <section aria-label="Seçilen günün namaz takibi" className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-950/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h4 className="text-base font-semibold capitalize text-zinc-100">{formatDate(selectedDate, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</h4>
          <p className="mt-1 text-sm text-zinc-500">Namaz takibi</p>
        </div>
        <p className="text-sm tabular-nums text-zinc-400"><span className="font-semibold text-zinc-100">{doneCount}</span> / {TOTAL_PARTS} bölüm</p>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-zinc-800" role="progressbar" aria-label="Günlük takip ilerlemesi" aria-valuemin={0} aria-valuemax={TOTAL_PARTS} aria-valuenow={doneCount}>
        <div className="h-full rounded-full bg-emerald-600 transition-[width]" style={{ width: `${doneCount / TOTAL_PARTS * 100}%` }} />
      </div>
      {trackingQuery.isLoading && <p role="status" className="text-sm text-zinc-500">Günlük kayıt yükleniyor…</p>}
      {trackingQuery.isError ? <div role="alert" className="rounded-lg border border-red-900/50 bg-red-950/20 p-4 text-center text-sm text-red-300"><p>{getLoadErrorMessage(trackingQuery.error)}</p><button type="button" onClick={retryLoading} className="mt-3 min-h-10 rounded-md border border-red-800/60 px-3 text-red-200 hover:bg-red-900/30">Yeniden dene</button></div> : <>
        <div className="hidden overflow-hidden rounded-lg border border-zinc-800 md:block">
          <table className="w-full table-fixed text-left">
            <thead className="bg-zinc-900/80 text-xs font-medium text-zinc-500">
              <tr><th scope="col" className="w-[17%] px-3 py-3">Vakit</th><th scope="col" className="px-3 py-3">Takip</th></tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {PRAYERS.map((prayer) => {
                const PrayerIcon = prayer.label === "Sabah" ? Sunrise : prayer.label === "Öğle" ? Sun : prayer.label === "İkindi" ? CloudSun : prayer.label === "Akşam" ? Sunset : Moon;
                return <tr key={prayer.label} className="bg-zinc-950/20">
                <th scope="row" className="w-[19%] px-3 py-2.5 text-sm font-semibold text-zinc-200"><span className="flex items-center gap-2"><PrayerIcon aria-hidden="true" className="h-4 w-4 shrink-0 text-zinc-500" />{prayer.label}</span></th>
                <td className="px-2 py-1.5 align-middle"><div className="grid grid-cols-2 gap-2 lg:grid-cols-4">{prayer.parts.map(renderPrayerControl)}</div></td>
                </tr>;
              })}
            </tbody>
          </table>
        </div>
        <div className="space-y-2 md:hidden">
          {PRAYERS.map((prayer) => {
            const PrayerIcon = prayer.label === "Sabah" ? Sunrise : prayer.label === "Öğle" ? Sun : prayer.label === "İkindi" ? CloudSun : prayer.label === "Akşam" ? Sunset : Moon;
            return <article key={prayer.label} className="rounded-lg border border-zinc-800 bg-zinc-950/30 px-3 py-2">
            <h5 className="flex items-center gap-2 text-sm font-semibold text-zinc-200"><PrayerIcon aria-hidden="true" className="h-4 w-4 text-zinc-500" />{prayer.label}</h5>
            <div className="mt-2 grid grid-cols-2 gap-2">{prayer.parts.map(renderPrayerControl)}</div>
            </article>;
          })}
        </div>
      </>}
      {saveMutation.isPending && <p role="status" className="text-xs text-zinc-500">Kaydediliyor…</p>}
    </section>
  );

  const renderDayButton = (date: string, compact = false, onSelect?: () => void) => {
    const count = completedCount(daysByDate.get(date));
    const active = date === selectedDate;
    return <button key={date} type="button" onClick={() => { setSelectedDate(date); onSelect?.(); }} aria-pressed={active} aria-label={`${formatDate(date, { weekday: "long", day: "numeric", month: "long" })}: ${count}/${TOTAL_PARTS} işaretli`} className={`flex ${compact ? "min-h-6 rounded-sm" : "min-h-12 rounded-lg"} flex-col items-center justify-center border px-0.5 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${active ? "border-emerald-500 bg-emerald-500/10 text-emerald-100" : count === TOTAL_PARTS ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200" : count > 0 ? "border-amber-500/20 bg-amber-500/5 text-amber-100" : "border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700"}`}>
      <span className={compact ? "text-[10px]" : "text-xs"}>{Number(date.slice(-2))}</span>
      <span className="text-[9px] opacity-70">{count}/{TOTAL_PARTS}</span>
    </button>;
  };

  return (
      <section aria-labelledby="prayer-tracker-title" className="space-y-3 rounded-2xl border border-emerald-900/30 bg-zinc-900/80 p-3">
      <header className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <span className="rounded-xl border border-emerald-900/50 bg-emerald-950/40 p-2.5 text-emerald-300"><Moon className="h-5 w-5" /></span>
          <div><h3 id="prayer-tracker-title" className="text-sm font-semibold text-white">Namaz Takibi</h3><p className="mt-0.5 text-xs text-zinc-500">Beş vakit için sünnet ve farzları kişisel olarak işaretleyin.</p></div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Namaz takibi dönemi" className="flex rounded-lg border border-zinc-800 bg-zinc-950 p-1">
            {PERIODS.map((item) => <button key={item.key} type="button" onClick={() => setPeriod(item.key)} aria-pressed={period === item.key} className={`min-h-9 rounded-md px-2.5 text-[11px] ${period === item.key ? "bg-emerald-900/60 font-semibold text-emerald-200" : "text-zinc-400 hover:text-white"}`}>{item.label}</button>)}
          </div>
          <CalendarNavigation accent="emerald" title={header} onPrevious={() => setSelectedDate((date) => shiftDate(date, period, -1))} onNext={() => setSelectedDate((date) => shiftDate(date, period, 1))}>
            <DateInput aria-label="Takip tarihi" value={selectedDate} onChange={(event) => event.target.value && setSelectedDate(event.target.value)} controlSize="sm" className="h-8 w-8 cursor-pointer rounded-md border-0 bg-transparent p-0 opacity-70" />
          </CalendarNavigation>
        </div>
      </header>

      {period !== "daily" && <div className="space-y-2">
        {trackingQuery.isLoading ? <div role="status" className="flex min-h-20 items-center justify-center gap-2 text-xs text-zinc-500"><LoaderCircle className="h-4 w-4 animate-spin" />Takvim yükleniyor…</div>
          : trackingQuery.isError ? <div role="alert" className="rounded-lg border border-red-900/50 bg-red-950/20 p-4 text-center text-xs text-red-300"><p>{getLoadErrorMessage(trackingQuery.error)}</p><button type="button" onClick={retryLoading} className="mt-2 rounded-md border border-red-800/60 px-3 py-1.5 text-red-200 hover:bg-red-900/30">Yeniden dene</button></div>
          : period === "yearly" ? <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-6">{MONTHS.map((month, monthIndex) => {
            const days = daysForMonth(Number(selectedDate.slice(0, 4)), monthIndex);
            return <div key={month} className="rounded-lg border border-zinc-800 bg-zinc-950/40 p-1.5"><h4 className="mb-1 text-[10px] font-semibold text-zinc-300">{month}</h4><div className="mb-0.5 grid grid-cols-7 gap-0.5">{WEEKDAYS.map((weekday) => <span key={weekday} className="text-center text-[8px] text-zinc-600">{weekday.slice(0, 1)}</span>)}</div><div className="grid grid-cols-7 gap-0.5">{days.map((date, index) => date ? renderDayButton(date, true, () => setPeriod("daily")) : <span key={`blank-${monthIndex}-${index}`} />)}</div></div>;
          })}</div>
          : period === "monthly" ? <div className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(32rem,0.85fr)]">
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2"><div className="rounded-lg border border-zinc-800 bg-zinc-950/50 p-3"><p className="text-[10px] text-zinc-500">Takip edilen gün</p><p className="mt-1 text-sm font-semibold text-zinc-100">{trackingQuery.data?.filter((day) => completedCount(day) > 0).length ?? 0}</p></div><div className="rounded-lg border border-zinc-800 bg-zinc-950/50 p-3"><p className="text-[10px] text-zinc-500">İşaretlenen bölüm</p><p className="mt-1 text-sm font-semibold text-zinc-100">{trackingQuery.data?.reduce((sum, day) => sum + completedCount(day), 0) ?? 0}</p></div><div className="rounded-lg border border-zinc-800 bg-zinc-950/50 p-3"><p className="text-[10px] text-zinc-500">Günlük ortalama</p><p className="mt-1 text-sm font-semibold text-zinc-100">{Math.round(((trackingQuery.data?.reduce((sum, day) => sum + completedCount(day), 0) ?? 0) / (new Date(Date.UTC(Number(selectedDate.slice(0, 4)), Number(selectedDate.slice(5, 7)), 0)).getUTCDate() * TOTAL_PARTS)) * 100)}%</p></div></div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/40 p-3 sm:p-4"><CalendarGrid weekdays={WEEKDAYS} weekdayClassName="py-2">{daysForMonth(Number(selectedDate.slice(0, 4)), Number(selectedDate.slice(5, 7)) - 1).map((date, index) => date ? renderDayButton(date) : <span key={`blank-${index}`} />)}</CalendarGrid><div className="mt-3 flex flex-wrap gap-3 border-t border-zinc-800 pt-3 text-[10px] text-zinc-500"><span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-amber-400" />Kısmi takip</span><span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-emerald-400" />Tüm bölümler</span></div></div>
            </div>
            <div className="xl:sticky xl:top-4 xl:self-start">{renderSelectedDayDetails()}</div>
          </div>
          : <div className="rounded-xl border border-zinc-800 bg-zinc-950/40 p-3"><div className="mb-2 grid grid-cols-7 gap-1">{WEEKDAYS.map((weekday) => <span key={weekday} className="py-1 text-center text-[10px] text-zinc-500">{weekday}</span>)}</div><div className="grid grid-cols-7 gap-1">{Array.from({ length: 7 }, (_, index) => dateKey(new Date(Date.parse(`${range.from}T00:00:00Z`) + index * 86_400_000))).map((date) => renderDayButton(date))}</div></div>}
      </div>}

      {(period === "daily" || period === "weekly") && renderSelectedDayDetails()}
      <div className="flex items-center justify-between gap-3 text-[10px] text-zinc-500"><span><CalendarDays className="mr-1 inline h-3.5 w-3.5" />Seçilen günlere dokunarak geçmiş kayıtları düzenleyebilirsiniz.</span>{saveMutation.isPending && <span role="status">Kaydediliyor…</span>}</div>
    </section>
  );
};
