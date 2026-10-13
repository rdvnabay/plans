import React, { useMemo } from "react";
import { BookDetailDto, ReadingSessionDto } from "@personalhub/api-client";
import { BookOpen, CalendarDays, CheckCircle2, Clock3, History, X } from "lucide-react";

interface BookReadingHistoryModalProps {
  book: BookDetailDto;
  onClose: () => void;
}

interface DailyReading {
  dateKey: string;
  sessions: ReadingSessionDto[];
  pagesRead: number;
  minutesRead: number;
}

const dateKeyOf = (value: string): string => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(value));
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
};

const formatDate = (value: string, options: Intl.DateTimeFormatOptions = { dateStyle: "long" }) =>
  new Intl.DateTimeFormat("tr-TR", options).format(new Date(value));

const pagesInSession = (session: ReadingSessionDto) =>
  session.pagesRead ?? (session.startPage != null && session.endPage != null
    ? Math.max(0, session.endPage - session.startPage)
    : 0);

export const BookReadingHistoryModal: React.FC<BookReadingHistoryModalProps> = ({ book, onClose }) => {
  const sessions = book.readingSessions ?? [];
  const cycles = useMemo(() => {
    const grouped = new Map<number, ReadingSessionDto[]>();
    sessions.forEach((session) => {
      const cycleNumber = session.readingCycleNumber || 1;
      grouped.set(cycleNumber, [...(grouped.get(cycleNumber) ?? []), session]);
    });

    return Array.from(grouped.entries())
      .sort(([left], [right]) => left - right)
      .map(([cycleNumber, cycleSessions]) => {
        const daily = new Map<string, DailyReading>();
        cycleSessions.forEach((session) => {
          const dateKey = dateKeyOf(session.createdAt);
          const day = daily.get(dateKey) ?? { dateKey, sessions: [], pagesRead: 0, minutesRead: 0 };
          day.sessions.push(session);
          day.pagesRead += pagesInSession(session);
          day.minutesRead += session.durationMinutes ?? 0;
          daily.set(dateKey, day);
        });
        const days = Array.from(daily.values()).sort((a, b) => a.dateKey.localeCompare(b.dateKey));
        const cycle = book.readingCycles?.find((item) => item.cycleNumber === cycleNumber);
        return {
          cycleNumber,
          cycle,
          days,
          pagesRead: days.reduce((total, day) => total + day.pagesRead, 0),
          minutesRead: days.reduce((total, day) => total + day.minutesRead, 0),
          sessionCount: cycleSessions.length,
          startedAt: cycle?.startedAt ?? cycleSessions[0]?.createdAt,
        };
      });
  }, [book.readingCycles, sessions]);

  const firstReadAt = sessions.length > 0
    ? sessions.reduce((earliest, session) => session.createdAt < earliest ? session.createdAt : earliest, sessions[0]!.createdAt)
    : null;
  const totalPagesRead = sessions.reduce((total, session) => total + pagesInSession(session), 0);
  const completedCycles = book.readingCycles?.filter((cycle) => cycle.completedAt != null).length ?? 0;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="reading-history-title" className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-zinc-700 bg-zinc-950 shadow-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-zinc-800 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            <div className="mt-0.5 rounded-xl bg-indigo-500/10 p-2 text-indigo-300"><History className="h-5 w-5" /></div>
            <div className="min-w-0">
              <h2 id="reading-history-title" className="truncate text-base font-semibold text-zinc-100">Okuma geçmişi</h2>
              <p className="mt-0.5 truncate text-sm text-zinc-400">{book.title} <span className="text-zinc-600">·</span> {book.author}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Okuma geçmişini kapat" className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"><X className="h-4 w-4" /></button>
        </header>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <SummaryCard icon={<CalendarDays className="h-4 w-4" />} label="İlk okuma" value={firstReadAt ? formatDate(firstReadAt, { day: "numeric", month: "short", year: "numeric" }) : "Henüz yok"} />
            <SummaryCard icon={<BookOpen className="h-4 w-4" />} label="Okuma turu" value={`${book.currentReadingCycle ?? 1} tur`} />
            <SummaryCard icon={<CheckCircle2 className="h-4 w-4" />} label="Tamamlanan tur" value={`${completedCycles}`} />
            <SummaryCard icon={<Clock3 className="h-4 w-4" />} label="Okunan sayfa" value={`${totalPagesRead}`} />
          </div>

          {cycles.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-700 bg-zinc-900/40 px-5 py-10 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-zinc-600" />
              <p className="mt-3 text-sm font-medium text-zinc-300">Henüz okuma seansı yok</p>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-zinc-500">İlk seansı kaydettiğinizde başlangıç tarihi, gün gün okuduğunuz sayfalar ve tur bilgileri burada görünür.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {cycles.map((cycle) => (
                <article key={cycle.cycleNumber} className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/50">
                  <div className="flex flex-col justify-between gap-2 border-b border-zinc-800 px-4 py-3 sm:flex-row sm:items-center">
                    <div>
                      <h3 className="text-sm font-semibold text-zinc-100">{cycle.cycleNumber}. okuma turu</h3>
                      <p className="mt-0.5 text-xs text-zinc-500">
                        {cycle.startedAt ? `Başlangıç: ${formatDate(cycle.startedAt)}` : "Başlangıç tarihi kaydedilmemiş"}
                        {cycle.cycle?.completedAt ? ` · Bitiş: ${formatDate(cycle.cycle.completedAt)}` : " · Devam ediyor"}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-zinc-400">
                      <span><strong className="text-zinc-200">{cycle.pagesRead}</strong> sayfa</span>
                      <span><strong className="text-zinc-200">{cycle.days.length}</strong> okuma günü</span>
                      <span><strong className="text-zinc-200">{cycle.sessionCount}</strong> seans</span>
                      {cycle.minutesRead > 0 && <span><strong className="text-zinc-200">{cycle.minutesRead}</strong> dk</span>}
                    </div>
                  </div>

                  <div className="divide-y divide-zinc-800/80">
                    {cycle.days.map((day) => (
                      <div key={day.dateKey} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-28 shrink-0 text-xs font-medium text-zinc-300">{formatDate(`${day.dateKey}T12:00:00`)}</div>
                          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-zinc-800 sm:w-32">
                            <div className="h-full rounded-full bg-indigo-400" style={{ width: `${Math.max(8, Math.min(100, (day.pagesRead / Math.max(1, book.totalPages)) * 100 * 8))}%` }} />
                          </div>
                          <span className="text-xs font-semibold text-indigo-200">{day.pagesRead} sayfa</span>
                        </div>
                        <div className="flex flex-wrap gap-x-3 gap-y-1 pl-[7.75rem] text-[11px] text-zinc-500 sm:pl-0">
                          <span>{day.sessions.length} seans</span>
                          {day.minutesRead > 0 && <span>{day.minutesRead} dk</span>}
                          {day.sessions.some((session) => session.startPage != null && session.endPage != null) && (
                            <span>{Array.from(new Set(day.sessions.filter((session) => session.startPage != null && session.endPage != null).map((session) => `${session.startPage}–${session.endPage}`))).join(", ")}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

const SummaryCard: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
  <div className="min-w-0 rounded-xl border border-zinc-800 bg-zinc-900/60 p-3">
    <div className="flex items-center gap-1.5 text-zinc-500">{icon}<span className="truncate text-[10px]">{label}</span></div>
    <p className="mt-2 truncate text-sm font-semibold text-zinc-100" title={value}>{value}</p>
  </div>
);
