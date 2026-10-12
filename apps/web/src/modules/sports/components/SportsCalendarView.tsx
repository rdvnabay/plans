import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient, SportSessionDto } from "@personalhub/api-client";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Navigation,
  Flame,
  Calendar as CalendarIcon,
  Dumbbell,
  Plus,
  Edit2,
  Trash2
} from "lucide-react";
import { confirmWithToast } from "../../../shared/confirmWithToast";
import { SportBranchIcon } from "./SportBranchIcon";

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

interface SportsCalendarViewProps {
  selectedDate: string | null;
  onSelectDate: (date: string | null) => void;
  onAddSession: (date: string) => void;
  onEditSession: (session: SportSessionDto) => void;
  onDeleteSession: (sessionId: string) => void;
}

function parseCalendarDate(value: string): Date {
  const [year = 2000, month = 1, day = 1] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export const SportsCalendarView: React.FC<SportsCalendarViewProps> = ({
  selectedDate,
  onSelectDate,
  onAddSession,
  onEditSession,
  onDeleteSession,
}) => {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState<number>(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(today.getMonth() + 1);

  useEffect(() => {
    if (!selectedDate) return;
    const [year, month] = selectedDate.split("-").map(Number);
    if (year && month) {
      setCurrentYear(year);
      setCurrentMonth(month);
    }
  }, [selectedDate]);

  const { data: calendarData, isLoading } = useQuery({
    queryKey: ["sports-calendar", currentYear, currentMonth],
    queryFn: () => apiClient.getSportsCalendar(currentYear, currentMonth).then((r) => r.data),
  });

  const handlePrevMonth = () => {
    onSelectDate(null);
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    onSelectDate(null);
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const days = calendarData?.days || [];
  const fallbackDay = currentYear === today.getFullYear() && currentMonth === today.getMonth() + 1
    ? today.getDate()
    : 1;
  const fallbackDate = [currentYear, String(currentMonth).padStart(2, "0"), String(fallbackDay).padStart(2, "0")].join("-");
  const activeDate = selectedDate ?? fallbackDate;
  const selectedDay = days.find((day) => day.date === activeDate) ?? {
    date: activeDate,
    totalMinutes: 0,
    sessionCount: 0,
    totalDistanceKm: 0,
    totalCalories: 0,
    sessions: [],
  };
  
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
                onSelectDate(null);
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

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
      {/* Takvim Grid Tablosu */}
      <div className="min-w-0 bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        {isLoading && (
          <p className="mb-2 text-center text-xs text-zinc-500" role="status">
            Takvim yükleniyor…
          </p>
        )}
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
              <button
                type="button"
                key={day.date}
                onClick={() => onSelectDate(day.date)}
                aria-label={`${dayNum} ${MONTH_NAMES[currentMonth - 1]}${hasActivity ? `, ${day.sessionCount} antrenman` : ", dinlenme günü"}`}
                aria-pressed={activeDate === day.date}
                className={`w-full h-20 sm:h-24 p-1.5 sm:p-2 rounded-lg border flex flex-col justify-between transition-all select-none text-left ${
                  hasActivity
                    ? "bg-zinc-800/60 hover:bg-zinc-800 border-zinc-700/80 shadow-xs hover:border-emerald-500/50"
                    : "bg-zinc-900/50 border-zinc-800/60 text-zinc-600 hover:bg-zinc-800/40 hover:border-zinc-700"
                } ${isToday ? "ring-1 ring-emerald-500/60" : ""} ${activeDate === day.date ? "border-emerald-400 ring-2 ring-emerald-400/40" : ""}`}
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
              </button>
            );
          })}
        </div>
      </div>

      {/* Seçilen gün bilgileri takvimin yanında görünür. */}
          <aside aria-labelledby="sports-day-detail-title" className="min-w-0 space-y-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
            <div className="flex items-start justify-between gap-2 border-b border-zinc-800 pb-3">
              <div>
                <span className="text-[11px] uppercase font-semibold text-emerald-400 tracking-wider">
                  Günlük antrenman
                </span>
                <h3 id="sports-day-detail-title" className="mt-1 text-sm font-semibold capitalize text-white">
                  {parseCalendarDate(selectedDay.date).toLocaleDateString("tr-TR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    weekday: "long"
                  })}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onAddSession(selectedDay.date)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-400"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Antrenman ekle</span>
                  <span className="sm:hidden">Ekle</span>
                </button>
              </div>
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
                    <span aria-hidden="true" className="p-1.5 rounded-lg bg-emerald-500/10 text-lg leading-none text-emerald-300 border border-emerald-500/20">
                      <SportBranchIcon branch={s.branch} />
                    </span>
                    <div>
                      <p className="font-semibold text-white">{s.branch}</p>
                      {s.notes && <p className="text-[11px] text-zinc-400">{s.notes}</p>}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="text-right font-mono">
                      <span className="font-bold text-white">{s.durationMinutes} dk</span>
                      <div className="text-[10px] text-zinc-400 flex gap-1 justify-end">
                        {s.distanceKm && <span>{s.distanceKm} km</span>}
                        {s.caloriesBurned && <span className="text-amber-400">{s.caloriesBurned} kcal</span>}
                      </div>
                    </div>
                    <button
                      onClick={() => onEditSession(s)}
                      aria-label={`${s.branch} antrenmanını düzenle`}
                      title="Düzenle"
                      className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={async () => {
                        if (await confirmWithToast(`${s.branch} antrenmanını silmek istiyor musunuz?`)) {
                          onDeleteSession(s.id);
                        }
                      }}
                      aria-label={`${s.branch} antrenmanını sil`}
                      title="Sil"
                      className="p-2 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {selectedDay.sessions.length === 0 && (
                <div className="py-8 text-center rounded-xl border border-dashed border-zinc-700/80">
                  <Dumbbell className="w-5 h-5 mx-auto mb-2 text-zinc-600" />
                  <p className="text-sm text-zinc-300">Bu gün için antrenman yok.</p>
                  <p className="text-xs text-zinc-500 mt-1">Kaydetmek için “Antrenman ekle” seçeneğini kullanın.</p>
                </div>
              )}
            </div>

          </aside>
      </div>
    </div>
  );
};
