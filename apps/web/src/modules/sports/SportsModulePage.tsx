import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, CreateSportSessionPayload, HuaweiSportImportItem, SportSessionDto } from "@personalhub/api-client";
import {
  Dumbbell,
  Watch,
  BarChart3,
  Target,
  Plus,
} from "lucide-react";
import { SportSessionModal } from "./components/SportSessionModal";
import { HuaweiImportModal } from "./components/HuaweiImportModal";
import { SportsCalendarView } from "./components/SportsCalendarView";
import { toast } from "sonner";
import { Calendar as CalendarViewIcon } from "lucide-react";
import { ModuleGoalsPanel, ModuleGoalsSection } from "../../shared/goals/module-goals-section";

function fmt(minutes: number): string {
  if (minutes < 60) return `${minutes} dk`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h} sa ${m} dk` : `${h} sa`;
}

export const SportsModulePage: React.FC = () => {
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<SportSessionDto | null>(null);
  const [isHuaweiModalOpen, setIsHuaweiModalOpen] = useState(false);
  const [timeframe, setTimeframe] = useState<"daily" | "weekly" | "monthly" | "yearly">("daily");
  const [activeTab, setActiveTab] = useState<"analytics" | "calendar" | "goals">("analytics");
  const [calendarSelectedDate, setCalendarSelectedDate] = useState<string | null>(null);
  const [newSessionDate, setNewSessionDate] = useState<string | undefined>();

  const queryClient = useQueryClient();

  // Genel Özet
  const { data: summaryData } = useQuery({
    queryKey: ["sports-summary"],
    queryFn: () => apiClient.getSportsSummary(),
  });

  // Dönemsel Analitik (Günlük, Haftalık, Aylık, Yıllık)
  const { data: analyticsData, isLoading: analyticsLoading, isError: analyticsError } = useQuery({
    queryKey: ["sports-analytics", timeframe],
    queryFn: () => apiClient.getSportsAnalytics(timeframe),
  });
  const { data: goalsData } = useQuery({
    queryKey: ["goals", "sports"],
    queryFn: () => apiClient.getGoals(),
  });

  // Seans Kaydetme (Doğrudan Veri Girişi)
  const recordSessionMutation = useMutation({
    mutationFn: async (vars: CreateSportSessionPayload) => {
      return apiClient.recordSportSession(vars);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sports-summary"] });
      queryClient.invalidateQueries({ queryKey: ["sports-analytics"] });
      queryClient.invalidateQueries({ queryKey: ["sports-calendar"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      setIsSessionModalOpen(false);
      setNewSessionDate(undefined);
      toast.success("Spor antrenmanı başarıyla kaydedildi!");
    },
    onError: () => toast.error("Antrenman kaydedilemedi."),
  });

  const updateSessionMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: CreateSportSessionPayload }) =>
      apiClient.updateSportSession(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sports-summary"] });
      queryClient.invalidateQueries({ queryKey: ["sports-analytics"] });
      queryClient.invalidateQueries({ queryKey: ["sports-calendar"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      setEditingSession(null);
      toast.success("Antrenman bilgileri güncellendi.");
    },
    onError: () => toast.error("Antrenman güncellenemedi."),
  });

  // Huawei Fit 3 Toplu İçe Aktarma
  const importHuaweiMutation = useMutation({
    mutationFn: async (activities: HuaweiSportImportItem[]) => {
      return apiClient.importHuaweiSportActivities({ activities });
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["sports-summary"] });
      queryClient.invalidateQueries({ queryKey: ["sports-analytics"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      setIsHuaweiModalOpen(false);
      const count = res?.count ?? res?.data?.length ?? 0;
      toast.success(`${count} adet Huawei Fit 3 aktivitesi başarıyla aktarıldı!`);
    },
    onError: () => toast.error("Huawei verileri aktarılırken hata oluştu."),
  });

  // Seans Silme
  const deleteSessionMutation = useMutation({
    mutationFn: (id: string) => apiClient.deleteSportSession(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sports-summary"] });
      queryClient.invalidateQueries({ queryKey: ["sports-analytics"] });
      queryClient.invalidateQueries({ queryKey: ["sports-calendar"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      toast.success("Antrenman kaydı silindi.");
    },
    onError: () => toast.error("Antrenman kaydı silinemedi."),
  });

  const summary = summaryData?.data;
  const analytics = analyticsData?.data;
  const records = summary?.personalRecords || [];
  const branchRows = (analytics?.branchBreakdown ?? []).map((branch) => ({
    ...branch,
    value: branch.totalMinutes,
  })).sort((a, b) => b.value - a.value);
  const branchTotal = branchRows.reduce((total, branch) => total + branch.value, 0);
  const activeDays = analytics?.activeDays ?? 0;
  const sessionCount = analytics?.totalSessions ?? 0;
  const weeklyGoal = goalsData?.data.goals.find(goal => goal.moduleKey === "sports" && goal.periodType === "weekly");
  const weeklyActivity = Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setHours(12, 0, 0, 0);
    day.setDate(day.getDate() - (6 - index));
    const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
    const entry = summary?.recentActivityHeatmap.find(item => item.date.slice(0, 10) === key);
    return { key, label: new Intl.DateTimeFormat("tr-TR", { weekday: "short" }).format(day), minutes: entry?.totalMinutes ?? 0, sessions: entry?.sessionCount ?? 0 };
  });

  return (
    <div className="flex min-h-[calc(100dvh-7rem)] flex-col gap-3 xl:h-[calc(100dvh-7rem)] xl:min-h-0 xl:overflow-hidden">
      {/* Üst Başlık & Aksiyon Butonları */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <h2 className="text-xl font-semibold text-white tracking-tight flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-emerald-400" />
            Spor & Antrenman Takibi
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Antrenman sıklığınızı, yükünüzü ve gelişiminizi takip edin; Huawei Fit 3 verilerinizi aktarın.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button onClick={() => setIsSessionModalOpen(true)} className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-zinc-950 shadow-sm transition-colors hover:bg-emerald-400"><Plus className="h-3.5 w-3.5"/>Antrenman ekle</button>
          {/* Huawei Fit 3 Import Butonu */}
          <button
            onClick={() => setIsHuaweiModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 font-medium text-xs rounded-lg border border-zinc-700/80 transition-colors"
          >
            <Watch className="w-3.5 h-3.5 text-emerald-400" />
            <span>Huawei Fit 3 İçe Aktar</span>
          </button>

          {/* Takvim, antrenman ekleme akışının ana giriş noktasıdır. */}
          <button
            onClick={() => {
              const now = new Date();
              const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
              setCalendarSelectedDate((current) => current ?? today);
              setActiveTab("calendar");
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded-lg transition-colors shadow-sm"
          >
            <CalendarViewIcon className="w-3.5 h-3.5" />
            <span>Takvimi Aç</span>
          </button>
        </div>
      </div>

      <div className="grid min-h-0 min-w-0 flex-1 gap-3 xl:grid-rows-[minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3 xl:sticky xl:top-4">
          <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Antrenman alanı</p>
          <nav aria-label="Spor takibi bölümleri" className="mt-2 space-y-1">
            {([
              ["analytics", BarChart3, "Genel Bakış"],
              ["calendar", CalendarViewIcon, "Takvim"],
            ] as const).map(([tab, Icon, label]) => (
              <button key={tab} onClick={() => setActiveTab(tab)} aria-current={activeTab === tab ? "page" : undefined}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs transition-colors ${activeTab === tab ? "border border-emerald-500/20 bg-emerald-500/10 font-semibold text-emerald-200" : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"}`}>
                <Icon className="h-4 w-4" />{label}
              </button>
            ))}
          </nav>
          <ModuleGoalsSection moduleKey="sports" selected={activeTab === "goals"} onSelect={() => setActiveTab("goals")} />
          {activeTab === "analytics" && <div className="mt-4 border-t border-zinc-800 pt-4">
            <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">İnceleme aralığı</p>
            <div className="mt-2 space-y-1">
              {([
                ["daily", "Günlük · 14 gün"],
                ["weekly", "Haftalık · 8 hafta"],
                ["monthly", "Aylık · 6 ay"],
              ] as const).map(([key, label]) => <button key={key} onClick={() => setTimeframe(key)} aria-pressed={timeframe === key}
                className={`w-full rounded-lg px-3 py-2 text-left text-xs ${timeframe === key ? "bg-zinc-800 font-semibold text-white" : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-100"}`}>{label}</button>)}
            </div>
          </div>}
        </aside>
        <section aria-label="Spor takibi içeriği" className="min-h-0 min-w-0 space-y-5 xl:overflow-y-auto">
      {activeTab === "goals" && <ModuleGoalsPanel moduleKey="sports" />}

      {activeTab === "goals" ? null : activeTab === "analytics" ? (
        <div className="space-y-4">
          {analyticsError && <p role="alert" className="rounded-lg border border-rose-900/70 bg-rose-950/30 p-3 text-xs text-rose-200">İstatistikler alınamadı. Yeniden denemek için sayfayı yenileyin.</p>}
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Bu haftanın özeti">
            <article className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4"><p className="text-xs text-zinc-400">Bu hafta</p><p className="mt-2 text-2xl font-semibold text-white">{fmt(summary?.currentWeekMinutes ?? 0)}</p><p className="mt-1 text-[11px] text-zinc-500">Antrenman süresi</p></article>
            <article className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4"><p className="text-xs text-zinc-400">Seçili dönem</p><p className="mt-2 text-2xl font-semibold text-white">{analyticsLoading ? "…" : `${sessionCount} seans`}</p><p className="mt-1 text-[11px] text-zinc-500">{analytics?.periods?.[0]?.dateRangeLabel ?? "Antrenman sayısı"}</p></article>
            <article className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4"><p className="text-xs text-zinc-400">Aktif gün</p><p className="mt-2 text-2xl font-semibold text-white">{analyticsLoading ? "…" : `${activeDays} gün`}</p><p className="mt-1 text-[11px] text-zinc-500">{summary?.streakDays ? `${summary.streakDays} günlük seri` : "Seçili dönemde"}</p></article>
            <article className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4"><p className="text-xs text-zinc-400">Toplam mesafe</p><p className="mt-2 text-2xl font-semibold text-white">{analyticsLoading ? "…" : `${(analytics?.totalDistanceKm ?? 0).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} km`}</p><p className="mt-1 text-[11px] text-zinc-500">{(analytics?.totalCalories ?? 0).toLocaleString("tr-TR")} kcal kayıtlı</p></article>
          </section>

          <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
            <article className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
              <div className="flex items-start justify-between gap-3"><div><h3 className="text-sm font-semibold text-white">Haftalık hedef</h3><p className="mt-1 text-[11px] text-zinc-500">Bu haftaki hareket süren</p></div><Target className="h-4 w-4 text-emerald-300"/></div>
              {weeklyGoal ? <><div className="mt-5 flex items-end justify-between gap-3"><p className="text-2xl font-semibold text-white">{fmt(summary?.currentWeekMinutes ?? 0)}</p><p className="text-xs text-zinc-400">/ {fmt(weeklyGoal.targetMinutes)}</p></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-800"><div className="h-full rounded-full bg-emerald-400 transition-[width]" style={{ width: `${Math.min(100, weeklyGoal.progressPercent)}%` }}/></div><p className="mt-2 text-[11px] text-zinc-500">{weeklyGoal.progressPercent >= 100 ? "Haftalık hedef tamamlandı. Harika iş!" : `Hedefin %${Math.round(weeklyGoal.progressPercent)}’i tamamlandı · ${fmt(Math.max(0, weeklyGoal.targetMinutes - (summary?.currentWeekMinutes ?? 0)))} kaldı`}</p></> : <><p className="mt-5 text-sm text-zinc-200">Kendi haftalık antrenman hedefini belirle.</p><button onClick={() => setActiveTab("goals")} className="mt-3 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-medium text-emerald-200 transition-colors hover:bg-zinc-800">Hedef belirle</button></>}
            </article>

            <article className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
              <div className="mb-4 flex items-start justify-between gap-3"><div><h3 className="text-sm font-semibold text-white">Son 7 gün</h3><p className="mt-1 text-[11px] text-zinc-500">Günlere göre aktif süre</p></div><span className="text-[11px] text-zinc-400">{fmt(weeklyActivity.reduce((sum, day) => sum + day.minutes, 0))}</span></div>
              <div className="grid h-32 grid-cols-7 items-end gap-2">{weeklyActivity.map(day => { const maximum = Math.max(1, ...weeklyActivity.map(item => item.minutes)); const percent = day.minutes ? Math.max(8, day.minutes / maximum * 100) : 3; return <div key={day.key} className="flex h-full min-w-0 flex-col items-center justify-end gap-2" title={`${day.minutes} dakika · ${day.sessions} seans`}><span className="text-[9px] tabular-nums text-zinc-500">{day.minutes ? day.minutes : ""}</span><div className="flex h-20 w-full items-end rounded-md bg-zinc-950 p-1"><div className={`w-full rounded-sm ${day.minutes ? "bg-emerald-400" : "bg-zinc-800"}`} style={{ height: `${percent}%` }}/></div><span className="text-[10px] capitalize text-zinc-500">{day.label}</span></div>; })}</div>
            </article>
          </section>

          <section className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
            <article className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/60">
              <div className="flex items-center justify-between gap-3 border-b border-zinc-800 px-4 py-3"><div><h3 className="text-sm font-semibold text-white">Son antrenmanlar</h3><p className="mt-1 text-[11px] text-zinc-500">Kayıtlı aktivite geçmişin</p></div><button onClick={() => setActiveTab("calendar")} className="text-[11px] font-medium text-emerald-300 hover:text-emerald-200">Takvim</button></div>
              {(summary?.recentSessions ?? []).length === 0 ? <div className="p-6 text-center"><p className="text-xs text-zinc-400">Henüz antrenman kaydı yok.</p><button onClick={() => setIsSessionModalOpen(true)} className="mt-3 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-zinc-950">İlk antrenmanı ekle</button></div> : <div className="divide-y divide-zinc-800/70">{summary?.recentSessions.slice(0, 5).map(session => <button key={session.id} onClick={() => setEditingSession(session)} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-zinc-800/40"><div className="flex min-w-0 items-center gap-3"><span className="rounded-lg bg-emerald-400/10 p-2 text-emerald-300"><Dumbbell className="h-4 w-4"/></span><div className="min-w-0"><p className="truncate text-xs font-medium text-zinc-100">{session.branch}</p><p className="mt-1 text-[10px] text-zinc-500">{new Date(session.sessionDate).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })}{session.distanceKm ? ` · ${session.distanceKm} km` : ""}{session.caloriesBurned ? ` · ${session.caloriesBurned} kcal` : ""}</p></div></div><span className="shrink-0 text-xs font-semibold tabular-nums text-zinc-200">{fmt(session.durationMinutes)}</span></button>)}</div>}
            </article>

            <article className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4"><div className="mb-3 flex items-start justify-between gap-3"><div><h3 className="text-sm font-semibold text-white">Branşların</h3><p className="mt-1 text-[11px] text-zinc-500">Seçili dönemde süreye göre</p></div><span className="text-[10px] text-zinc-500">{analytics?.periods?.[0]?.dateRangeLabel ?? ""}</span></div><div className="space-y-3">{branchRows.slice(0, 5).map(branch => { const percent = branchTotal ? branch.value / branchTotal * 100 : 0; return <div key={branch.branch}><div className="flex items-center justify-between gap-3 text-xs"><span className="truncate text-zinc-200">{branch.branch}</span><span className="shrink-0 text-zinc-400">{fmt(branch.totalMinutes)} · {branch.sessionCount} seans</span></div><div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-800"><div className="h-full rounded-full bg-emerald-400" style={{ width: `${Math.max(2, percent)}%` }}/></div></div>; })}{branchRows.length === 0 && <p className="py-6 text-center text-xs text-zinc-500">Bu dönemde branş dağılımı için kayıt yok.</p>}</div>
              {records.length > 0 && <div className="mt-4 border-t border-zinc-800 pt-3"><p className="mb-2 text-[11px] font-medium text-zinc-400">Kişisel rekor</p><div className="flex items-center justify-between gap-2"><span className="truncate text-xs text-zinc-200">{records[0]?.title} · {records[0]?.branch}</span><span className="shrink-0 text-xs font-semibold text-amber-300">{records[0]?.value} {records[0]?.unit}</span></div></div>}
            </article>
          </section>
        </div>      ) : activeTab === "calendar" ? (
        <SportsCalendarView
          selectedDate={calendarSelectedDate}
          onSelectDate={setCalendarSelectedDate}
          onAddSession={(date) => { setNewSessionDate(date); setIsSessionModalOpen(true); }}
          onEditSession={(session) => { setEditingSession(session); setIsSessionModalOpen(false); }}
          onDeleteSession={(id) => deleteSessionMutation.mutate(id)}
        />
      ) : null}
        </section>
      </div>

      {/* Seans Ekleme Modalı (Sayacsız, doğrudan veri girişi) */}
      {(isSessionModalOpen || editingSession) && (
        <SportSessionModal
          session={editingSession}
          onSaveSession={async (data) => {
            if (editingSession) {
              await updateSessionMutation.mutateAsync({ id: editingSession.id, payload: data });
              if (data.sessionDate) {
                const date = new Date(data.sessionDate);
                setCalendarSelectedDate(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`);
              }
            } else {
              await recordSessionMutation.mutateAsync(data);
            }
          }}
          initialDate={newSessionDate}
          onClose={() => { setIsSessionModalOpen(false); setEditingSession(null); setNewSessionDate(undefined); }}
        />
      )}

      {/* Huawei Fit 3 Akıllı Saat Veri İçe Aktarma Modalı */}
      {isHuaweiModalOpen && (
        <HuaweiImportModal
          onImport={async (activities) => {
            await importHuaweiMutation.mutateAsync(activities);
          }}
          onClose={() => setIsHuaweiModalOpen(false)}
        />
      )}
    </div>
  );
};
