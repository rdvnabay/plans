import { Select as SharedSelect } from "../../../shared/ui";
import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient, SportsCalendarDayDto } from "@personalhub/api-client";
import { CalendarDays, ChevronRight } from "lucide-react";

const MONTHS = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const WEEKDAYS = ["Pzt", "", "Çar", "", "Cum", "", ""];

interface SportsYearHeatmapProps {
  onOpenCalendar: (date: string) => void;
}

function formatDate(date: string): string {
  const [year = 2000, month = 1, day = 1] = date.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("tr-TR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getIntensity(sessionCount: number): string {
  if (sessionCount <= 0) return "bg-zinc-800/70 border-zinc-700/50";
  if (sessionCount === 1) return "bg-emerald-900 border-emerald-800";
  if (sessionCount === 2) return "bg-emerald-700 border-emerald-600";
  if (sessionCount <= 4) return "bg-emerald-500 border-emerald-400";
  return "bg-emerald-300 border-emerald-200";
}

export const SportsYearHeatmap: React.FC<SportsYearHeatmapProps> = ({ onOpenCalendar }) => {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const { data: monthlyData, isLoading, isError } = useQuery({
    queryKey: ["sports-calendar", "year", selectedYear],
    queryFn: async () => Promise.all(
      Array.from({ length: 12 }, (_, index) => apiClient.getSportsCalendar(selectedYear, index + 1).then((response) => response.data))
    ),
  });

  const days = useMemo(() => monthlyData?.flatMap((month) => month.days) ?? [], [monthlyData]);
  const daysByDate = useMemo(() => new Map(days.map((day) => [day.date, day])), [days]);
  const weeks = useMemo(() => {
    const yearStart = new Date(selectedYear, 0, 1);
    const firstMonday = new Date(selectedYear, 0, 1);
    firstMonday.setDate(yearStart.getDate() - ((yearStart.getDay() + 6) % 7));

    const yearEnd = new Date(selectedYear, 11, 31);
    const lastSunday = new Date(selectedYear, 11, 31);
    lastSunday.setDate(yearEnd.getDate() + ((7 - yearEnd.getDay()) % 7));

    const result: Array<Array<{ date: string; day: SportsCalendarDayDto | null }>> = [];
    for (let weekStart = new Date(firstMonday); weekStart <= lastSunday; weekStart.setDate(weekStart.getDate() + 7)) {
      const week = [];
      for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
        const date = new Date(weekStart);
        date.setDate(date.getDate() + dayOffset);
        const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
        week.push({ date: dateKey, day: date.getFullYear() === selectedYear ? daysByDate.get(dateKey) ?? null : null });
      }
      result.push(week);
    }
    return result;
  }, [selectedYear, daysByDate]);

  const totals = useMemo(() => days.reduce((result, day) => ({
    sessions: result.sessions + day.sessionCount,
    minutes: result.minutes + day.totalMinutes,
    distance: result.distance + day.totalDistanceKm,
    calories: result.calories + day.totalCalories,
    activeDays: result.activeDays + (day.sessionCount > 0 ? 1 : 0),
  }), { sessions: 0, minutes: 0, distance: 0, calories: 0, activeDays: 0 }), [days]);

  const selectedDay = selectedDate ? daysByDate.get(selectedDate) ?? null : null;
  const monthStartWeeks = useMemo(() => MONTHS.map((_, monthIndex) => {
    const firstOfMonth = new Date(selectedYear, monthIndex, 1);
    const firstMonday = new Date(selectedYear, 0, 1);
    firstMonday.setDate(firstMonday.getDate() - ((firstMonday.getDay() + 6) % 7));
    const weekIndex = Math.floor((firstOfMonth.getTime() - firstMonday.getTime()) / (7 * 24 * 60 * 60 * 1000));
    return Math.max(0, weekIndex);
  }), [selectedYear]);

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 sm:p-5 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-2 text-emerald-400">
              <CalendarDays className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Yıllık Antrenman Aktivitesi</h3>
              <p className="mt-0.5 text-xs text-zinc-500">Her kare bir günü, renk yoğunluğu o günkü antrenman sayısını gösterir.</p>
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-zinc-400">
            Yıl
            <SharedSelect
              value={selectedYear}
              onChange={(event) => { setSelectedYear(Number(event.target.value)); setSelectedDate(null); }}
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
            >
              {Array.from({ length: 8 }, (_, index) => currentYear - index).map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </SharedSelect>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { label: "Antrenman", value: totals.sessions },
            { label: "Aktif gün", value: totals.activeDays },
            { label: "Toplam süre", value: `${Math.round(totals.minutes / 60)} sa` },
            { label: "Mesafe", value: `${totals.distance.toFixed(1)} km` },
          ].map((item) => (
            <div key={item.label} className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3">
              <p className="text-[10px] text-zinc-500">{item.label}</p>
              <p className="mt-1 text-sm font-semibold text-zinc-100">{item.value}</p>
            </div>
          ))}
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-xs text-zinc-500" role="status">Yıllık aktivite yükleniyor…</div>
        ) : isError ? (
          <div className="py-12 text-center text-xs text-red-400" role="alert">Yıllık antrenman verileri yüklenemedi.</div>
        ) : (
          <div className="overflow-x-auto pb-2">
            <div className="w-max min-w-full">
              <div className="mb-2 grid gap-[3px]" style={{ gridTemplateColumns: `30px repeat(${weeks.length}, 12px)` }}>
                <span />
                {MONTHS.map((month, index) => (
                  <span key={month} className="text-[10px] text-zinc-500" style={{ gridColumnStart: (monthStartWeeks[index] ?? 0) + 2 }}>
                    {month}
                  </span>
                ))}
              </div>
              <div className="grid gap-x-[3px] gap-y-[3px]" style={{ gridTemplateColumns: `30px repeat(${weeks.length}, 12px)` }}>
                {WEEKDAYS.map((weekday, rowIndex) => (
                  <React.Fragment key={`weekday-${rowIndex}`}>
                    <span className="flex h-3 items-center text-[9px] text-zinc-600">{weekday}</span>
                    {weeks.map((week, columnIndex) => {
                      const item = week[rowIndex] ?? { date: "", day: null };
                      const sessionCount = item.day?.sessionCount ?? 0;
                      const active = item.date.startsWith(`${selectedYear}-`);
                      const label = item.day
                        ? `${item.date}: ${sessionCount} antrenman, ${item.day.totalMinutes} dakika, ${item.day.totalDistanceKm} km, ${item.day.totalCalories} kcal`
                        : `${item.date}: antrenman yok`;
                      return (
                        <button
                          key={`${columnIndex}-${rowIndex}`}
                          type="button"
                          title={label}
                          aria-label={label}
                          disabled={!active}
                          onClick={() => setSelectedDate(item.date)}
                          className={`h-3 w-3 rounded-[3px] border transition-transform hover:scale-125 disabled:cursor-default ${getIntensity(sessionCount)} ${selectedDate === item.date ? "ring-2 ring-white ring-offset-1 ring-offset-zinc-900" : ""}`}
                        />
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-3">
          <span className="text-[11px] text-zinc-500">Günlük antrenman seansı sayısına göre yoğunluk</span>
          <div className="flex items-center gap-1.5 text-[10px] text-zinc-500">
            <span>Az</span>
            {[0, 1, 2, 3, 5].map((count) => <span key={count} className={`h-3 w-3 rounded-[3px] border ${getIntensity(count)}`} />)}
            <span>Çok</span>
          </div>
        </div>
      </section>

      {selectedDate && (
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h4 className="text-sm font-semibold text-white">{formatDate(selectedDate)}</h4>
              {selectedDay && selectedDay.sessionCount > 0 ? (
                <p className="mt-1 text-xs text-zinc-400">
                  {selectedDay.sessionCount} antrenman · {selectedDay.totalMinutes} dk · {selectedDay.totalDistanceKm} km · {selectedDay.totalCalories} kcal
                </p>
              ) : <p className="mt-1 text-xs text-zinc-500">Bu gün için kayıtlı antrenman yok.</p>}
            </div>
            <button
              type="button"
              onClick={() => onOpenCalendar(selectedDate)}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-emerald-500/40 hover:text-white"
            >
              Takvimde aç <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {selectedDay?.sessions.length ? (
            <div className="mt-3 space-y-2">
              {selectedDay.sessions.map((session) => (
                <div key={session.id} className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/50 px-3 py-2 text-xs">
                  <span className="font-medium text-zinc-200">{session.branch}</span>
                  <span className="text-zinc-400">{session.durationMinutes} dk{session.distanceKm ? ` · ${session.distanceKm} km` : ""}</span>
                </div>
              ))}
            </div>
          ) : null}
        </section>
      )}
    </div>
  );
};
