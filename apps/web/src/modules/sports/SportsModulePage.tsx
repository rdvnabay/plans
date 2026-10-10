import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@personalhub/api-client";
import {
  Dumbbell,
  Plus,
  Flame,
  Trophy,
  Clock,
  Activity,
  Trash2,
  Calendar
} from "lucide-react";
import { SportSessionModal } from "./components/SportSessionModal";

export const SportsModulePage: React.FC = () => {
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: summaryData, isLoading } = useQuery({
    queryKey: ["sports-summary"],
    queryFn: () => apiClient.getSportsSummary(),
  });

  const recordSessionMutation = useMutation({
    mutationFn: async (vars: {
      branch: string;
      durationMinutes: number;
      distanceKm?: number;
      caloriesBurned?: number;
      notes?: string;
    }) => {
      return apiClient.recordSportSession(vars);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sports-summary"] });
      setIsSessionModalOpen(false);
    },
  });

  const deleteSessionMutation = useMutation({
    mutationFn: (id: string) => apiClient.deleteSportSession(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sports-summary"] });
    },
  });

  const summary = summaryData?.data;
  const heatmap = summary?.recentActivityHeatmap || [];
  const records = summary?.personalRecords || [];
  const recentSessions = summary?.recentSessions || [];

  return (
    <div className="space-y-6">
      {/* Üst Başlık & Kontroller */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <h2 className="text-xl font-semibold text-white tracking-tight flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-emerald-400" />
            Spor & Antrenman Takibi
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Antrenman oturumlarını kaydedin, branş bazlı sürelerinizi ve serinizi takip edin.
          </p>
        </div>

        <button
          onClick={() => setIsSessionModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs rounded-lg transition-colors self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Antrenman Kaydet</span>
        </button>
      </div>

      {/* Sade Metrikler */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-zinc-400" />
            Toplam Süre
          </div>
          <div className="text-2xl font-bold text-white mt-1">
            {summary ? Math.round((summary.totalMinutes / 60) * 10) / 10 : 0} <span className="text-xs font-normal text-zinc-500">saat</span>
          </div>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            Aktif Seri
          </div>
          <div className="text-2xl font-bold text-amber-400 mt-1">
            {summary?.streakDays || 0} <span className="text-xs font-normal text-zinc-500">gün</span>
          </div>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            Toplam Seans
          </div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">
            {summary?.totalSessions || 0}
          </div>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-zinc-400" />
            Kişisel Rekor
          </div>
          <div className="text-2xl font-bold text-white mt-1">
            {records.length}
          </div>
        </div>
      </div>

      {/* 14 Günlük Aktivite Şeridi */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 space-y-2">
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span className="font-medium text-zinc-200">Son 14 Günlük Aktivite</span>
          <span>{summary?.currentWeekMinutes || 0} dk bu hafta</span>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto py-1">
          {heatmap.map((day, idx) => {
            const hasActivity = day.totalMinutes > 0;
            return (
              <div
                key={idx}
                className="flex-1 min-w-[20px] flex flex-col items-center gap-1"
                title={`${day.date}: ${day.totalMinutes} dk (${day.sessionCount} seans)`}
              >
                <div
                  className={`h-7 w-full rounded-md transition-colors ${
                    hasActivity
                      ? day.totalMinutes >= 45
                        ? "bg-emerald-500"
                        : "bg-emerald-700"
                      : "bg-zinc-800/80"
                  }`}
                />
                <span className="text-[9px] text-zinc-500">
                  {day.date.split("-")[2]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Son Antrenman Seansları Listesi */}
      <div className="space-y-3">
        <h3 className="font-semibold text-sm text-white">Antrenman Geçmişi</h3>

        {isLoading ? (
          <div className="text-center py-8 text-sm text-zinc-500">Seanslar yükleniyor...</div>
        ) : recentSessions.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-zinc-800 rounded-xl text-zinc-500 text-sm">
            Henüz antrenman kaydı yok. "Antrenman Kaydet" butonuna tıklayarak ilk seansınızı ekleyin.
          </div>
        ) : (
          <div className="space-y-2">
            {recentSessions.map((session) => (
              <div
                key={session.id}
                className="group bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 rounded-xl p-3 flex items-center justify-between gap-4 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold text-xs shrink-0">
                    <Dumbbell className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs text-white">{session.branch}</span>
                      <span className="text-[10px] text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded">
                        {session.durationMinutes} dk
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-0.5 flex items-center gap-2">
                      {session.distanceKm && <span>{session.distanceKm} km</span>}
                      {session.caloriesBurned && <span>{session.caloriesBurned} kcal</span>}
                      {session.notes && <span className="italic text-zinc-500">"{session.notes}"</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[10px] text-zinc-500">
                    {new Date(session.sessionDate).toLocaleDateString("tr-TR")}
                  </span>
                  <button
                    onClick={() => {
                      if (confirm(`Bu antrenman seansını silmek istiyor musunuz?`)) {
                        deleteSessionMutation.mutate(session.id);
                      }
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/10 text-zinc-500 hover:text-red-400 rounded transition-opacity"
                    title="Sil"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Seans Modalı */}
      {isSessionModalOpen && (
        <SportSessionModal
          onSaveSession={async (data) => {
            await recordSessionMutation.mutateAsync(data);
          }}
          onClose={() => setIsSessionModalOpen(false)}
        />
      )}
    </div>
  );
};
