import React, { useEffect, useMemo, useState } from "react";
import { CircleCheck, Minus, Plus, RotateCcw, Sparkles, Trash2 } from "lucide-react";

type DhikrGoal = { id: string; phrase: string; target: number; count: number; countDate: string };
const STORAGE_KEY = "personalhub.islam.dhikr-goals.v1";
const PRESETS = ["Sübhanallah", "Elhamdülillah", "Allahu ekber", "Estağfirullah"];
const localDateKey = () => { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`; };

function readGoals(): DhikrGoal[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as unknown;
    return Array.isArray(parsed) ? parsed.filter((item): item is DhikrGoal => !!item && typeof item.id === "string" && typeof item.phrase === "string" && Number.isFinite(item.target) && Number.isFinite(item.count) && typeof item.countDate === "string") : [];
  } catch { return []; }
}

export const DhikrGoalTracker: React.FC = () => {
  const today = localDateKey();
  const [goals, setGoals] = useState<DhikrGoal[]>(readGoals);
  const [phrase, setPhrase] = useState("");
  const [target, setTarget] = useState("33");
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(goals)); setStorageError(false); }
    catch { setStorageError(true); }
  }, [goals]);

  const todayGoals = useMemo(() => goals.map((goal) => goal.countDate === today ? goal : { ...goal, count: 0, countDate: today }), [goals, today]);
  useEffect(() => {
    if (todayGoals.some((goal, index) => goal !== goals[index])) setGoals(todayGoals);
  }, [todayGoals, goals]);

  const addGoal = (value = phrase) => {
    const cleanPhrase = value.trim();
    const countTarget = Math.floor(Number(target));
    if (!cleanPhrase || !Number.isFinite(countTarget) || countTarget < 1) return;
    setGoals((current) => [...current, { id: crypto.randomUUID(), phrase: cleanPhrase, target: Math.min(countTarget, 100_000), count: 0, countDate: today }]);
    setPhrase("");
  };
  const updateCount = (id: string, delta: number) => setGoals((current) => current.map((goal) => goal.id === id ? { ...goal, countDate: today, count: Math.max(0, (goal.countDate === today ? goal.count : 0) + delta) } : goal));
  const updateTarget = (id: string, value: string) => {
    const nextTarget = Math.floor(Number(value));
    if (!Number.isFinite(nextTarget) || nextTarget < 1) return;
    setGoals((current) => current.map((goal) => goal.id === id ? { ...goal, target: Math.min(nextTarget, 100_000) } : goal));
  };
  const removeGoal = (id: string) => setGoals((current) => current.filter((goal) => goal.id !== id));

  return <section aria-labelledby="dhikr-title" className="space-y-4 rounded-2xl border border-emerald-500/20 bg-zinc-900/70 p-4 sm:p-5">
    <header className="flex flex-wrap items-start justify-between gap-3"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-300"><Sparkles className="h-5 w-5" /></span><div><h3 id="dhikr-title" className="text-base font-semibold text-white">Kişisel zikir hedefleri</h3><p className="mt-0.5 text-xs text-zinc-400">Kendi hedefini belirle; sayacı isteğine göre kullan.</p></div></div><span className="rounded-full border border-zinc-700 px-2.5 py-1 text-[10px] text-zinc-400">Bugün · {today}</span></header>
    <div className="rounded-xl border border-emerald-500/15 bg-emerald-500/[0.06] p-3 text-[11px] leading-relaxed text-zinc-400">Sayaç ve adet hedefi kişisel takip içindir; dinî bir zorunluluk veya ibadetin kabul ölçüsü anlamına gelmez. Diyanet’in <a href="https://kurul.diyanet.gov.tr/tr/fetvalar/ibadet-dua-ve-tovbe/2d44a664-55e0-4392-a3be-aeb000d961f1/zikir/01933665-8478-78ca-7c96-1d44d187fc69" target="_blank" rel="noreferrer" className="underline decoration-emerald-500/50 underline-offset-2 hover:text-emerald-300">zikir ve sayı hakkındaki açıklamasını</a> inceleyebilirsin. Bu veriler bu cihazdaki tarayıcıda saklanır.</div>
    <form onSubmit={(event) => { event.preventDefault(); addGoal(); }} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_8rem_auto]">
      <label className="text-[11px] font-medium text-zinc-400">Zikir ifadesi<input value={phrase} onChange={(event) => setPhrase(event.target.value)} maxLength={100} placeholder="Örn. Estağfirullah" className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15" /></label>
      <label className="text-[11px] font-medium text-zinc-400">Kişisel hedef<input type="number" inputMode="numeric" min={1} max={100000} value={target} onChange={(event) => setTarget(event.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-xs tabular-nums text-zinc-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15" /></label>
      <button type="submit" disabled={!phrase.trim() || Number(target) < 1} className="inline-flex min-h-10 items-center justify-center gap-1.5 self-end rounded-lg bg-emerald-500 px-4 text-xs font-semibold text-emerald-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"><Plus className="h-4 w-4" />Hedef ekle</button>
    </form>
    <div className="flex flex-wrap gap-1.5" aria-label="Hızlı ifade seçenekleri">{PRESETS.map((preset) => <button key={preset} type="button" onClick={() => addGoal(preset)} className="min-h-8 rounded-full border border-zinc-700 px-3 text-[10px] text-zinc-400 transition hover:border-emerald-500/40 hover:text-emerald-300">+ {preset}</button>)}</div>
    {goals.length === 0 ? <div className="rounded-xl border border-dashed border-zinc-700 px-4 py-10 text-center"><Sparkles className="mx-auto h-5 w-5 text-zinc-500" /><p className="mt-2 text-xs font-medium text-zinc-300">Henüz kişisel hedef yok</p><p className="mt-1 text-[11px] text-zinc-500">Bir ifade yaz veya hızlı seçeneklerden ekle.</p></div> : <ul className="space-y-2">{todayGoals.map((goal) => {
      const progress = Math.min(100, Math.round(goal.count / goal.target * 100));
      return <li key={goal.id} className="rounded-xl border border-zinc-800 bg-zinc-950/40 p-3 sm:p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-zinc-100">{goal.phrase}</p><p className="mt-1 flex items-center gap-1.5 text-[10px] text-zinc-500">{goal.count >= goal.target ? <><CircleCheck className="h-3.5 w-3.5 text-emerald-400" />Kişisel hedef tamamlandı</> : `${progress}% · kişisel hedef`}</p></div><div className="flex items-center gap-2"><span className="font-mono text-sm tabular-nums text-zinc-200">{goal.count}<span className="text-zinc-500"> / </span></span><input type="number" min={1} max={100000} value={goal.target} onChange={(event) => updateTarget(goal.id, event.target.value)} aria-label={`${goal.phrase} kişisel hedef adedi`} className="h-9 w-16 rounded-lg border border-zinc-700 bg-zinc-950 px-2 text-center font-mono text-xs tabular-nums text-zinc-200 focus:border-emerald-500 focus:outline-none" /><button type="button" onClick={() => updateCount(goal.id, -1)} aria-label={`${goal.phrase} sayacını azalt`} className="grid h-9 w-9 place-items-center rounded-lg border border-zinc-700 text-zinc-400 hover:bg-zinc-800"><Minus className="h-3.5 w-3.5" /></button><button type="button" onClick={() => updateCount(goal.id, 1)} aria-label={`${goal.phrase} sayacını artır`} className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-500 text-emerald-950 transition hover:bg-emerald-400"><Plus className="h-4 w-4" /></button><button type="button" onClick={() => updateCount(goal.id, -goal.count)} aria-label={`${goal.phrase} sayacını sıfırla`} className="grid h-9 w-9 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"><RotateCcw className="h-3.5 w-3.5" /></button><button type="button" onClick={() => removeGoal(goal.id)} aria-label={`${goal.phrase} hedefini sil`} className="grid h-9 w-9 place-items-center rounded-lg text-zinc-500 hover:bg-rose-500/10 hover:text-rose-300"><Trash2 className="h-3.5 w-3.5" /></button></div></div><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-800" role="progressbar" aria-label={`${goal.phrase} kişisel hedef ilerlemesi`} aria-valuemin={0} aria-valuemax={goal.target} aria-valuenow={Math.min(goal.count, goal.target)}><div className="h-full rounded-full bg-emerald-500 transition-[width]" style={{ width: `${progress}%` }} /></div></li>;
    })}</ul>}
    {storageError && <p role="alert" className="text-[11px] text-rose-300">Tarayıcı kaydı yapılamadı. Bu sayfa açıkken sayaç çalışır; veriler kalıcı olmayabilir.</p>}
  </section>;
};
