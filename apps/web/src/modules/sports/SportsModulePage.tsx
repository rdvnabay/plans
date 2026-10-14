import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, CreateSportSessionPayload, HuaweiSportImportItem, SportSessionDto } from "@personalhub/api-client";
import {
  Dumbbell,
  Trophy,
  Clock,
  Calendar,
  Watch,
  BarChart3,
  Flame,
  Route,
  Target,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";
import { SportSessionModal } from "./components/SportSessionModal";
import { HuaweiImportModal } from "./components/HuaweiImportModal";
import { SportsCalendarView } from "./components/SportsCalendarView";
import { toast } from "sonner";
import { Calendar as CalendarViewIcon } from "lucide-react";
import { ModuleGoalsPanel, ModuleGoalsSection } from "../goals/ModuleGoalsSection";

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
  const [trendMetric, setTrendMetric] = useState<"duration" | "sessions" | "distance" | "calories">("duration");
  const [branchMetric, setBranchMetric] = useState<"duration" | "sessions">("duration");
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
      toast.success("Antrenman kaydı silindi.");
    },
    onError: () => toast.error("Antrenman kaydı silinemedi."),
  });

  const summary = summaryData?.data;
  const analytics = analyticsData?.data;
  const periods = analytics?.periods || [];
  const records = summary?.personalRecords || [];

  // Grafik verisi (Dönem bazlı dakika)
  const chartData = [...periods].reverse().map((p) => ({
    name: p.periodLabel,
    range: p.dateRangeLabel,
    dakika: p.totalMinutes,
    seans: p.sessionCount,
    mesafe: p.totalDistanceKm,
    kalori: p.totalCalories,
  }));
  const trendOptions = [
    { key: "duration" as const, label: "Süre", dataKey: "dakika", unit: "dk", color: "#10b981" },
    { key: "sessions" as const, label: "Seans", dataKey: "seans", unit: "seans", color: "#38bdf8" },
    ...(chartData.some((item) => item.mesafe > 0) ? [{ key: "distance" as const, label: "Mesafe", dataKey: "mesafe", unit: "km", color: "#818cf8" }] : []),
    ...(chartData.some((item) => item.kalori > 0) ? [{ key: "calories" as const, label: "Kalori", dataKey: "kalori", unit: "kcal", color: "#f59e0b" }] : []),
  ];
  const selectedTrend = trendOptions.find((option) => option.key === trendMetric) ?? trendOptions[0]!;
  const branchRows = (analytics?.branchBreakdown ?? []).map((branch) => ({
    ...branch,
    value: branchMetric === "duration" ? branch.totalMinutes : branch.sessionCount,
  })).sort((a, b) => b.value - a.value);
  const branchTotal = branchRows.reduce((total, branch) => total + branch.value, 0);
  const activeDays = analytics?.activeDays ?? 0;
  const sessionCount = analytics?.totalSessions ?? 0;
  const activeRate = timeframe === "daily" ? Math.round((activeDays / 14) * 100) : timeframe === "weekly" ? Math.round((activeDays / 56) * 100) : timeframe === "monthly" ? Math.round((activeDays / 180) * 100) : Math.round((activeDays / 1095) * 100);
  const topBranch = branchRows[0];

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
                ["yearly", "Yıllık · 3 yıl"],
              ] as const).map(([key, label]) => <button key={key} onClick={() => setTimeframe(key)} aria-pressed={timeframe === key}
                className={`w-full rounded-lg px-3 py-2 text-left text-xs ${timeframe === key ? "bg-zinc-800 font-semibold text-white" : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-100"}`}>{label}</button>)}
            </div>
          </div>}
        </aside>
        <section aria-label="Spor takibi içeriği" className="min-h-0 min-w-0 space-y-5 xl:overflow-y-auto">
      {activeTab === "goals" && <ModuleGoalsPanel moduleKey="sports" />}

      {/* Dönem özeti: sporcuların takip ettiği temel yük ve devamlılık metrikleri */}
      {activeTab === "analytics" && <div className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div><h3 className="text-sm font-semibold text-white">Antrenman özeti</h3><p className="mt-1 text-xs text-zinc-500">{analytics?.periods?.[0]?.dateRangeLabel ?? "Seçili dönem"} · verilerinizden hesaplandı</p></div>
          {analyticsError && <p role="status" className="text-xs text-rose-300">İstatistikler yüklenemedi.</p>}
        </div>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {[
            { label: "Antrenman süresi", value: analyticsLoading ? "…" : fmt(analytics?.totalMinutes ?? 0), detail: "Seçili dönemde toplam", icon: Clock, tone: "text-emerald-300", tint: "bg-emerald-400/10" },
            { label: "Antrenman", value: analyticsLoading ? "…" : `${sessionCount} seans`, detail: `Seans başına ${sessionCount ? fmt(Math.round((analytics?.totalMinutes ?? 0) / sessionCount)) : "—"}`, icon: Dumbbell, tone: "text-sky-300", tint: "bg-sky-400/10" },
            { label: "Devamlılık", value: analyticsLoading ? "…" : `${activeDays} gün`, detail: `Dönemin %${Math.min(100, activeRate)}’inde aktif`, icon: Target, tone: "text-violet-300", tint: "bg-violet-400/10" },
            { label: "Mesafe / enerji", value: analyticsLoading ? "…" : `${(analytics?.totalDistanceKm ?? 0).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} km`, detail: `${(analytics?.totalCalories ?? 0).toLocaleString("tr-TR")} kcal kayıtlı`, icon: Route, tone: "text-amber-300", tint: "bg-amber-400/10" },
          ].map(({ label, value, detail, icon: Icon, tone, tint }) => <article key={label} className="rounded-xl border border-zinc-800 bg-gradient-to-br from-zinc-900 to-zinc-900/60 p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2"><p className="text-xs font-medium text-zinc-400">{label}</p><span className={`rounded-lg p-2 ${tint} ${tone}`}><Icon className="h-4 w-4" /></span></div>
            <p className="mt-3 text-xl font-semibold tracking-tight text-white tabular-nums">{value}</p><p className="mt-1 text-[11px] text-zinc-500">{detail}</p>
          </article>)}
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3"><span className="rounded-lg bg-emerald-400/10 p-2 text-emerald-300"><Calendar className="h-4 w-4" /></span><div><p className="text-xs font-medium text-zinc-200">Haftalık antrenman süresi</p><p className="mt-0.5 text-[11px] text-zinc-500">{fmt(summary?.currentWeekMinutes ?? 0)} bu hafta · {summary?.streakDays ?? 0} günlük seri</p></div></div>
          <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3"><span className="rounded-lg bg-amber-400/10 p-2 text-amber-300"><Trophy className="h-4 w-4" /></span><div><p className="text-xs font-medium text-zinc-200">En sık çalışılan branş</p><p className="mt-0.5 text-[11px] text-zinc-500">{topBranch ? `${topBranch.branch} · ${topBranch.sessionCount} seans` : "Henüz branş verisi yok"}</p></div></div>
        </div>
      </div>}

      {activeTab === "goals" ? null : activeTab === "analytics" ? (
        <div className="space-y-6">
          {/* Dönemsel performans trendi */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-semibold text-white">Antrenman eğilimi</h3>
                </div>
                <p className="mt-1 text-[11px] text-zinc-500">Seçili inceleme aralığındaki değişimi karşılaştırın.</p>
              </div>
              <div className="flex flex-wrap gap-1 rounded-lg border border-zinc-800 bg-zinc-950/60 p-1" aria-label="Grafik metriği">
                {trendOptions.map((option) => <button key={option.key} onClick={() => setTrendMetric(option.key)} aria-pressed={selectedTrend.key === option.key}
                  className={`rounded-md px-2.5 py-1.5 text-[11px] transition-colors ${selectedTrend.key === option.key ? "bg-zinc-800 font-medium text-white" : "text-zinc-400 hover:text-white"}`}>{option.label}</button>)}
              </div>
            </div>

            <div className="h-64 w-full">
              {analyticsLoading ? (
                <div className="flex h-full items-center justify-center text-xs text-zinc-500">Analitik veriler yükleniyor…</div>
              ) : analyticsError ? (
                <div className="flex h-full items-center justify-center text-xs text-rose-400">Analitik veriler alınamadı. Yeniden yüklemeyi deneyin.</div>
              ) : !analytics?.totalSessions ? (
                <div className="flex items-center justify-center h-full text-zinc-500 text-xs">
                  Henüz veri bulunmuyor.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                    <XAxis dataKey="name" stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--chart-tooltip-bg)",
                        borderColor: "var(--chart-tooltip-border)",
                        borderRadius: "0.5rem",
                        color: "var(--chart-foreground)",
                        fontSize: "12px",
                      }}
                      labelFormatter={(label, payload) => payload?.[0]?.payload?.range ? `${label} · ${payload[0].payload.range}` : label}
                      formatter={(val: number) => [`${val} ${selectedTrend.unit}`, selectedTrend.label]}
                    />
                    <Bar dataKey={selectedTrend.dataKey} name={selectedTrend.label} fill={selectedTrend.color} radius={[5, 5, 0, 0]} maxBarSize={42} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Branş Dağılımı & Kişisel Rekorlar */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Branş Bazlı Dağılım */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
              <div className="mb-4 flex items-start justify-between gap-2">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-white"><Dumbbell className="w-4 h-4 text-emerald-400" />Branş dağılımı</h3>
                  <p className="mt-1 text-[11px] text-zinc-500">Seçili dönemin kayıtları</p>
                </div>
                <div className="flex gap-1 rounded-lg border border-zinc-800 bg-zinc-950/60 p-1">
                  {([ ["duration", "Süre"], ["sessions", "Seans"] ] as const).map(([key, label]) => <button key={key} onClick={() => setBranchMetric(key)} aria-pressed={branchMetric === key}
                    className={`rounded-md px-2 py-1 text-[10px] ${branchMetric === key ? "bg-zinc-800 text-white" : "text-zinc-500 hover:text-zinc-200"}`}>{label}</button>)}
                </div>
              </div>
              <div className="space-y-3">
                {branchRows.map((b) => {
                  const percentage = branchTotal ? (b.value / branchTotal) * 100 : 0;
                  return (
                  <div key={b.branch} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-300 font-medium">{b.branch}</span>
                      <span className="text-zinc-400 font-mono">
                        {branchMetric === "duration" ? fmt(b.totalMinutes) : `${b.sessionCount} seans`} <span className="text-zinc-600">· %{Math.round(percentage)}</span>
                      </span>
                    </div>
                    <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                );})}
                {branchRows.length === 0 && (
                  <p className="text-xs text-zinc-500 text-center py-4">Bu dönemde branş kaydı yok.</p>
                )}
              </div>
            </div>

            {/* Kişisel Rekorlar */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
              <div className="mb-3">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-white"><Trophy className="w-4 h-4 text-amber-400" />Kişisel rekorlar</h3>
                <p className="mt-1 text-[11px] text-zinc-500">Tüm zamanlardaki en iyi dereceler</p>
              </div>
              <div className="space-y-2">
                {records.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-800/40 border border-zinc-800 text-xs"
                  >
                    <div>
                      <p className="text-white font-medium">{r.title}</p>
                      <p className="text-[11px] text-zinc-500">{r.branch}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-amber-400 font-mono">
                        {r.value} {r.unit}
                      </span>
                      <p className="text-[10px] text-zinc-500">
                        {new Date(r.achievedAt).toLocaleDateString("tr-TR")}
                      </p>
                    </div>
                  </div>
                ))}
                {records.length === 0 && (
                  <p className="text-xs text-zinc-500 text-center py-4">Henüz kaydedilmiş rekor yok.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : activeTab === "calendar" ? (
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
