import { useMemo, useState } from "react";
import { CalendarDays, ClipboardList, Plus } from "lucide-react";
import type { ExamSubject, MockExamDto } from "@personalhub/api-client";
import { CalendarGrid, CalendarNavigation, DateInput, Select } from "../../../shared/ui";

const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const dateKey = (year: number, month: number, day: number) => `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
const formatDate = (value: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("tr-TR", { ...options, timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`));

export function ExamMockCalendar({ exams, subjects, isLoading, isError, onAdd }: { exams: MockExamDto[]; subjects: ExamSubject[]; isLoading: boolean; isError: boolean; onAdd: (date: string) => void }) {
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date();
    return dateKey(now.getFullYear(), now.getMonth() + 1, now.getDate());
  });
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [topicFilter, setTopicFilter] = useState("all");
  const [year = new Date().getFullYear(), month = 1] = selectedDate.split("-").map(Number);
  const [calendarYear, calendarMonth] = [year, month];
  const topics = subjects
    .filter((subject) => subjectFilter === "all" || subject.id === subjectFilter)
    .flatMap((subject) => subject.topics.map((topic) => ({ id: topic.id, name: topic.name, subjectName: subject.name })));
  const filteredExams = exams.filter((exam) => exam.results.some((result) => {
    const matchesSubject = subjectFilter === "all" || result.subjectId === subjectFilter;
    const matchesTopic = topicFilter === "all" || result.topicId === topicFilter;
    return matchesSubject && matchesTopic;
  }));
  const grouped = useMemo(() => {
    const map = new Map<string, MockExamDto[]>();
    filteredExams.forEach((exam) => {
      const key = exam.takenAt.slice(0, 10);
      map.set(key, [...(map.get(key) ?? []), exam]);
    });
    return map;
  }, [filteredExams]);
  const cells = useMemo(() => {
    const firstDay = new Date(Date.UTC(calendarYear, calendarMonth - 1, 1));
    const leading = (firstDay.getUTCDay() + 6) % 7;
    const count = new Date(Date.UTC(calendarYear, calendarMonth, 0)).getUTCDate();
    return [...Array<string | null>(leading).fill(null), ...Array.from({ length: count }, (_, index) => dateKey(calendarYear, calendarMonth, index + 1))];
  }, [calendarMonth, calendarYear]);
  const monthPrefix = `${calendarYear}-${String(calendarMonth).padStart(2, "0")}`;
  const monthExams = filteredExams.filter((exam) => exam.takenAt.startsWith(monthPrefix));
  const dayExams = grouped.get(selectedDate) ?? [];
  const shiftMonth = (direction: number) => {
    const next = new Date(Date.UTC(calendarYear, calendarMonth - 1 + direction, 1));
    setSelectedDate(dateKey(next.getUTCFullYear(), next.getUTCMonth() + 1, 1));
  };

  return <section aria-labelledby="exam-calendar-title" className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4 sm:p-5">
    <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3"><span className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-2.5 text-amber-300"><CalendarDays className="h-5 w-5" /></span><div><h3 id="exam-calendar-title" className="text-sm font-semibold text-white">Deneme Takvimi</h3><p className="mt-0.5 text-xs text-zinc-500">Denemelerinizi tarih ve net sonuçlarıyla görüntüleyin.</p></div></div>
      <CalendarNavigation accent="amber" title={formatDate(dateKey(calendarYear, calendarMonth, 15), { month: "long", year: "numeric" })} onPrevious={() => shiftMonth(-1)} onNext={() => shiftMonth(1)}><DateInput aria-label="Takvim tarihi seç" value={selectedDate} onChange={(event) => event.target.value && setSelectedDate(event.target.value)} controlSize="sm" className="h-9 w-9 cursor-pointer rounded-md border-0 bg-transparent p-0 opacity-80" /></CalendarNavigation>
    </header>
    <div className="grid grid-cols-2 gap-2 sm:max-w-2xl sm:grid-cols-3">
      <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3"><p className="text-[10px] text-zinc-500">Bu ay deneme</p><p className="mt-1 text-sm font-semibold text-zinc-100">{monthExams.length}</p></div>
      <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3"><p className="text-[10px] text-zinc-500">Aylık toplam net</p><p className="mt-1 text-sm font-semibold text-emerald-300">{monthExams.reduce((sum, exam) => sum + exam.totalNet, 0).toFixed(2)}</p></div>
      <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3"><p className="text-[10px] text-zinc-500">Deneme günü</p><p className="mt-1 text-sm font-semibold text-zinc-100">{new Set(monthExams.map((exam) => exam.takenAt.slice(0, 10))).size}</p></div>
    </div>
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="text-[11px] text-zinc-400">Derse göre filtrele<Select value={subjectFilter} onChange={(event) => { setSubjectFilter(event.target.value); setTopicFilter("all"); }} accent="amber" controlSize="sm" className="mt-1 bg-zinc-950 text-xs"><option value="all">Tüm dersler</option>{subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}</Select></label>
      <label className="text-[11px] text-zinc-400">Konuya göre filtrele<Select value={topicFilter} onChange={(event) => setTopicFilter(event.target.value)} accent="amber" controlSize="sm" className="mt-1 bg-zinc-950 text-xs"><option value="all">Tüm konular</option>{topics.map((topic) => <option key={topic.id} value={topic.id}>{topic.subjectName} · {topic.name}</option>)}</Select></label>
    </div>
    {isLoading ? <div role="status" className="flex min-h-56 items-center justify-center text-xs text-zinc-500">Denemeler yükleniyor…</div> : isError ? <div role="alert" className="rounded-lg border border-red-900/50 bg-red-950/20 p-6 text-center text-xs text-red-300">Deneme kayıtları yüklenemedi.</div> : <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
      <div className="rounded-xl border border-zinc-800 bg-zinc-950/40 p-3 sm:p-4"><CalendarGrid weekdays={WEEKDAYS} weekdayClassName="py-2" className="space-y-0">
        {cells.map((date, index) => {
          if (!date) return <span key={`empty-${index}`} />;
          const dayExamsInGrid = grouped.get(date) ?? [];
          const active = date === selectedDate;
          const net = dayExamsInGrid.reduce((sum, exam) => sum + exam.totalNet, 0);
          return <button key={date} type="button" onClick={() => setSelectedDate(date)} aria-pressed={active} aria-label={`${formatDate(date, { weekday: "long", day: "numeric", month: "long" })}: ${dayExamsInGrid.length} deneme, ${net.toFixed(2)} net`} className={`flex min-h-16 flex-col items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${active ? "border-amber-400 bg-amber-500/15 text-white" : dayExamsInGrid.length ? "border-amber-500/20 bg-amber-500/5 text-zinc-100 hover:bg-amber-500/10" : "border-zinc-800/80 bg-zinc-950/40 text-zinc-500 hover:border-zinc-700"}`}><span className="text-xs">{Number(date.slice(-2))}</span>{dayExamsInGrid.length > 0 && <span className="mt-1 rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[9px] text-amber-200">{dayExamsInGrid.length} deneme · {net.toFixed(1)} net</span>}</button>;
        })}
      </CalendarGrid></div>
      <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-950/40 p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2"><div><h4 className="text-xs font-semibold capitalize text-zinc-100">{formatDate(selectedDate, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</h4><p className="mt-1 text-[10px] text-zinc-500">{dayExams.length} deneme · {dayExams.reduce((sum, exam) => sum + exam.totalNet, 0).toFixed(2)} net</p></div><ClipboardList className="h-4 w-4 text-amber-300" /></div>
        <div className="max-h-72 space-y-2 overflow-y-auto">{dayExams.length === 0 ? <p className="rounded-lg border border-dashed border-zinc-800 p-5 text-center text-xs text-zinc-500">Bu gün için deneme kaydı yok.</p> : dayExams.map((exam) => <article key={exam.id} className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><h5 className="truncate text-xs font-medium text-zinc-100">{exam.title}</h5><p className="mt-1 text-[10px] text-zinc-500">{exam.scope === "fullExam" ? "Tam deneme" : exam.scope === "subject" ? "Ders denemesi" : "Konu denemesi"} · {exam.durationMinutes} dk</p></div><span className="shrink-0 text-sm font-semibold text-emerald-300">{exam.totalNet.toFixed(2)} net</span></div><p className="mt-2 text-[10px] text-zinc-400">{exam.correctCount} doğru · {exam.incorrectCount} yanlış · {exam.emptyCount} boş</p>{exam.reviewTopics && <p className="mt-2 text-[10px] text-amber-200">Tekrar: {exam.reviewTopics}</p>}</article>)}</div>
        <div className="border-t border-zinc-800 pt-3"><button type="button" onClick={() => onAdd(selectedDate)} className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3 text-xs font-medium text-zinc-950 hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"><Plus className="h-3.5 w-3.5" />Bu güne deneme ekle</button></div>
      </div>
    </div>}
  </section>;
}
