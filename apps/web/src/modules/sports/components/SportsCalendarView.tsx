import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient, SportsCalendarDayDto, SportSessionDto } from "@personalhub/api-client";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Navigation,
  Flame,
  Calendar as CalendarIcon,
  X,
  Dumbbell
} from "lucide-react";

function fmt(minutes: number): string {
  if (minutes < 60) return `${minutes} dk`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h} sa ${m} dk` : `${h} sa`;
}

const MONTH_NAMES = [
  "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
  "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
];

const WEEK_DAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

export const SportsCalendarView: React.FC = () => {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState<number>(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(today.getMonth() + 1);
  const [selectedDay, setSelectedDay] = useState<SportsCalendarDayDto | null>(null);

  const { data: calendarData, isLoading } = useQuery({
    queryKey: ["sports-calendar", currentYear, currentMonth],
    queryFn: () => apiClient.getSportsCalendar(currentYear, currentMonth).then((r) => r.data),
  });

  const handlePrevMonth = () => {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const days = calendarData?.days || [];
  
  // Ayın ilk gününün haftanın hangi günü olduğu (0 = Pazar, 1 = Pazartesi ... -> Pazartesi bazlı: 0..6)
  const firstDayOfMonth = new Date(currentYear, currentMonth - 1, 1);
  const dayOfWeek = firstDayOfMonth.getDay(); // 0 is Sunday
  const startOffset = (dayOfWeek + 6) % 7; // Pazartesi 0, Salı 1, ... Pazar 6

  return (
    <div className="space-y-4">
      {/* Takvim Üst Çubuğu: Ay Seçimi & Aylık Özet */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">
              {MONTH_NAMES[currentMonth - 1]} {currentYear}
            </h3>
            <p className="text-xs text-zinc-400">
              Aylık spor takvimi ve antrenman yoğunluğu
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Ay Özeti Rozetleri */}
          <div className="hidden md:flex items-center gap-3 text-xs bg-zinc-800/60 border border-zinc-700/60 px-3 py-1.5 rounded-lg">
            <span className="text-zinc-300">
              Toplam: <strong className="text-white">{fmt(calendarData?.totalMonthMinutes || 0)}</strong>
            </span>
            <span className="text-zinc-500">•</span>
            <span className="text-emerald-400 font-medium">
              {calendarData?.totalMonthSessions || 0} seans
            </span>
            {(calendarData?.totalMonthDistanceKm || 0) > 0 && (
              <>
                <span className="text-zinc-500">•</span>
                <span className="text-indigo-400 font-medium">
                  {calendarData?.totalMonthDistanceKm} km
                </span>
              </>
            )}
            {(calendarData?.totalMonthCalories || 0) > 0 && (
              <>
                <span className="text-zinc-500">•</span>
                <span className="text-amber-400 font-medium">
                  {calendarData?.totalMonthCalories} kcal
                </span>
              </>
            )}
          </div>

          {/* İleri / Geri Ay Butonları */}
          <div className="flex items-center gap-1 bg-zinc-800/80 rounded-lg p-0.5 border border-zinc-700">
            <button
              onClick={handlePrevMonth}
              className="p-1 rounded text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors"
              title="Önceki Ay"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setCurrentYear(today.getFullYear());
                setCurrentMonth(today.getMonth() + 1);
              }}
              className="px-2 py-0.5 text-xs text-zinc-300 hover:text-white font-medium"
            >
              Bugün
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1 rounded text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors"
              title="Sonraki Ay"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Takvim Grid Tablosu */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        {/* Gün İsimleri Başlıkları */}
        <div className="grid grid-cols-7 gap-1.5 mb-2 text-center">
          {WEEK_DAYS.map((wd) => (
            <div key={wd} className="text-xs font-semibold text-zinc-500 py-1 uppercase tracking-wider">
              {wd}
            </div>
          ))}
        </div>

        {/* Gün Hücreleri */}
        <div className="grid grid-cols-7 gap-1.5">
          {/* Ay başı boşlukları */}
          {Array.from({ length: startOffset }).map((_, i) => (
            <div key={`empty-${i}`} className="h-20 sm:h-24 bg-zinc-900/30 rounded-lg border border-transparent opacity-30" />
          ))}

          {/* Ayın Günleri */}
          {days.map((day) => {
            const parts = day.date.split("-");
            const dayNum = parseInt(parts[2] ?? "1", 10);
            const hasActivity = day.sessionCount > 0;
            const isToday =
              today.getFullYear() === currentYear &&
              today.getMonth() + 1 === currentMonth &&
              today.getDate() === dayNum;

            return (
              <div
                key={day.date}
                onClick={() => hasActivity && setSelectedDay(day)}
                className={`h-20 sm:h-24 p-1.5 sm:p-2 rounded-lg border flex flex-col justify-between transition-all select-none ${
                  hasActivity
                    ? "bg-zinc-800/60 hover:bg-zinc-800 border-zinc-700/80 cursor-pointer shadow-xs hover:border-emerald-500/50"
                    : "bg-zinc-900/50 border-zinc-800/60 text-zinc-600"
                } ${isToday ? "ring-1 ring-emerald-500/60" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-semibold ${
                      isToday
                        ? "w-5 h-5 rounded-full bg-emerald-500 text-zinc-950 flex items-center justify-center font-bold"
                        : hasActivity
                        ? "text-zinc-200"
                        : "text-zinc-500"
                    }`}
                  >
                    {dayNum}
                  </span>

                  {hasActivity && (
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-1 rounded border border-emerald-500/20">
                      {fmt(day.totalMinutes)}
                    </span>
                  )}
                </div>

                {hasActivity ? (
                  <div className="space-y-0.5">
                    {/* Branş Etiketleri */}
                    <div className="flex flex-wrap gap-1">
                      {day.sessions.slice(0, 2).map((s, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] px-1 py-0.5 rounded bg-zinc-700/70 text-zinc-200 truncate max-w-full"
                          title={`${s.branch} (${s.durationMinutes} dk)`}
                        >
                          {s.branch}
                        </span>
                      ))}
                      {day.sessions.length > 2 && (
                        <span className="text-[9px] text-zinc-400">+{day.sessions.length - 2}</span>
                      )}
                    </div>

                    {/* Mesafe / Kalori Özeti */}
                    <div className="text-[10px] text-zinc-400 flex items-center gap-1 font-mono">
                      {day.totalDistanceKm > 0 && <span>{day.totalDistanceKm}km</span>}
                      {day.totalCalories > 0 && <span className="text-amber-400">{day.totalCalories}kcal</span>}
                    </div>
                  </div>
                ) : (
                  <div className="text-[10px] text-zinc-700 text-center italic">Dinlenme</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Seçilen Gün Detay Modalı / Popover */}
      {selectedDay && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
              <div>
                <span className="text-[11px] uppercase font-semibold text-emerald-400 tracking-wider">
                  Günlük Antrenman Detayı
                </span>
                <h3 className="text-base font-bold text-white mt-0.5">
                  {new Date(selectedDay.date).toLocaleDateString("tr-TR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    weekday: "long"
                  })}
                </h3>
              </div>
              <button
                onClick={() => setSelectedDay(null)}
                className="p-1 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Günlük Toplam Metrikleri */}
            <div className="grid grid-cols-3 gap-2 bg-zinc-800/40 p-3 rounded-xl border border-zinc-800 text-center">
              <div>
                <span className="text-[10px] text-zinc-500 uppercase">Toplam Süre</span>
                <p className="text-sm font-bold text-white">{fmt(selectedDay.totalMinutes)}</p>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 uppercase">Toplam Mesafe</span>
                <p className="text-sm font-bold text-emerald-400 font-mono">
                  {selectedDay.totalDistanceKm > 0 ? `${selectedDay.totalDistanceKm} km` : "—"}
                </p>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 uppercase">Toplam Kalori</span>
                <p className="text-sm font-bold text-amber-400 font-mono">
                  {selectedDay.totalCalories > 0 ? `${selectedDay.totalCalories} kcal` : "—"}
                </p>
              </div>
            </div>

            {/* O Günün Seansları Listesi */}
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {selectedDay.sessions.map((s) => (
                <div
                  key={s.id}
                  className="p-3 rounded-xl bg-zinc-800/60 border border-zinc-700/60 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                      🏃
                    </span>
                    <div>
                      <p className="font-semibold text-white">{s.branch}</p>
                      {s.notes && <p className="text-[11px] text-zinc-400">{s.notes}</p>}
                    </div>
                  </div>

                  <div className="text-right font-mono">
                    <span className="font-bold text-white">{s.durationMinutes} dk</span>
                    <div className="text-[10px] text-zinc-400 flex gap-1 justify-end">
                      {s.distanceKm && <span>{s.distanceKm} km</span>}
                      {s.caloriesBurned && <span className="text-amber-400">{s.caloriesBurned} kcal</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setSelectedDay(null)}
              className="w-full py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold transition-colors"
            >
              Kapat
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
