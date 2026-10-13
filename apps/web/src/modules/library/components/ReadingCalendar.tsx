import { Select as SharedSelect } from "../../../shared/ui";
import React, { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Plus, BookOpen } from "lucide-react";
import { apiClient, BookDetailDto } from "@personalhub/api-client";
import type { StudySession } from "@personalhub/shared";
import { CalendarGrid, CalendarNavigation, DateInput, Select } from "../../../shared/ui";

interface ReadingCalendarProps {
  books: BookDetailDto[];
  onAddSession: (book: BookDetailDto, date: string, startPage?: number) => void;
}

const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

function dateKey(date: Date, timeZoneId: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: timeZoneId, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function localDate(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function formatDate(value: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("tr-TR", { ...options, timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`));
}

export const ReadingCalendar: React.FC<ReadingCalendarProps> = ({ books, onAddSession }) => {
  const [selectedDate, setSelectedDate] = useState(() => dateKey(new Date(), Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Istanbul"));
  const [selectedBookId, setSelectedBookId] = useState("");
  const [filterBookId, setFilterBookId] = useState("all");
  const { data: sessionsData, isLoading, isError } = useQuery({ queryKey: ["study-sessions"], queryFn: () => apiClient.getSessions() });
  const { data: userPreferences } = useQuery({
    queryKey: ["user-preferences"],
    queryFn: () => apiClient.getUserPreferences().then((response) => response.data),
  });
  const timeZoneId = userPreferences?.timeZoneId ?? "Europe/Istanbul";

  useEffect(() => {
    if (userPreferences?.timeZoneId) setSelectedDate(dateKey(new Date(), userPreferences.timeZoneId));
  }, [userPreferences?.timeZoneId]);

  const [year = new Date().getFullYear(), month = 1, day = 1] = selectedDate.split("-").map(Number);
  const monthStart = new Date(Date.UTC(year, month - 1, 1));
  const dayCount = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const leadingDays = (monthStart.getUTCDay() + 6) % 7;
  const calendarCells: Array<string | null> = [
    ...Array<string | null>(leadingDays).fill(null),
    ...Array.from({ length: dayCount }, (_, index) => localDate(year, month, index + 1)),
  ];

  const bookById = useMemo(() => new Map(books.map((book) => [book.id, book])), [books]);
  const allSessions = sessionsData && "data" in sessionsData ? sessionsData.data : [];
  const sessions = allSessions.filter((session: StudySession) => session.moduleType === "library" && bookById.has(session.subjectId));
  const filteredSessions = filterBookId === "all" ? sessions : sessions.filter((session) => session.subjectId === filterBookId);
  const sessionsByDate = useMemo(() => {
    const map = new Map<string, StudySession[]>();
    filteredSessions.forEach((session: StudySession) => {
      const key = dateKey(new Date(session.createdAt), timeZoneId);
      map.set(key, [...(map.get(key) ?? []), session]);
    });
    return map;
  }, [filteredSessions, timeZoneId]);

  const dateSessions = sessionsByDate.get(selectedDate) ?? [];
  const monthSessions = filteredSessions.filter((session: StudySession) => dateKey(new Date(session.createdAt), timeZoneId).startsWith(`${year}-${String(month).padStart(2, "0")}`));
  const monthPagesRead = monthSessions.reduce((total, session) => total + (session.startPage != null && session.endPage != null ? Math.max(0, session.endPage - session.startPage) : 0), 0);
  const monthDays = new Set(monthSessions.map((session) => dateKey(new Date(session.createdAt), timeZoneId))).size;
  const selectedDatePagesRead = dateSessions.reduce((total, session) => total + (session.startPage != null && session.endPage != null ? Math.max(0, session.endPage - session.startPage) : 0), 0);
  const monthBooks = new Set(monthSessions.map((session) => session.subjectId)).size;
  const dailyBookEntries = Array.from(dateSessions.reduce((grouped, session) => {
    const current = grouped.get(session.subjectId) ?? { subjectId: session.subjectId, title: bookById.get(session.subjectId)?.title ?? session.subjectName, pagesRead: 0, startPage: null as number | null, endPage: null as number | null, notes: [] as string[] };
    if (session.startPage != null && session.endPage != null) {
      current.pagesRead += Math.max(0, session.endPage - session.startPage);
      current.startPage = current.startPage == null ? session.startPage : Math.min(current.startPage, session.startPage);
      current.endPage = current.endPage == null ? session.endPage : Math.max(current.endPage, session.endPage);
    }
    if (session.notes?.trim()) current.notes.push(session.notes.trim());
    grouped.set(session.subjectId, current);
    return grouped;
  }, new Map<string, { subjectId: string; title: string; pagesRead: number; startPage: number | null; endPage: number | null; notes: string[] }>()).values());

  const shiftMonth = (direction: number) => {
    const nextMonth = new Date(Date.UTC(year, month - 1 + direction, 1));
    setSelectedDate(localDate(nextMonth.getUTCFullYear(), nextMonth.getUTCMonth() + 1, 1));
  };

  return (
    <section aria-labelledby="reading-calendar-title" className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4 sm:p-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3"><span className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-2.5 text-indigo-300"><CalendarDays className="h-5 w-5" /></span><div><h3 id="reading-calendar-title" className="text-sm font-semibold text-white">Okuma Takvimi</h3><p className="mt-0.5 text-xs text-zinc-500">Kitaplara göre günlük sayfa ilerlemenizi takip edin.</p></div></div>
        <CalendarNavigation accent="indigo" title={formatDate(localDate(year, month, 15), { month: "long", year: "numeric" })} onPrevious={() => shiftMonth(-1)} onNext={() => shiftMonth(1)}>
          <DateInput aria-label="Takvim tarihi seç" value={selectedDate} onChange={(event) => event.target.value && setSelectedDate(event.target.value)} controlSize="sm" className="h-9 w-9 cursor-pointer rounded-md border-0 bg-transparent p-0 opacity-80" />
        </CalendarNavigation>
      </header>

      <div className="grid grid-cols-2 gap-2 sm:max-w-2xl sm:grid-cols-3"><div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3"><p className="text-[10px] text-zinc-500">Okuma günü</p><p className="mt-1 text-sm font-semibold text-zinc-100">{monthDays}</p></div><div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3"><p className="text-[10px] text-zinc-500">Okunan kitap</p><p className="mt-1 text-sm font-semibold text-zinc-100">{monthBooks}</p></div><div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3"><p className="text-[10px] text-zinc-500">Okunan sayfa</p><p className="mt-1 text-sm font-semibold text-zinc-100">{monthPagesRead}</p></div></div>

      <label className="flex max-w-sm items-center gap-3 text-xs text-zinc-400">
        <span className="shrink-0">Kitaba göre göster</span>
        <Select value={filterBookId} onChange={(event) => setFilterBookId(event.target.value)} accent="indigo" controlSize="sm" className="min-w-0 flex-1 bg-zinc-950 text-xs">
          <option value="all">Tüm kitaplar</option>
          {books.map((book) => <option key={book.id} value={book.id}>{book.title}</option>)}
        </Select>
      </label>

      {isLoading ? <div role="status" className="flex min-h-56 items-center justify-center text-xs text-zinc-500">Okuma geçmişi yükleniyor…</div>
        : isError ? <div role="alert" className="rounded-lg border border-red-900/50 bg-red-950/20 p-6 text-center text-xs text-red-300">Okuma kayıtları yüklenemedi.</div>
        : <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/40 p-3 sm:p-4">
            <CalendarGrid weekdays={WEEKDAYS} weekdayClassName="py-2" className="space-y-0">
            {calendarCells.map((date, index) => {
              if (!date) return <span key={`empty-${index}`} />;
              const daySessions = sessionsByDate.get(date) ?? [];
              const active = date === selectedDate;
              const pagesRead = daySessions.reduce((total, session) => total + (session.startPage != null && session.endPage != null ? Math.max(0, session.endPage - session.startPage) : 0), 0);
              const booksRead = new Set(daySessions.map((session) => session.subjectId)).size;
              return <button key={date} type="button" onClick={() => setSelectedDate(date)} aria-pressed={active} aria-label={`${formatDate(date, { weekday: "long", day: "numeric", month: "long" })}: ${pagesRead} sayfa, ${booksRead} kitap`} className={`flex min-h-16 flex-col items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${active ? "border-indigo-400 bg-indigo-500/15 text-white" : daySessions.length ? "border-indigo-500/20 bg-indigo-500/5 text-zinc-100 hover:bg-indigo-500/10" : "border-zinc-800/80 bg-zinc-950/40 text-zinc-500 hover:border-zinc-700"}`}><span className="text-xs">{Number(date.slice(-2))}</span>{daySessions.length > 0 && <span className="mt-1 rounded-full bg-indigo-500/20 px-1.5 py-0.5 text-[9px] text-indigo-200">{pagesRead > 0 ? `${pagesRead} sayfa` : `${booksRead} kitap`}</span>}</button>;
            })}
            </CalendarGrid>
          </div>

          <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-950/40 p-3 sm:p-4">
            <div className="flex items-center justify-between gap-2"><div><h4 className="text-xs font-semibold capitalize text-zinc-100">{formatDate(selectedDate, { weekday: "long", day: "numeric", month: "long" })}</h4><p className="mt-1 text-[10px] text-zinc-500">{new Set(dateSessions.map((session) => session.subjectId)).size} kitap · {selectedDatePagesRead} sayfa</p></div><BookOpen className="h-4 w-4 text-indigo-300" /></div>
            <div className="max-h-64 space-y-2 overflow-y-auto">{dailyBookEntries.length === 0 ? <p className="rounded-lg border border-dashed border-zinc-800 p-5 text-center text-xs text-zinc-500">Bu gün için okuma kaydı yok.</p> : dailyBookEntries.map((entry) => <article key={entry.subjectId} className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><h5 className="truncate text-xs font-medium text-zinc-100">{entry.title}</h5>{entry.startPage != null && entry.endPage != null && <p className="mt-1 text-xs text-indigo-300">Sayfa {entry.startPage + 1}–{entry.endPage} · {entry.pagesRead} sayfa</p>}</div></div>{entry.notes.length > 0 && <p className="mt-2 line-clamp-3 text-[11px] leading-relaxed text-zinc-400">{Array.from(new Set(entry.notes)).join(" · ")}</p>}</article>)}</div>
            <div className="border-t border-zinc-800 pt-3"><label className="mb-2 block text-[10px] text-zinc-500">Günlük ilerleme ekle</label>{books.length === 0 ? <p className="text-xs text-zinc-500">Önce kitaplığınıza bir kitap ekleyin.</p> : <div className="flex gap-2"><SharedSelect value={selectedBookId} onChange={(event) => setSelectedBookId(event.target.value)} className="min-h-10 min-w-0 flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 text-xs text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"><option value="">Kitap seçin</option>{books.map((book) => <option key={book.id} value={book.id}>{book.title}</option>)}</SharedSelect><button type="button" disabled={!selectedBookId} onClick={() => { const book = bookById.get(selectedBookId); if (book) { const bookEntries = sessions.filter((session) => session.subjectId === selectedBookId && (session.readingCycleNumber ?? 1) === book.currentReadingCycle).sort((left, right) => new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime()); const sameDay = bookEntries.filter((session) => dateKey(new Date(session.createdAt), timeZoneId) === selectedDate); const earlier = bookEntries.filter((session) => dateKey(new Date(session.createdAt), timeZoneId) < selectedDate); const priorPage = sameDay.length ? Math.min(...sameDay.map((session) => session.startPage ?? 0)) : earlier.length ? earlier.reduce((lastPage, session) => Math.max(lastPage, session.endPage ?? 0), 0) : selectedDate >= dateKey(new Date(), timeZoneId) ? book.currentPage : 0; onAddSession(book, selectedDate, priorPage); } }} className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-xs font-medium text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"><Plus className="h-3.5 w-3.5" /><span className="hidden sm:inline">İlerleme ekle</span></button></div>}</div>
          </div>
        </div>}
    </section>
  );
};
