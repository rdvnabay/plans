import { useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BookOpen,
  CalendarDays, Check, Clock3, Dumbbell, Footprints, GraduationCap,
  Languages, Moon, RefreshCw, Sparkles, Target,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { apiClient, type DailyTimelineDay } from "@personalhub/api-client";
import type { StudySession } from "@personalhub/shared";
import { useModulePreferences } from "../../shared/ModulePreferencesContext";

type Period = "week" | "month";
type Metric = { label: string; current: number; previous: number; unit: string; higherIsBetter?: boolean; hasCurrent?: boolean; hasPrevious?: boolean; progress?: number; target?: number };

const MODULES = [
  { key: "exam", name: "Sınav", icon: GraduationCap, route: "/exams", tint: "text-indigo-300" },
  { key: "library", name: "Kitap okuma", icon: BookOpen, route: "/library", tint: "text-amber-300" },
  { key: "language", name: "Dil", icon: Languages, route: "/language", tint: "text-sky-300" },
  { key: "sports", name: "Spor", icon: Dumbbell, route: "/sports", tint: "text-orange-300" },
  { key: "islam", name: "Maneviyat", icon: Moon, route: "/islam", tint: "text-violet-300" },
  { key: "tech", name: "Teknoloji", icon: Activity, route: "/tech", tint: "text-teal-300" },
];

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function dateOffset(days: number) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - days);
  return dateKey(date);
}

function daysCount(period: Period) { return period === "week" ? 7 : 30; }

function sumModule(sessions: StudySession[], moduleKey: string, from: string, to: string, periodDays: number): Metric {
  const current = sessions.filter((s) => s.moduleType === moduleKey && dateKey(new Date(s.createdAt)) >= from && dateKey(new Date(s.createdAt)) <= to);
  const previous = sessions.filter((s) => s.moduleType === moduleKey && dateKey(new Date(s.createdAt)) >= dateOffset(daysCountForRange(from, to) * 2) && dateKey(new Date(s.createdAt)) < from);
  const activeDays = (items: StudySession[]) => new Set(items.map((s) => dateKey(new Date(s.createdAt)))).size;
  return { label: "Etkin gün", current: activeDays(current), previous: activeDays(previous), unit: "gün", higherIsBetter: true, target: periodDays };
}

function daysCountForRange(from: string, to: string) {
  return Math.max(1, Math.round((new Date(`${to}T12:00:00`).getTime() - new Date(`${from}T12:00:00`).getTime()) / 86_400_000) + 1);
}

function sleepMinutes(time: string) {
  const [hour = 0, minute = 0] = time.split(":").map(Number);
  return hour * 60 + minute;
}

function circularMean(values: number[]) {
  const radians = values.map((value) => (value / 1440) * Math.PI * 2);
  const x = radians.reduce((sum, value) => sum + Math.cos(value), 0);
  const y = radians.reduce((sum, value) => sum + Math.sin(value), 0);
  return ((Math.atan2(y, x) / (Math.PI * 2) * 1440) + 1440) % 1440;
}

function circularDistance(a: number, b: number) {
  const difference = Math.abs(a - b);
  return Math.min(difference, 1440 - difference);
}

function sleepScheduleDeviation(days: DailyTimelineDay[]) {
  if (days.length < 2) return null;
  const sleepTimes = days.map((day) => sleepMinutes(day.sleepTime));
  const wakeTimes = days.map((day) => sleepMinutes(day.wakeTime));
  const sleepMean = circularMean(sleepTimes), wakeMean = circularMean(wakeTimes);
  const deviations = [
    ...sleepTimes.map((value) => circularDistance(value, sleepMean)),
    ...wakeTimes.map((value) => circularDistance(value, wakeMean)),
  ];
  return average(deviations);
}

function average(values: number[]) { return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null; }

function formatPeriod(from: string, to: string) {
  const f = new Date(`${from}T12:00:00`), t = new Date(`${to}T12:00:00`);
  return `${f.toLocaleDateString("tr-TR", { day: "numeric", month: "short" })} – ${t.toLocaleDateString("tr-TR", { day: "numeric", month: "short" })}`;
}

