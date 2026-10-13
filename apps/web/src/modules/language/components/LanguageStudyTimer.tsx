import React, { useEffect, useState } from "react";
import { BookOpen, Headphones, Mic2, PencilLine, Pause, Play, RotateCcw } from "lucide-react";

type LanguageActivity = "reading" | "listening" | "speaking" | "writing";
const ACTIVITIES: Array<{ value: LanguageActivity; label: string; icon: typeof BookOpen }> = [
  { value: "reading", label: "Okuma", icon: BookOpen },
  { value: "listening", label: "Dinleme", icon: Headphones },
  { value: "speaking", label: "Konuşma", icon: Mic2 },
  { value: "writing", label: "Yazma", icon: PencilLine },
];

interface LanguageStudyTimerProps {
  onComplete: (activityType: LanguageActivity, durationMinutes: number) => Promise<void>;
}

export const LanguageStudyTimer: React.FC<LanguageStudyTimerProps> = ({ onComplete }) => {
  const [activity, setActivity] = useState<LanguageActivity>("reading");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (startedAt === null) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [startedAt]);

  const elapsedSeconds = startedAt === null ? 0 : Math.floor((now - startedAt) / 1000);
  const time = `${String(Math.floor(elapsedSeconds / 60)).padStart(2, "0")}:${String(elapsedSeconds % 60).padStart(2, "0")}`;

  const finish = async () => {
    if (startedAt === null || isSaving) return;
    setIsSaving(true);
    try {
      await onComplete(activity, Math.max(1, Math.floor(elapsedSeconds / 60)));
      setStartedAt(null);
      setNow(Date.now());
    } finally {
      setIsSaving(false);
    }
  };

  return <section aria-label="Dil çalışma oturumu" className="rounded-2xl border border-purple-500/15 bg-gradient-to-br from-purple-500/[0.07] to-zinc-900/80 p-4 sm:p-5">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div><p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-purple-300">Dört beceriyi birlikte geliştir</p><h3 className="mt-1 text-sm font-semibold text-zinc-100">Çalışma oturumu</h3><p className="mt-1 text-xs text-zinc-500">Kısa ve düzenli çalışmalarla gerçek kullanım pratiği yapın.</p></div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Dil çalışma becerisi">{ACTIVITIES.map(({ value, label, icon: Icon }) => <button key={value} type="button" disabled={startedAt !== null} onClick={() => setActivity(value)} aria-pressed={activity === value} className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 text-xs transition-colors disabled:opacity-50 ${activity === value ? "border-purple-400/30 bg-purple-500/15 text-purple-200" : "border-zinc-700 bg-zinc-950/50 text-zinc-400 hover:text-zinc-200"}`}><Icon className="h-3.5 w-3.5" />{label}</button>)}</div>
      <div className="flex items-center gap-3 sm:ml-auto"><span role="timer" className="min-w-[4.5rem] font-mono text-lg font-semibold tabular-nums text-zinc-100">{time}</span>{startedAt === null ? <button type="button" onClick={() => { setNow(Date.now()); setStartedAt(Date.now()); }} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-purple-600 px-4 text-xs font-semibold text-white hover:bg-purple-500"><Play className="h-3.5 w-3.5 fill-current" />Başla</button> : <><button type="button" onClick={() => void finish()} disabled={isSaving || elapsedSeconds < 60} title={elapsedSeconds < 60 ? "Kaydetmek için en az 1 dakika çalışın" : undefined} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"><Pause className="h-3.5 w-3.5 fill-current" />{isSaving ? "Kaydediliyor" : "Bitir ve kaydet"}</button><button type="button" onClick={() => { setStartedAt(null); setNow(Date.now()); }} aria-label="Oturumu sıfırla" className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-white"><RotateCcw className="h-3.5 w-3.5" /></button></>}</div>
    </div>
  </section>;
};
