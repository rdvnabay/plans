import React from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, CalendarCheck2, Clock3, RotateCcw, Sparkles } from "lucide-react";
import { apiClient, type IslamTopicProgressDto } from "@personalhub/api-client";

const todayInTimeZone = (timeZoneId: string) => {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: timeZoneId, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
};

const getDhikrSummary = (date: string): { total: number; activeCount: number } => {
  try {
    const items = JSON.parse(localStorage.getItem("personalhub.islam.dhikr-goals.v1") ?? "[]") as Array<{
      days?: Array<{ date?: string; count?: number }>;
      countDate?: string;
      count?: number;
    }>;
    if (!Array.isArray(items)) return { total: 0, activeCount: 0 };
    let total = 0;
    let activeCount = 0;
    items.forEach((item) => {
      const dayCount = Array.isArray(item.days)
        ? item.days.find((day) => day.date === date)?.count ?? 0
        : item.countDate === date ? item.count ?? 0 : 0;
      if (Number.isFinite(dayCount) && dayCount > 0) {
        total += dayCount;
        activeCount += 1;
      }
    });
    return { total, activeCount };
  } catch {
    return { total: 0, activeCount: 0 };
  }
};

export const IslamDailyFlow: React.FC<{ dueTopics: IslamTopicProgressDto[]; onPrayer: () => void; onQuran: () => void; onDhikr: () => void; onTopic: (topic: IslamTopicProgressDto) => void }> = ({ dueTopics, onPrayer, onQuran, onDhikr, onTopic }) => {
  const { data: preferences } = useQuery({ queryKey: ["user-preferences"], queryFn: () => apiClient.getUserPreferences().then((response) => response.data) });
  const today = todayInTimeZone(preferences?.timeZoneId ?? "Europe/Istanbul");
  const prayerQuery = useQuery({ queryKey: ["islam-prayer-tracking", today, today], queryFn: () => apiClient.getPrayerTracking(today, today).then((response) => response.data) });
  const quranQuery = useQuery({ queryKey: ["islam-quran-reading", today, today], queryFn: () => apiClient.getQuranReading(today, today).then((response) => response.data) });
  const prayer = prayerQuery.data?.[0];
  const prayerFields = prayer ? Object.entries(prayer).filter(([key]) => key !== "date" && key !== "updatedAt") : [];
  const prayerCount = prayerFields.filter(([, value]) => value === true).length;
  const quranEntry = quranQuery.data?.[0];
  const pages = quranEntry ? Math.max(0, quranEntry.lastPage - quranEntry.startPage) : 0;
  const dhikr = getDhikrSummary(today);

  return <div className="space-y-4">
    <section className="islam-theme-board islam-theme-board-emerald relative isolate overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-950 via-zinc-900 to-zinc-900 p-5 shadow-lg sm:p-6">
      <div className="pointer-events-none absolute -right-16 -top-24 -z-10 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-300">Kişisel takip</p><h3 className="mt-1 text-xl font-semibold tracking-tight text-white">Bugünün akışı</h3><p className="mt-1 text-xs text-zinc-400">İlerlemeni kendi ritminde takip et.</p></div><span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] text-zinc-300">{new Intl.DateTimeFormat("tr-TR", { weekday: "long", day: "numeric", month: "long" }).format(new Date(`${today}T12:00:00`))}</span></div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <button type="button" onClick={onPrayer} className="group rounded-xl border border-white/10 bg-white/[0.05] p-4 text-left transition hover:bg-white/[0.09]"><span className="flex items-center justify-between"><CalendarCheck2 className="h-4 w-4 text-emerald-300" /><ArrowRight className="h-3.5 w-3.5 text-zinc-500 transition group-hover:translate-x-0.5" /></span><span className="mt-3 block text-xs font-semibold text-white">Namaz takibi</span><span className="mt-1 block text-[11px] text-zinc-400">{prayerQuery.isLoading ? "Kayıt yükleniyor…" : prayerQuery.isError ? "Kayıt alınamadı" : `${prayerCount} bölüm işaretli`}</span></button>
        <button type="button" onClick={onQuran} className="group rounded-xl border border-white/10 bg-white/[0.05] p-4 text-left transition hover:bg-white/[0.09]"><span className="flex items-center justify-between"><BookOpen className="h-4 w-4 text-emerald-300" /><ArrowRight className="h-3.5 w-3.5 text-zinc-500 transition group-hover:translate-x-0.5" /></span><span className="mt-3 block text-xs font-semibold text-white">Kur’an okuma</span><span className="mt-1 block text-[11px] text-zinc-400">{quranQuery.isLoading ? "Kayıt yükleniyor…" : quranQuery.isError ? "Kayıt alınamadı" : pages > 0 ? `${pages} sayfa kaydedildi` : "Bugün için kayıt yok"}</span></button>
        <button type="button" onClick={onDhikr} className="group rounded-xl border border-white/10 bg-white/[0.05] p-4 text-left transition hover:bg-white/[0.09]"><span className="flex items-center justify-between"><Sparkles className="h-4 w-4 text-emerald-300" /><ArrowRight className="h-3.5 w-3.5 text-zinc-500 transition group-hover:translate-x-0.5" /></span><span className="mt-3 block text-xs font-semibold text-white">Zikir takibi</span><span className="mt-1 block text-[11px] text-zinc-400">{dhikr.total > 0 ? `${dhikr.total.toLocaleString("tr-TR")} tekrar · ${dhikr.activeCount} ifade` : "Bugün için kayıt yok"}</span></button>
        <button type="button" onClick={() => dueTopics[0] && onTopic(dueTopics[0])} disabled={!dueTopics.length} className="group rounded-xl border border-white/10 bg-white/[0.05] p-4 text-left transition hover:bg-white/[0.09] disabled:cursor-default disabled:opacity-70"><span className="flex items-center justify-between"><RotateCcw className="h-4 w-4 text-amber-300" /><ArrowRight className="h-3.5 w-3.5 text-zinc-500 transition group-hover:translate-x-0.5" /></span><span className="mt-3 block text-xs font-semibold text-white">İlim tekrarları</span><span className="mt-1 block truncate text-[11px] text-zinc-400">{dueTopics.length ? `${dueTopics.length} konu tekrar bekliyor · ${dueTopics[0]?.title}` : "Tekrar bekleyen konu yok"}</span></button>
      </div>
      <p className="mt-4 flex items-center gap-1.5 text-[10px] text-zinc-500"><Clock3 className="h-3 w-3" />Bu görünüm kişisel kayıtlarını özetler; puanlama veya karşılaştırma yapmaz.</p>
    </section>
  </div>;
};
