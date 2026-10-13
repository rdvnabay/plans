import { DateInput as SharedDateInput, Input as SharedInput, Select as SharedSelect, TextArea as SharedTextArea } from "../../../shared/ui";
import React, { useMemo, useState } from "react";
import { BookOpen, CalendarDays, Pencil, Save, Trash2, X } from "lucide-react";
import { ExamSubject } from "@personalhub/api-client";
import { confirmWithToast } from "../../../shared/confirmWithToast";

interface ExamStudySession {
  id: string;
  moduleType: string;
  subjectId: string;
  subjectName: string;
  durationMinutes: number;
  correctCount?: number | null;
  incorrectCount?: number | null;
  emptyCount?: number | null;
  totalCount?: number | null;
  notes?: string | null;
  createdAt: Date | string;
}

interface ExamSessionUpdate {
  durationMinutes: number;
  correctCount: number;
  incorrectCount: number;
  emptyCount: number;
  notes?: string;
}

interface ExamYearActivityHeatmapProps {
  examType: "tyt" | "ayt" | "kpss" | "lgs";
  subjects: ExamSubject[];
  sessions: ExamStudySession[];
  timeZoneId: string;
  onUpdateSession: (sessionId: string, input: ExamSessionUpdate) => Promise<void>;
  onDeleteSession: (sessionId: string) => Promise<void>;
  onCreateSession: (date: string) => void;
}

interface DayActivity {
  date: string;
  sessions: ExamStudySession[];
  questions: number;
  correct: number;
  incorrect: number;
  empty: number;
  minutes: number;
  net: number;
}

const MONTHS = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const WEEKDAYS = ["Pzt", "", "Çar", "", "Cum", "", ""];

