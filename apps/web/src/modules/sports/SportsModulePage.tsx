import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, HuaweiSportImportItem } from "@personalhub/api-client";
import {
  Dumbbell,
  Plus,
  Flame,
  Trophy,
  Clock,
  Activity,
  Trash2,
  Calendar,
  Watch,
  BarChart3,
  ListFilter,
  Navigation,
  ChevronDown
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
import { SportsComparisonView } from "./components/SportsComparisonView";
import { toast } from "sonner";
import { Calendar as CalendarViewIcon, GitCompare } from "lucide-react";

function fmt(minutes: number): string {
  if (minutes < 60) return `${minutes} dk`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h} sa ${m} dk` : `${h} sa`;
}

export const SportsModulePage: React.FC = () => {
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const [isHuaweiModalOpen, setIsHuaweiModalOpen] = useState(false);
  const [timeframe, setTimeframe] = useState<"daily" | "weekly" | "monthly" | "yearly">("daily");
  const [activeTab, setActiveTab] = useState<"analytics" | "calendar" | "compare" | "sessions">("analytics");

  const queryClient = useQueryClient();

  // Genel Özet
  const { data: summaryData } = useQuery({
    queryKey: ["sports-summary"],
    queryFn: () => apiClient.getSportsSummary(),
  });

  // Dönemsel Analitik (Günlük, Haftalık, Aylık, Yıllık)
  const { data: analyticsData, isLoading: isAnalyticsLoading } = useQuery({
    queryKey: ["sports-analytics", timeframe],
    queryFn: () => apiClient.getSportsAnalytics(timeframe),
  });

  // Seans Kaydetme (Doğrudan Veri Girişi)
  const recordSessionMutation = useMutation({
    mutationFn: async (vars: {
      branch: string;
      durationMinutes: number;
      distanceKm?: number;
      caloriesBurned?: number;
      notes?: string;
      sessionDate?: string;
    }) => {
      return apiClient.recordSportSession(vars);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sports-summary"] });
      queryClient.invalidateQueries({ queryKey: ["sports-analytics"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
      setIsSessionModalOpen(false);
      toast.success("Spor antrenmanı başarıyla kaydedildi!");
    },
    onError: () => toast.error("Antrenman kaydedilemedi."),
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
    dakika: p.totalMinutes,
    seans: p.sessionCount,
    mesafe: p.totalDistanceKm,
    kalori: p.totalCalories,
  }));

  return (
    <div className="space-y-6">
      {/* Üst Başlık & Aksiyon Butonları */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <h2 className="text-xl font-semibold text-white tracking-tight flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-emerald-400" />
            Spor & Antrenman Takibi
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Günlük, haftalık, aylık ve yıllık performansınızı analiz edin; Huawei Fit 3 verilerinizi aktarın.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* Huawei Fit 3 Import Butonu */}
          <button
            onClick={() => setIsHuaweiModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 font-medium text-xs rounded-lg border border-zinc-700/80 transition-colors"
          >
            <Watch className="w-3.5 h-3.5 text-emerald-400" />
            <span>Huawei Fit 3 İçe Aktar</span>
          </button>

          {/* Manuel Antrenman Girişi (Sayacsız) */}
          <button
            onClick={() => setIsSessionModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded-lg transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Antrenman Ekle</span>
          </button>
        </div>
      </div>

      {/* Dönem Seçimi ve Görünüm Filtreleri */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Sekme Seçimi: 4 Sekme */}
        <div className="flex bg-zinc-900 border border-zinc-800 p-1 rounded-lg self-start">
          <button
            onClick={() => setActiveTab("analytics")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === "analytics"
                ? "bg-zinc-800 text-white font-semibold"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Grafik & İstatistik</span>
          </button>

          <button
            onClick={() => setActiveTab("calendar")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === "calendar"
                ? "bg-zinc-800 text-white font-semibold"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <CalendarViewIcon className="w-3.5 h-3.5 text-teal-400" />
            <span>Takvim Görünümü</span>
          </button>

          <button
            onClick={() => setActiveTab("compare")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === "compare"
                ? "bg-zinc-800 text-white font-semibold"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <GitCompare className="w-3.5 h-3.5 text-indigo-400" />
            <span>Dönem Kıyaslama</span>
          </button>

          <button
            onClick={() => setActiveTab("sessions")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === "sessions"
                ? "bg-zinc-800 text-white font-semibold"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <ListFilter className="w-3.5 h-3.5 text-emerald-400" />
            <span>Antrenman Dökümü</span>
          </button>
        </div>

        {/* Zaman Aralığı Filtresi (Sadece Analitik ve Döküm sekmesinde göster) */}
        {(activeTab === "analytics" || activeTab === "sessions") && (
          <div className="flex bg-zinc-900 border border-zinc-800 p-1 rounded-lg self-start">
            {[
              { key: "daily", label: "Günlük (14 Gün)" },
              { key: "weekly", label: "Haftalık (8 Hafta)" },
              { key: "monthly", label: "Aylık (6 Ay)" },
              { key: "yearly", label: "Yıllık (3 Yıl)" },
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => setTimeframe(item.key as any)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  timeframe === item.key
                    ? "bg-emerald-500 text-zinc-950 shadow-sm"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Özet Metrik Kartları (Seçili Döneme Göre) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
          <div className="text-[11px] text-zinc-500 font-medium uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
            Toplam Süre
          </div>
          <div className="text-xl font-bold text-white mt-1">
            {fmt(analytics?.totalMinutes ?? 0)}
          </div>
          <p className="text-[11px] text-zinc-500 mt-0.5">Seçili dönem toplamı</p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
          <div className="text-[11px] text-zinc-500 font-medium uppercase tracking-wider flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-teal-400" />
            Antrenman Sayısı
          </div>
          <div className="text-xl font-bold text-white mt-1">
            {analytics?.totalSessions ?? 0} <span className="text-xs text-zinc-500 font-normal">seans</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-0.5">Ort. {analytics?.totalSessions ? Math.round((analytics.totalMinutes / analytics.totalSessions)) : 0} dk/seans</p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
          <div className="text-[11px] text-zinc-500 font-medium uppercase tracking-wider flex items-center gap-1.5">
            <Navigation className="w-3.5 h-3.5 text-indigo-400" />
            Toplam Mesafe
          </div>
          <div className="text-xl font-bold text-white mt-1">
            {analytics?.totalDistanceKm ?? 0} <span className="text-xs text-zinc-500 font-normal">km</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-0.5">Koşu / Bisiklet / Yürüyüş</p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
          <div className="text-[11px] text-zinc-500 font-medium uppercase tracking-wider flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            Yakılan Kalori
          </div>
          <div className="text-xl font-bold text-amber-400 mt-1">
            {analytics?.totalCalories ?? 0} <span className="text-xs text-zinc-500 font-normal">kcal</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-0.5">Aktif enerji tüketimi</p>
        </div>
      </div>

      {activeTab === "analytics" ? (
        <div className="space-y-6">
          {/* Çubuk Grafik: Dönem Süre Dağılımı */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-semibold text-white">
                  {timeframe === "daily" ? "Günlük Antrenman Süreleri (Dakika)" :
                   timeframe === "weekly" ? "Haftalık Antrenman Süreleri (Dakika)" :
                   timeframe === "monthly" ? "Aylık Antrenman Süreleri (Dakika)" :
                   "Yıllık Antrenman Süreleri (Dakika)"}
                </h3>
              </div>
              <span className="text-[11px] text-zinc-500">
                {timeframe.toUpperCase()} İSTATİSTİK
              </span>
            </div>

            <div className="h-64 w-full">
              {chartData.length === 0 ? (
                <div className="flex items-center justify-center h-full text-zinc-500 text-xs">
                  Henüz veri bulunmuyor.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                    <XAxis dataKey="name" stroke="#71717a" fontSize={11} tickLine={false} />
                    <YAxis stroke="#71717a" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#18181b",
                        borderColor: "#3f3f46",
                        borderRadius: "0.5rem",
                        color: "#fff",
                        fontSize: "12px",
                      }}
                      formatter={(val: number, name: string) => [
                        name === "dakika" ? `${val} dakika` : val,
                        name === "dakika" ? "Antrenman Süresi" : name
                      ]}
                    />
                    <Bar dataKey="dakika" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Branş Dağılımı & Kişisel Rekorlar */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Branş Bazlı Dağılım */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-emerald-400" />
                Branş Dağılımı ({analytics?.timeframe})
              </h3>
              <div className="space-y-3">
                {(analytics?.branchBreakdown || []).map((b) => (
                  <div key={b.branch} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-300 font-medium">{b.branch}</span>
                      <span className="text-zinc-400 font-mono">
                        {fmt(b.totalMinutes)} (%{b.percentage})
                      </span>
                    </div>
                    <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(b.percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
                {(!analytics?.branchBreakdown || analytics.branchBreakdown.length === 0) && (
                  <p className="text-xs text-zinc-500 text-center py-4">Bu dönemde branş kaydı yok.</p>
                )}
              </div>
            </div>

            {/* Kişisel Rekorlar */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-400" />
                Kişisel Rekorlar & Zirve Dereceler
              </h3>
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
        <SportsCalendarView />
      ) : activeTab === "compare" ? (
        <SportsComparisonView />
      ) : (
        /* Antrenman Dökümü (Dönem Bazlı Gruplu Liste) */
        <div className="space-y-4">
          {periods.map((period, pIdx) => {
            const sessions = period.sessions || [];
            return (
              <div
                key={pIdx}
                className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="font-semibold text-sm text-white">{period.periodLabel}</span>
                    <span className="text-xs text-zinc-500">({period.dateRangeLabel})</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="text-zinc-400 font-medium">
                      Toplam: <strong className="text-white">{fmt(period.totalMinutes)}</strong>
                    </span>
                    {period.totalDistanceKm > 0 && (
                      <span className="text-emerald-400 font-medium">
                        {period.totalDistanceKm} km
                      </span>
                    )}
                    {period.totalCalories > 0 && (
                      <span className="text-amber-400 font-medium">
                        {period.totalCalories} kcal
                      </span>
                    )}
                    <span className="text-zinc-500 font-mono text-[11px]">
                      {sessions.length} seans
                    </span>
                  </div>
                </div>

                {sessions.length === 0 ? (
                  <p className="text-xs text-zinc-600 italic py-1">Bu dönemde antrenman kaydedilmedi.</p>
                ) : (
                  <div className="divide-y divide-zinc-800/60">
                    {sessions.map((s) => (
                      <div
                        key={s.id}
                        className="py-2.5 flex items-center justify-between text-xs hover:bg-zinc-800/30 px-2 rounded-lg transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                            🏃
                          </span>
                          <div>
                            <p className="font-semibold text-white">{s.branch}</p>
                            <p className="text-[11px] text-zinc-500">
                              {new Date(s.sessionDate).toLocaleDateString("tr-TR", { day: "2-digit", month: "long" })}
                              {s.notes && ` • ${s.notes}`}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-right">
                          <div>
                            <span className="font-bold text-white font-mono">{s.durationMinutes} dk</span>
                            <div className="text-[10px] text-zinc-500 flex gap-1.5 justify-end">
                              {s.distanceKm && <span>{s.distanceKm} km</span>}
                              {s.caloriesBurned && <span>{s.caloriesBurned} kcal</span>}
                            </div>
                          </div>
                          <button
                            onClick={() => deleteSessionMutation.mutate(s.id)}
                            className="p-1 text-zinc-600 hover:text-red-400 transition-colors"
                            title="Seansı Sil"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Seans Ekleme Modalı (Sayacsız, doğrudan veri girişi) */}
      {isSessionModalOpen && (
        <SportSessionModal
          onSaveSession={async (data) => {
            await recordSessionMutation.mutateAsync(data);
          }}
          onClose={() => setIsSessionModalOpen(false)}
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
