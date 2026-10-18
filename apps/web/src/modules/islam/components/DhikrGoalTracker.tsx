import React, { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";

type DhikrDay = { date: string; count: number };
type DhikrGoal = { id: string; phrase: string; target: number; days: DhikrDay[] };
type LegacyDhikrGoal = { id: string; phrase: string; target: number; count: number; countDate: string };
const STORAGE_KEY = "personalhub.islam.dhikr-goals.v1";
const PRESETS = ["Sübhanallah", "Elhamdülillah", "Allahu ekber", "Estağfirullah"];
const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

function localDateKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function dateFromKey(value: string): Date {
  const [year = 0, month = 1, day = 1] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

function keyFromDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatDate(value: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("tr-TR", options).format(dateFromKey(value));
}

function daysForMonth(year: number, monthIndex: number): Array<string | null> {
  const first = new Date(year, monthIndex, 1, 12);
  const count = new Date(year, monthIndex + 1, 0, 12).getDate();
  const offset = (first.getDay() + 6) % 7;
  return [...Array<string | null>(offset).fill(null), ...Array.from({ length: count }, (_, index) => keyFromDate(new Date(year, monthIndex, index + 1, 12)))];
}

function readGoals(): DhikrGoal[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item): DhikrGoal[] => {
      if (!item || typeof item.id !== "string" || typeof item.phrase !== "string" || !Number.isFinite(item.target)) return [];
      const rawDays = (item as Partial<DhikrGoal>).days;
      if (Array.isArray(rawDays)) {
        return [{ id: item.id, phrase: item.phrase, target: item.target, days: rawDays.filter((day): day is DhikrDay => !!day && typeof day.date === "string" && Number.isFinite(day.count)) }];
      }
      const legacy = item as Partial<LegacyDhikrGoal>;
      const days = typeof legacy.countDate === "string" && Number.isFinite(legacy.count) ? [{ date: legacy.countDate, count: legacy.count! }] : [];
      return [{ id: item.id, phrase: item.phrase, target: item.target, days }];
    });
  } catch { return []; }
}