function MetricCard({ metric, icon: Icon, name, route, tint }: { metric: Metric; icon: LucideIcon; name: string; route: string; tint: string }) {
  const difference = metric.current - metric.previous;
  const improved = metric.higherIsBetter === false ? difference < 0 : difference > 0;
  const unchanged = difference === 0;
  const hasCurrent = metric.hasCurrent ?? metric.current > 0;
  const hasPrevious = metric.hasPrevious ?? metric.previous > 0;
  const comparable = hasCurrent && hasPrevious;
  const label = !hasCurrent && !hasPrevious ? "Henüz kayıt yok" : hasCurrent && !hasPrevious ? "İlk kayıtlar" : !hasCurrent ? "Bu dönemde kayıt yok" : unchanged ? "Değişim yok" : improved ? "İyileşme" : "Takip edilebilir";
  const Indicator = comparable ? (unchanged ? Check : improved ? ArrowUpRight : ArrowDownRight) : Check;
  const progress = Math.max(0, Math.min(100, metric.progress ?? (metric.target ? (metric.current / metric.target) * 100 : 0)));
  const circumference = 2 * Math.PI * 19;
  const deltaText = metric.unit === "gün"
    ? `${difference > 0 ? "+" : difference < 0 ? "−" : ""}${Math.abs(difference)} gün`
    : `${difference < 0 ? "−" : difference > 0 ? "+" : ""}${Math.abs(difference)} dk sapma`;
  return (
    <article className="group rounded-2xl border border-zinc-800/90 bg-gradient-to-br from-zinc-900 to-zinc-900/70 p-4 shadow-sm transition hover:border-zinc-700 hover:shadow-lg hover:shadow-black/10">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5"><span className={`rounded-xl bg-zinc-800/80 p-2.5 ${tint}`}><Icon className="h-4 w-4" /></span><div className="min-w-0"><h3 className="truncate text-sm font-semibold text-zinc-100">{name}</h3><p className="mt-0.5 truncate text-[11px] text-zinc-500">{metric.label}</p></div></div>
        <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium ${!comparable ? "bg-zinc-800 text-zinc-400" : improved ? "bg-emerald-500/10 text-emerald-300" : unchanged ? "bg-zinc-800 text-zinc-300" : "bg-amber-500/10 text-amber-300"}`}><Indicator className="h-3 w-3" />{label}</span>
      </div>
      <div className="mt-5 flex items-center gap-4">
        <div className="relative h-[76px] w-[76px] shrink-0" role="img" aria-label={`${hasCurrent ? Math.round(progress) : 0}% dönem tutarlılığı`}>
          <svg viewBox="0 0 48 48" className="h-full w-full -rotate-90" aria-hidden="true"><circle cx="24" cy="24" r="19" fill="none" stroke="currentColor" strokeWidth="4" className="text-zinc-800" /><circle cx="24" cy="24" r="19" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className={hasCurrent ? "text-teal-400 transition-all duration-700" : "text-zinc-700"} strokeDasharray={circumference} strokeDashoffset={circumference * (1 - (hasCurrent ? progress : 0) / 100)} /></svg>
          <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-zinc-100">{hasCurrent ? `${Math.round(progress)}%` : "—"}</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">Bu dönem</p>
          <p className="mt-0.5 text-2xl font-semibold tracking-tight text-white">{hasCurrent ? metric.current : "—"}<span className="ml-1.5 text-xs font-normal text-zinc-400">{metric.unit === "gün" ? "gün" : "dk sapma"}</span></p>
          <p className="mt-1 text-[11px] text-zinc-500">Önceki dönem: {hasPrevious ? `${metric.previous} ${metric.unit === "gün" ? "gün" : "dk sapma"}` : "—"}</p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-zinc-800/80 pt-3">
        <span className={`text-[11px] font-medium ${!comparable ? "text-zinc-500" : improved ? "text-emerald-300" : unchanged ? "text-zinc-400" : "text-amber-300"}`}>{comparable ? `${deltaText} önceki döneme göre` : hasCurrent ? "Karşılaştırma için dönem biriktirin" : "Dönem kaydı bekleniyor"}</span>
        <NavLink to={route} aria-label={`${name} modülünü aç`} className="inline-flex items-center gap-1 text-xs text-zinc-400 transition group-hover:text-teal-300">Aç <ArrowRight className="h-3 w-3" /></NavLink>
      </div>
    </article>
  );
}

export function DailyCheckupPage() {
  const [period, setPeriod] = useState<Period>("week");
  const { enabledKeys } = useModulePreferences();
  const count = daysCount(period);
  const currentFrom = dateOffset(count - 1), currentTo = dateOffset(0);
  const previousFrom = dateOffset(count * 2 - 1), previousTo = dateOffset(count);

  const sessionsQuery = useQuery({ queryKey: ["daily-checkup-sessions"], queryFn: () => apiClient.getSessions().then((r) => ("data" in r ? r.data : [])), staleTime: 60_000 });
  const libraryQuery = useQuery({ queryKey: ["daily-checkup-library"], queryFn: () => apiClient.getLibrarySummary().then((r) => r.data), enabled: enabledKeys.has("library"), staleTime: 60_000 });
  const healthQuery = useQuery({ queryKey: ["daily-checkup-health", currentFrom, previousFrom], queryFn: () => apiClient.getHealthSummary(previousFrom, currentTo).then((r) => r.data), enabled: enabledKeys.has("health"), staleTime: 60_000 });

  const timelineQuery = useQuery({
    queryKey: ["daily-checkup-timeline", count],
    queryFn: async () => {
      const dates = Array.from({ length: count * 2 }, (_, index) => dateOffset(count * 2 - 1 - index));
      const rows: { date: string; day: DailyTimelineDay | null }[] = [];
      for (let index = 0; index < dates.length; index += 6) {
        const batch = dates.slice(index, index + 6);
        rows.push(...await Promise.all(batch.map(async (date) => ({ date, day: (await apiClient.getDailyTimelineDay(date)).data }))));
      }
      return rows.filter((row): row is { date: string; day: DailyTimelineDay } => row.day !== null);
    }, staleTime: 60_000,
  });

  const sessions = sessionsQuery.data ?? [];
  const timeline = timelineQuery.data ?? [];
  const sleepMetric = useMemo<Metric>(() => {
    const daysFor = (from: string, to: string) => timeline.filter((r) => r.date >= from && r.date <= to && r.day.sleepTime && r.day.wakeTime).map((r) => r.day);
    const current = sleepScheduleDeviation(daysFor(currentFrom, currentTo)), previous = sleepScheduleDeviation(daysFor(previousFrom, previousTo));
    return { label: "Yatış ve uyanış saatlerindeki ortalama sapma", current: current === null ? 0 : Math.round(current), previous: previous === null ? 0 : Math.round(previous), unit: "dk", higherIsBetter: false, hasCurrent: current !== null, hasPrevious: previous !== null, progress: current === null ? 0 : Math.max(0, 100 - (current / 180) * 100) };
  }, [timeline, currentFrom, currentTo, previousFrom, previousTo]);

  const bookMetric = useMemo<Metric>(() => {
    const sessionsForPeriod = (from: string, to: string) => (libraryQuery.data?.books ?? []).flatMap((book) => book.readingSessions).filter((s) => {
      const key = dateKey(new Date(s.createdAt)); return key >= from && key <= to;
    });
    const current = sessionsForPeriod(currentFrom, currentTo), previous = sessionsForPeriod(previousFrom, previousTo);
    return { label: "Okuma yapılan gün", current: new Set(current.map((s) => dateKey(new Date(s.createdAt)))).size, previous: new Set(previous.map((s) => dateKey(new Date(s.createdAt)))).size, unit: "gün", higherIsBetter: true, target: count };
  }, [libraryQuery.data, currentFrom, currentTo, previousFrom, previousTo]);

  const healthMetric = useMemo<Metric>(() => {
    const steps = healthQuery.data?.steps ?? [];
    const activeDays = (from: string, to: string) => steps.filter((s) => s.date.slice(0, 10) >= from && s.date.slice(0, 10) <= to && s.steps > 0).length;
    return { label: "Adım atılan gün", current: activeDays(currentFrom, currentTo), previous: activeDays(previousFrom, previousTo), unit: "gün", higherIsBetter: true, target: count };
  }, [healthQuery.data, currentFrom, currentTo, previousFrom, previousTo, count]);

  const moduleRows = MODULES.filter((module) => enabledKeys.has(module.key)).map((module) => ({ ...module, metric: sumModule(sessions, module.key, currentFrom, currentTo, count) }));
  const isLoading = sessionsQuery.isLoading || timelineQuery.isLoading || (enabledKeys.has("library") && libraryQuery.isLoading) || (enabledKeys.has("health") && healthQuery.isLoading);

  return (
    <div className="flex min-h-[calc(100dvh-7rem)] flex-col gap-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-teal-500/20 bg-teal-500/10 text-teal-300"><Sparkles className="h-5 w-5" /></span><div><h1 className="text-xl font-semibold tracking-tight text-zinc-100">Takip & Karşılaştırma</h1><p className="mt-1 text-xs text-zinc-500">Dönemleri karşılaştırın, devamlılığı ve gelişime açık alanları görün.</p></div></div>
        <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-900 p-1" role="group" aria-label="Karşılaştırma dönemi">
          {([ ["week", "Son 7 gün"], ["month", "Son 30 gün"] ] as const).map(([key, label]) => <button key={key} type="button" onClick={() => setPeriod(key)} aria-pressed={period === key} className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${period === key ? "bg-zinc-700 text-white" : "text-zinc-400 hover:text-zinc-200"}`}>{label}</button>)}
        </div>
      </header>
      <nav aria-label="Günlük akış sayfaları" className="flex gap-2 border-b border-zinc-800 pb-2">
        <NavLink to="/daily-flow" end className={({ isActive }) => `rounded-lg px-3 py-2 text-xs ${isActive ? "bg-zinc-800 text-white" : "text-zinc-400 hover:bg-zinc-900"}`}><CalendarDays className="mr-1.5 inline h-3.5 w-3.5" />Günlük plan</NavLink>
        <NavLink to="/daily-flow/checkup" className={({ isActive }) => `rounded-lg px-3 py-2 text-xs ${isActive ? "bg-zinc-800 text-white" : "text-zinc-400 hover:bg-zinc-900"}`}><Activity className="mr-1.5 inline h-3.5 w-3.5" />Takip & karşılaştırma</NavLink>
      </nav>
      <section aria-label="Dönem özeti" className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
        <div className="flex items-center gap-2 text-sm font-medium text-zinc-200"><CalendarDays className="h-4 w-4 text-teal-300" />Karşılaştırılan dönemler</div>
        <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2"><div><p className="text-zinc-500">Bu dönem</p><p className="mt-1 font-medium text-zinc-200">{formatPeriod(currentFrom, currentTo)}</p></div><div><p className="text-zinc-500">Önceki dönem</p><p className="mt-1 font-medium text-zinc-200">{formatPeriod(previousFrom, previousTo)}</p></div></div>
      </section>
      {isLoading ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-36 animate-pulse rounded-xl border border-zinc-800 bg-zinc-900" />)}</div> : <>
        <section aria-label="Günlük düzen" className="space-y-2"><div className="flex items-center gap-2"><Clock3 className="h-4 w-4 text-sky-300" /><h2 className="text-sm font-semibold text-zinc-200">Günlük düzen</h2></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <MetricCard metric={sleepMetric} icon={Clock3} name="Uyku düzeni" route="/daily-flow" tint="text-sky-300" />
          {enabledKeys.has("library") && <MetricCard metric={bookMetric} icon={BookOpen} name="Kitap okuma" route="/library" tint="text-amber-300" />}
          {enabledKeys.has("health") && <MetricCard metric={healthMetric} icon={Footprints} name="Günlük hareket" route="/health" tint="text-emerald-300" />}
        </div></section>
        <section aria-label="Modül devamlılığı" className="space-y-2"><div className="flex items-center gap-2"><Target className="h-4 w-4 text-teal-300" /><h2 className="text-sm font-semibold text-zinc-200">Modül devamlılığı</h2></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {moduleRows.map((module) => <MetricCard key={module.key} metric={module.metric} icon={module.icon} name={module.name} route={module.route} tint={module.tint} />)}
        </div></section>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 text-xs leading-relaxed text-zinc-500"><Check className="mr-2 inline h-3.5 w-3.5 text-teal-300" />Değerlendirmeler mevcut kayıtların dönem karşılaştırmasıdır. Uyku düzeni, günlük akıştaki yatış ve uyanış saatlerinin dönem içindeki tutarlılığıyla ölçülür; daha düşük sapma daha düzenli saatler demektir. Okuma devamlılığı kitap oturumlarından, modül devamlılığı çalışma kayıtlarından hesaplanır. Yeterli kayıt olmayan dönemler gelişim olarak yorumlanmaz.</div>
      </>}
      {!isLoading && (sessionsQuery.isError || timelineQuery.isError || libraryQuery.isError || healthQuery.isError) && <div className="flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-amber-200"><RefreshCw className="h-4 w-4" />Bazı modül verileri alınamadı; gösterilen karşılaştırma mevcut kayıtlarla sınırlı.</div>}
    </div>
  );
}