function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function toTimeZoneDateKey(date: Date, timeZoneId: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timeZoneId,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function getIntensity(activity: { questions: number; hasActivity?: boolean } | undefined): string {
  if (!activity) return "bg-zinc-800/70 border-zinc-700/50";
  const volume = activity.questions || (activity.hasActivity ? 1 : 0);
  if (volume === 0) return "bg-zinc-800/70 border-zinc-700/50";
  if (volume < 10) return "bg-emerald-950 border-emerald-900";
  if (volume < 25) return "bg-emerald-800 border-emerald-700";
  if (volume < 50) return "bg-emerald-600 border-emerald-500";
  return "bg-emerald-400 border-emerald-300";
}

export const ExamYearActivityHeatmap: React.FC<ExamYearActivityHeatmapProps> = ({
  examType, subjects, sessions, timeZoneId, onUpdateSession, onDeleteSession, onCreateSession,
}) => {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [subjectId, setSubjectId] = useState("all");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<ExamSessionUpdate | null>(null);
  const wrongRatio = examType === "lgs" ? 3 : 4;

  const topicSubjects = useMemo(
    () => new Map(subjects.flatMap((subject) => subject.topics.map((topic) => [topic.id, subject] as const))),
    [subjects]
  );

  const activityByDate = useMemo(() => {
    const grouped = new Map<string, ExamStudySession[]>();
    for (const session of sessions) {
      if (session.moduleType !== "exam") continue;
      const subject = topicSubjects.get(session.subjectId);
      if (!subject || (subjectId !== "all" && subject.id !== subjectId)) continue;
      const createdAt = new Date(session.createdAt);
      const dateKey = toTimeZoneDateKey(createdAt, timeZoneId);
      if (!dateKey.startsWith(`${year}-`)) continue;
      grouped.set(dateKey, [...(grouped.get(dateKey) ?? []), session]);
    }

    return new Map(Array.from(grouped, ([date, daySessions]) => {
      const questions = daySessions.reduce((sum, session) => sum + (session.totalCount ?? 0), 0);
      const correct = daySessions.reduce((sum, session) => sum + (session.correctCount ?? 0), 0);
      const incorrect = daySessions.reduce((sum, session) => sum + (session.incorrectCount ?? 0), 0);
      const empty = daySessions.reduce((sum, session) => sum + (session.emptyCount ?? Math.max(0, (session.totalCount ?? 0) - (session.correctCount ?? 0) - (session.incorrectCount ?? 0))), 0);
      const minutes = daySessions.reduce((sum, session) => sum + session.durationMinutes, 0);
      const net = Math.round((correct - incorrect / wrongRatio) * 100) / 100;
      return [date, { date, sessions: daySessions, questions, correct, incorrect, empty, minutes, net } satisfies DayActivity];
    }));
  }, [sessions, topicSubjects, subjectId, year, wrongRatio, timeZoneId]);

  const weeks = useMemo(() => {
    const firstDay = new Date(year, 0, 1);
    firstDay.setDate(firstDay.getDate() - ((firstDay.getDay() + 6) % 7));
    const lastDay = new Date(year, 11, 31);
    lastDay.setDate(lastDay.getDate() + ((7 - lastDay.getDay()) % 7));
    const result: Array<Array<{ date: string; inYear: boolean }>> = [];
    for (const cursor = new Date(firstDay); cursor <= lastDay; cursor.setDate(cursor.getDate() + 7)) {
      result.push(Array.from({ length: 7 }, (_, dayIndex) => {
        const date = new Date(cursor);
        date.setDate(date.getDate() + dayIndex);
        return { date: toDateKey(date), inYear: date.getFullYear() === year };
      }));
    }
    return result;
  }, [year]);

  const monthStartWeeks = useMemo(() => MONTHS.map((_, monthIndex) => {
    const firstDay = new Date(year, 0, 1);
    firstDay.setDate(firstDay.getDate() - ((firstDay.getDay() + 6) % 7));
    return Math.floor((new Date(year, monthIndex, 1).getTime() - firstDay.getTime()) / (7 * 24 * 60 * 60 * 1000));
  }), [year]);

  const totals = useMemo(() => Array.from(activityByDate.values()).reduce((result, day) => ({
    questions: result.questions + day.questions,
    minutes: result.minutes + day.minutes,
    correct: result.correct + day.correct,
    incorrect: result.incorrect + day.incorrect,
    activeDays: result.activeDays + 1,
    net: result.net + day.net,
  }), { questions: 0, minutes: 0, correct: 0, incorrect: 0, activeDays: 0, net: 0 }), [activityByDate]);

  const selectedDay = selectedDate ? activityByDate.get(selectedDate) : undefined;
  const selectedDayBySubject = selectedDay
    ? subjects.map((subject) => {
        const subjectSessions = selectedDay.sessions.filter((session) => topicSubjects.get(session.subjectId)?.id === subject.id);
        return {
          subject,
          sessions: subjectSessions,
          questions: subjectSessions.reduce((sum, session) => sum + (session.totalCount ?? 0), 0),
          minutes: subjectSessions.reduce((sum, session) => sum + session.durationMinutes, 0),
        };
      }).filter((row) => row.sessions.length > 0)
    : [];

  const formattedSelectedDate = selectedDate
    ? new Intl.DateTimeFormat("tr-TR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
        .format(new Date(`${selectedDate}T12:00:00Z`))
    : "";

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 sm:p-5 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-2 text-emerald-400">
              <CalendarDays className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Yıllık Ders Çalışma Aktivitesi</h3>
              <p className="mt-0.5 text-xs text-zinc-500">Günlük soru hacmini ve çalışma sürekliliğini inceleyin.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-xs text-zinc-400">
              Sınav
              <span className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 font-semibold uppercase text-zinc-200">{examType}</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-zinc-400">
              Yıl
              <SharedSelect value={year} onChange={(event) => { setYear(Number(event.target.value)); setSelectedDate(null); }} className="min-h-10 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
                {Array.from({ length: 8 }, (_, index) => currentYear - index).map((optionYear) => <option key={optionYear} value={optionYear}>{optionYear}</option>)}
              </SharedSelect>
            </label>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-center gap-2 text-xs text-zinc-400">
            <BookOpen className="h-3.5 w-3.5" />
            Ders filtresi
            <SharedSelect value={subjectId} onChange={(event) => { setSubjectId(event.target.value); setSelectedDate(null); }} className="min-h-10 min-w-44 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 focus:border-emerald-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
              <option value="all">Tüm dersler</option>
              {subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
            </SharedSelect>
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-zinc-400">
              Tarihe git
              <SharedDateInput value={selectedDate ?? ""} min={`${year}-01-01`} max={`${year}-12-31`} onChange={(event) => setSelectedDate(event.target.value || null)} className="min-h-10 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 focus:border-emerald-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500" />
            </label>
            <span className="text-[11px] text-zinc-500">Kare yoğunluğu çözülen soru sayısına göre artar.</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {[
            { label: "Çözülen soru", value: totals.questions },
            { label: "Aktif gün", value: totals.activeDays },
            { label: "Doğru / Yanlış", value: `${totals.correct} / ${totals.incorrect}` },
            { label: "Toplam net", value: Math.round(totals.net * 100) / 100 },
            { label: "Çalışma süresi", value: `${Math.round(totals.minutes / 60)} sa` },
          ].map((item) => (
            <div key={item.label} className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3">
              <p className="text-[10px] text-zinc-500">{item.label}</p>
              <p className="mt-1 text-sm font-semibold text-zinc-100">{item.value}</p>
            </div>
          ))}
        </div>

        {subjects.length === 0 ? (
          <div className="rounded-lg border border-dashed border-zinc-800 px-4 py-10 text-center text-xs text-zinc-500">Müfredat yükleniyor veya bu sınav için henüz ders bulunmuyor.</div>
        ) : (
          <div className="overflow-x-auto pb-2">
            <div className="w-max min-w-full">
              <div className="mb-2 grid gap-[3px]" style={{ gridTemplateColumns: `30px repeat(${weeks.length}, 12px)` }}>
                <span />
                {MONTHS.map((month, monthIndex) => <span key={month} className="text-[10px] text-zinc-500" style={{ gridColumnStart: (monthStartWeeks[monthIndex] ?? 0) + 2 }}>{month}</span>)}
              </div>
              <div className="grid gap-x-[3px] gap-y-[3px]" style={{ gridTemplateColumns: `30px repeat(${weeks.length}, 12px)` }}>
                {WEEKDAYS.map((weekday, rowIndex) => (
                  <React.Fragment key={`weekday-${rowIndex}`}>
                    <span className="flex h-3 items-center text-[9px] text-zinc-600">{weekday}</span>
                    {weeks.map((week, weekIndex) => {
                      const day = week[rowIndex];
                      if (!day) return <span key={weekIndex} />;
                      const activity = activityByDate.get(day.date);
                      const label = activity
                        ? `${day.date}: ${activity.questions} soru, ${activity.sessions.length} çalışma, ${activity.minutes} dakika, ${activity.net} net`
                        : `${day.date}: çalışma yok`;
                      return (
                        <button key={weekIndex} type="button" disabled={!day.inYear} title={label} aria-label={label} aria-pressed={selectedDate === day.date} onClick={() => setSelectedDate(day.date)} className={`h-3 w-3 rounded-[3px] border transition-transform hover:scale-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-default ${getIntensity(activity ? { questions: activity.questions, hasActivity: true } : undefined)} ${selectedDate === day.date ? "ring-2 ring-white ring-offset-1 ring-offset-zinc-900" : ""}`} />
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-3">
          <span className="text-[11px] text-zinc-500">{subjectId === "all" ? "Tüm dersler" : subjects.find((subject) => subject.id === subjectId)?.name} · {year}</span>
          <div className="flex items-center gap-1.5 text-[10px] text-zinc-500">
            <span>Az</span>
            {[undefined, { questions: 5, hasActivity: true }, { questions: 15, hasActivity: true }, { questions: 35, hasActivity: true }, { questions: 60, hasActivity: true }].map((activity, index) => <span key={index} className={`h-3 w-3 rounded-[3px] border ${getIntensity(activity)}`} />)}
            <span>Çok</span>
          </div>
        </div>
      </section>

      {selectedDate && (
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
            <h4 className="text-sm font-semibold text-white">{formattedSelectedDate}</h4>
            {selectedDay ? <p className="mt-1 text-xs text-zinc-400">{selectedDay.questions} soru · {selectedDay.sessions.length} çalışma · {selectedDay.minutes} dk · {selectedDay.net} net</p> : <p className="mt-1 text-xs text-zinc-500">Bu gün için çalışma kaydı yok.</p>}
            </div>
            <button type="button" onClick={() => onCreateSession(selectedDate)} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
              <CalendarDays className="h-4 w-4" />
              {selectedDay ? "Bu güne çalışma ekle" : "Bu güne çalışma kaydet"}
            </button>
          </div>
          {selectedDayBySubject.length > 0 && (
            <div className="space-y-2">
              {selectedDayBySubject.map((row) => (
                <div key={row.subject.id} className="space-y-2 rounded-lg border border-zinc-800 bg-zinc-950/50 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-zinc-200">{row.subject.name}</span>
                    <span className="text-zinc-400">{row.questions} soru · {row.sessions.length} çalışma · {row.minutes} dk</span>
                  </div>
                  {row.sessions.map((session) => (
                    <div key={session.id} className="rounded-lg border border-zinc-800/80 bg-zinc-900/70 p-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-medium text-zinc-200">{session.subjectName}</p>
                          <p className="mt-1 text-[11px] text-zinc-500">
                            {session.correctCount ?? 0} doğru · {session.incorrectCount ?? 0} yanlış · {session.emptyCount ?? 0} boş · {session.durationMinutes} dk
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            aria-label="Çalışma kaydını düzenle"
                            onClick={() => {
                              setEditingSessionId(session.id);
                              setEditDraft({
                                durationMinutes: session.durationMinutes,
                                correctCount: session.correctCount ?? 0,
                                incorrectCount: session.incorrectCount ?? 0,
                                emptyCount: session.emptyCount ?? Math.max(
                                  0,
                                  (session.totalCount ?? 0) - (session.correctCount ?? 0) - (session.incorrectCount ?? 0),
                                ),
                                notes: session.notes ?? "",
                              });
                            }}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-zinc-700 text-zinc-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                          ><Pencil className="h-3.5 w-3.5" /></button>
                          <button
                            type="button"
                            aria-label="Çalışma kaydını sil"
                            onClick={async () => {
                              if (await confirmWithToast("Bu çalışma kaydını silmek istiyor musunuz?")) {
                                await onDeleteSession(session.id);
                              }
                            }}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-zinc-700 text-zinc-400 transition-colors hover:border-red-500/40 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                          ><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      </div>
                      {editingSessionId === session.id && editDraft && (
                        <form
                          className="mt-3 space-y-3 border-t border-zinc-800 pt-3"
                          onSubmit={async (event) => {
                            event.preventDefault();
                            try {
                              await onUpdateSession(session.id, editDraft);
                              setEditingSessionId(null);
                              setEditDraft(null);
                            } catch { /* The page mutation reports the failure. */ }
                          }}
                        >
                          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {([
                              ["Süre (dk)", "durationMinutes"],
                              ["Doğru", "correctCount"],
                              ["Yanlış", "incorrectCount"],
                              ["Boş", "emptyCount"],
                            ] as const).map(([label, field]) => (
                              <label key={field} className="text-[11px] text-zinc-400">
                                {label}
                                <SharedInput
                                  type="number"
                                  min={0}
                                  max={field === "durationMinutes" ? 1440 : undefined}
                                  required
                                  value={editDraft[field]}
                                  onChange={(event) => setEditDraft({ ...editDraft, [field]: Math.max(0, Number(event.target.value) || 0) })}
                                  className="mt-1 min-h-10 w-full rounded-md border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                                />
                              </label>
                            ))}
                          </div>
                          <label className="block text-[11px] text-zinc-400">
                            Not
                            <SharedTextArea
                              value={editDraft.notes}
                              maxLength={2000}
                              rows={2}
                              onChange={(event) => setEditDraft({ ...editDraft, notes: event.target.value })}
                              className="mt-1 w-full resize-y rounded-md border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                            />
                          </label>
                          <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => { setEditingSessionId(null); setEditDraft(null); }} className="inline-flex min-h-10 items-center gap-1 rounded-md px-3 text-xs text-zinc-400 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"><X className="h-3.5 w-3.5" /> Vazgeç</button>
                            <button type="submit" className="inline-flex min-h-10 items-center gap-1 rounded-md bg-emerald-500 px-3 text-xs font-medium text-zinc-950 hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"><Save className="h-3.5 w-3.5" /> Kaydet</button>
                          </div>
                        </form>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