export const DhikrGoalTracker: React.FC = () => {
  const today = localDateKey();
  const [goals, setGoals] = useState<DhikrGoal[]>(readGoals);
  const [selectedDate, setSelectedDate] = useState(today);
  const [visibleMonth, setVisibleMonth] = useState(() => { const date = dateFromKey(today); return new Date(date.getFullYear(), date.getMonth(), 1, 12); });
  const [phrase, setPhrase] = useState("");
  const [target, setTarget] = useState("33");
  const [duplicateMessage, setDuplicateMessage] = useState("");
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(goals)); setStorageError(false); }
    catch { setStorageError(true); }
  }, [goals]);

  const selectedGoals = useMemo(() => goals.map((goal) => ({ ...goal, count: goal.days.find((day) => day.date === selectedDate)?.count ?? 0 })), [goals, selectedDate]);
  const selectedTotal = selectedGoals.reduce((sum, goal) => sum + goal.count, 0);
  const completedGoals = selectedGoals.filter((goal) => goal.count >= goal.target).length;
  const monthDays = useMemo(() => daysForMonth(visibleMonth.getFullYear(), visibleMonth.getMonth()), [visibleMonth]);
  const dailyTotals = useMemo(() => {
    const totals = new Map<string, number>();
    goals.forEach((goal) => goal.days.forEach((day) => totals.set(day.date, (totals.get(day.date) ?? 0) + day.count)));
    return totals;
  }, [goals]);

  const addGoal = (value = phrase) => {
    const cleanPhrase = value.trim();
    const countTarget = Math.floor(Number(target));
    if (!cleanPhrase || !Number.isFinite(countTarget) || countTarget < 1) return;
    if (goals.some((goal) => goal.phrase.trim().toLocaleLowerCase("tr-TR") === cleanPhrase.toLocaleLowerCase("tr-TR"))) {
      setDuplicateMessage("Bu zikir zaten listede. Mevcut sayacını kullanabilirsin.");
      return;
    }
    setDuplicateMessage("");
    setGoals((current) => [...current, { id: crypto.randomUUID(), phrase: cleanPhrase, target: Math.min(countTarget, 100_000), days: [] }]);
    setPhrase("");
  };
  const updateCount = (id: string, delta: number) => setGoals((current) => current.map((goal) => {
    if (goal.id !== id) return goal;
    const count = Math.max(0, (goal.days.find((day) => day.date === selectedDate)?.count ?? 0) + delta);
    const days = goal.days.filter((day) => day.date !== selectedDate);
    if (count > 0) days.push({ date: selectedDate, count });
    return { ...goal, days };
  }));
  const updateTarget = (id: string, value: string) => {
    const nextTarget = Math.floor(Number(value));
    if (!Number.isFinite(nextTarget) || nextTarget < 1) return;
    setGoals((current) => current.map((goal) => goal.id === id ? { ...goal, target: Math.min(nextTarget, 100_000) } : goal));
  };
  const removeGoal = (id: string) => setGoals((current) => current.filter((goal) => goal.id !== id));
  const changeMonth = (direction: number) => setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + direction, 1, 12));

  return <section aria-labelledby="dhikr-title" className="space-y-3 rounded-2xl border border-emerald-900/30 bg-zinc-900/80 p-3">
    <header className="flex items-center gap-2.5 border-b border-zinc-800 pb-3"><span className="rounded-lg border border-emerald-900/50 bg-emerald-950/40 p-2 text-emerald-300"><Sparkles className="h-4 w-4" /></span><div><h3 id="dhikr-title" className="text-sm font-semibold text-white">Zikir Takibi</h3><p className="text-[10px] text-zinc-500">Takvimden gün seç, sayaçlarını kaydet.</p></div></header>
    <div className="grid min-w-0 grid-cols-[minmax(8.5rem,0.34fr)_minmax(0,1fr)] gap-2 sm:gap-3">
      <section aria-label="Zikir takvimi" className="min-w-0 rounded-xl border border-zinc-800 bg-zinc-900/60 p-2 sm:p-3">
        <div className="mb-3 flex items-center justify-between gap-2"><h4 className="text-xs font-semibold text-zinc-100">Takvim</h4><div className="flex items-center gap-1.5"><button type="button" onClick={() => changeMonth(-1)} aria-label="Önceki ay" className="grid h-7 w-7 place-items-center rounded-md border border-zinc-800 text-zinc-400 hover:bg-zinc-800"><ChevronLeft className="h-3.5 w-3.5" /></button><span className="min-w-24 text-center text-[11px] font-semibold text-zinc-200">{MONTHS[visibleMonth.getMonth()]} {visibleMonth.getFullYear()}</span><button type="button" onClick={() => changeMonth(1)} aria-label="Sonraki ay" className="grid h-7 w-7 place-items-center rounded-md border border-zinc-800 text-zinc-400 hover:bg-zinc-800"><ChevronRight className="h-3.5 w-3.5" /></button></div></div>
        <div className="grid grid-cols-7 gap-1">{WEEKDAYS.map((day) => <span key={day} className="py-1 text-center text-[9px] text-zinc-500">{day}</span>)}</div><div className="grid grid-cols-7 gap-1">{monthDays.map((date, index) => date ? <button key={date} type="button" onClick={() => setSelectedDate(date)} aria-pressed={date === selectedDate} aria-label={`${formatDate(date, { weekday: "long", day: "numeric", month: "long" })}: ${dailyTotals.get(date) ?? 0} zikir tekrarı`} className={`relative flex min-h-9 flex-col items-center justify-center rounded-md border px-0.5 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${date === selectedDate ? "border-emerald-500 bg-emerald-500/10 text-emerald-100" : dailyTotals.has(date) ? "border-emerald-800/60 bg-emerald-950/40 text-emerald-200" : "border-zinc-800/80 bg-zinc-950/40 text-zinc-400 hover:border-zinc-700"}`}><span className="text-[11px]">{Number(date.slice(-2))}</span>{dailyTotals.has(date) && <i className="absolute bottom-0.5 h-0.5 w-2 rounded-full bg-emerald-400" />}</button> : <span key={`blank-${index}`} />)}</div>
        <div className="mt-3 border-t border-zinc-800 pt-2 text-[10px] leading-relaxed text-zinc-500">Sayaç kişisel takip içindir. <a href="https://kurul.diyanet.gov.tr/tr/fetvalar/ibadet-dua-ve-tovbe/2d44a664-55e0-4392-a3be-aeb000d961f1/zikir/01933665-8478-78ca-7c96-1d44d187fc69" target="_blank" rel="noreferrer" className="text-emerald-300 underline underline-offset-2">Diyanet açıklaması</a> · Bu cihazda saklanır.</div>
      </section>
      <aside className="flex min-w-0 flex-col gap-3">
        <section aria-label="Seçilen günün özeti" className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-gradient-to-r from-zinc-900 to-zinc-950 px-4 py-3"><div><p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">{formatDate(selectedDate, { weekday: "long", day: "numeric", month: "long" })}</p><p className="mt-0.5 text-lg font-bold tabular-nums text-white">{selectedTotal.toLocaleString("tr-TR")} <span className="text-xs font-medium text-zinc-400">tekrar</span><span className="ml-3 text-xs font-medium text-zinc-500">{completedGoals}/{selectedGoals.length} hedef</span></p></div><CalendarDays className="h-4 w-4 shrink-0 text-emerald-300" /></section>
        <section className="min-w-0 rounded-xl border border-zinc-800 bg-zinc-900/60 p-3"><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h4 className="text-xs font-semibold text-zinc-100">Zikirler</h4><form onSubmit={(event) => { event.preventDefault(); addGoal(); }} className="flex min-w-0 flex-1 items-center justify-end gap-1.5 sm:flex-none"><input value={phrase} onChange={(event) => { setPhrase(event.target.value); setDuplicateMessage(""); }} maxLength={100} aria-label="Zikir ifadesi" placeholder="Yeni zikir ekle…" className="h-8 min-w-0 w-28 flex-1 rounded-md border border-zinc-700 bg-zinc-950 px-2 text-[11px] text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none sm:w-48 sm:flex-none" /><input type="number" min={1} max={100000} value={target} onChange={(event) => setTarget(event.target.value)} aria-label="Kişisel hedef" className="h-8 w-12 shrink-0 rounded-md border border-zinc-700 bg-zinc-950 px-1 text-center text-[11px] tabular-nums text-zinc-100 focus:border-emerald-500 focus:outline-none" /><button type="submit" disabled={!phrase.trim() || Number(target) < 1} aria-label="Zikir ekle" className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-40"><Plus className="h-4 w-4" /></button></form></div>
          {duplicateMessage && <p role="status" className="mb-2 text-[10px] text-amber-300">{duplicateMessage}</p>}
          {selectedGoals.length === 0 ? <div className="rounded-lg border border-dashed border-zinc-700 px-3 py-6 text-center text-[11px] text-zinc-500">Henüz zikir yok. Yukarıdan bir ifade ekle.</div> : <ul className="max-h-[min(52vh,34rem)] divide-y divide-zinc-800/80 overflow-y-auto">{selectedGoals.map((goal) => { const progress = Math.min(100, Math.round(goal.count / goal.target * 100)); return <li key={goal.id} className="flex items-center gap-3 py-2.5 first:pt-1 last:pb-1"><div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-2"><p className="truncate text-xs font-semibold text-zinc-100">{goal.phrase}</p><span className="shrink-0 font-mono text-[11px] tabular-nums text-zinc-300">{goal.count.toLocaleString("tr-TR")}<span className="text-zinc-600">/{goal.target.toLocaleString("tr-TR")}</span></span></div><div className="mt-1.5 h-1 overflow-hidden rounded-full bg-zinc-800" role="progressbar" aria-label={`${goal.phrase} kişisel hedef ilerlemesi`} aria-valuemin={0} aria-valuemax={goal.target} aria-valuenow={Math.min(goal.count, goal.target)}><div className="h-full rounded-full bg-emerald-500 transition-[width]" style={{ width: `${progress}%` }} /></div></div><div className="flex shrink-0 items-center gap-1"><button type="button" onClick={() => updateCount(goal.id, -1)} aria-label={`${goal.phrase} azalt`} className="grid h-8 w-8 place-items-center rounded-md border border-zinc-700 text-zinc-300 hover:bg-zinc-800"><Minus className="h-3 w-3" /></button><button type="button" onClick={() => updateCount(goal.id, 1)} aria-label={`${goal.phrase} artır`} className="grid h-8 w-9 place-items-center rounded-md bg-emerald-500 text-emerald-950 hover:bg-emerald-400"><Plus className="h-3.5 w-3.5" /></button><button type="button" onClick={() => updateCount(goal.id, -goal.count)} aria-label={`${goal.phrase} sayacını sıfırla`} className="grid h-8 w-7 place-items-center rounded-md text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"><RotateCcw className="h-3 w-3" /></button><button type="button" onClick={() => removeGoal(goal.id)} aria-label={`${goal.phrase} hedefini sil`} className="grid h-8 w-7 place-items-center rounded-md text-zinc-500 hover:bg-rose-500/10 hover:text-rose-300"><Trash2 className="h-3 w-3" /></button></div></li>; })}</ul>}
          {storageError && <p role="alert" className="mt-3 text-[11px] text-rose-300">Tarayıcı kaydı yapılamadı. Veriler kalıcı olmayabilir.</p>}
        </section>
      </aside>
    </div>
  </section>;
};
