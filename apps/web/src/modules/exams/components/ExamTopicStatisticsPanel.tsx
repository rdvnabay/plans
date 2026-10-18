import React, { useMemo, useState } from "react";
import { StudySession } from "@personalhub/shared";
import { ExamProgressDto, ExamTopic } from "@personalhub/api-client";
import { BarChart3, CalendarDays, Clock3 } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Period = "7days" | "30days" | "90days" | "all";

interface Props {
  topic: ExamTopic;
  subjectName: string;
  progress?: ExamProgressDto;
  sessions: StudySession[];
  examType: string;
  timeZoneId: string;
}

const periodOptions: Array<{ value: Period; label: string; days?: number }> = [
  { value: "7days", label: "7 gün", days: 7 },
  { value: "30days", label: "30 gün", days: 30 },
  { value: "90days", label: "90 gün", days: 90 },
  { value: "all", label: "Tümü" },
];

function localDateKey(value: string | Date, timeZoneId: string) {
  const date = value instanceof Date ? value : new Date(value);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timeZoneId,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function formatDate(value: string | Date, timeZoneId: string, options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  return new Intl.DateTimeFormat("tr-TR", { ...options, timeZone: timeZoneId }).format(value instanceof Date ? value : new Date(value));
}

export const ExamTopicStatisticsPanel: React.FC<Props> = ({ topic, subjectName, progress, sessions, examType, timeZoneId }) => {
  const [period, setPeriod] = useState<Period>("30days");
  const allTopicSessions = useMemo(() => sessions
    .filter((session) => session.moduleType === "exam" && session.subjectId === topic.id)
    .sort((left, right) => new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime()), [sessions, topic.id]);

  const filteredSessions = useMemo(() => {
    const days = periodOptions.find((option) => option.value === period)?.days;
    if (!days) return allTopicSessions;
    const today = localDateKey(new Date(), timeZoneId);
    const start = new Date(`${today}T00:00:00Z`);
    start.setUTCDate(start.getUTCDate() - days + 1);
    const startKey = start.toISOString().slice(0, 10);
    return allTopicSessions.filter((session) => localDateKey(session.createdAt, timeZoneId) >= startKey);
  }, [allTopicSessions, period, timeZoneId]);

  const totals = filteredSessions.reduce((result, session) => {
    const correct = session.correctCount ?? 0;
    const incorrect = session.incorrectCount ?? 0;
    const empty = session.emptyCount ?? Math.max(0, (session.totalCount ?? 0) - correct - incorrect);
    result.questions += session.totalCount ?? correct + incorrect + empty;
    result.correct += correct;
    result.incorrect += incorrect;
    result.empty += empty;
    result.minutes += session.durationMinutes ?? 0;
    result.net += correct - incorrect / (examType === "lgs" ? 3 : 4);
    return result;
  }, { questions: 0, correct: 0, incorrect: 0, empty: 0, minutes: 0, net: 0 });

  const dailyTrend = useMemo(() => {
    const days = new Map<string, number>();
    filteredSessions.forEach((session) => {
      const key = localDateKey(session.createdAt, timeZoneId);
      const net = (session.correctCount ?? 0) - (session.incorrectCount ?? 0) / (examType === "lgs" ? 3 : 4);
      days.set(key, (days.get(key) ?? 0) + net);
    });
    return Array.from(days.entries()).sort(([a], [b]) => a.localeCompare(b)).map(([date, net]) => ({
      date,
      label: formatDate(`${date}T12:00:00Z`, "UTC", { day: "numeric", month: "short" }),
      net: Math.round(net * 100) / 100,
    }));
  }, [examType, filteredSessions, timeZoneId]);

  const accuracy = totals.questions > 0 ? Math.round((totals.correct / totals.questions) * 100) : 0;
  const recentSessions = [...filteredSessions].reverse().slice(0, 5);

  return (
    <section aria-labelledby="topic-statistics-title" className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950/70 shadow-sm shadow-black/10">
        <header className="flex items-start justify-between gap-4 border-b border-indigo-400/20 bg-gradient-to-r from-indigo-500/15 via-indigo-500/[0.07] to-transparent px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-start gap-3">
            <div className="rounded-lg border border-indigo-300/20 bg-indigo-400/10 p-2 text-indigo-200"><BarChart3 className="h-4 w-4" /></div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-indigo-200/80">{examType.toUpperCase()} <span className="mx-1 text-indigo-200/40">/</span> {subjectName}</p>
              <h2 id="topic-statistics-title" className="mt-1 truncate text-base font-semibold text-indigo-100">{topic.name}</h2>
              <p className="mt-0.5 text-xs text-indigo-100/60">Konu performans özeti</p>
            </div>
          </div>
        </header>

        <div className="space-y-4 p-3 sm:p-4">
          <div className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-900/30 p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
            <div>
              <h3 className="text-xs font-semibold text-zinc-200">İncelenen dönem</h3>
              <p className="mt-1 text-[11px] text-zinc-500">{progress?.sessionCount ?? allTopicSessions.length} toplam seans <span className="mx-1 text-zinc-700">·</span> Son çalışma: {progress?.lastStudiedAt ? formatDate(progress.lastStudiedAt, timeZoneId) : "Henüz yok"}</p>
            </div>
            <div aria-label="İstatistik dönemi" className="flex flex-wrap rounded-lg border border-zinc-800 bg-zinc-900/70 p-1">
              {periodOptions.map((option) => <button key={option.value} type="button" aria-pressed={period === option.value} onClick={() => setPeriod(option.value)} className={`rounded-md px-3 py-1.5 text-[11px] font-medium transition-colors ${period === option.value ? "bg-amber-400 text-zinc-950" : "text-zinc-400 hover:text-zinc-100"}`}>{option.label}</button>)}
            </div>
          </div>

          <section aria-label="Konu performans özeti" className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3 sm:p-4">
            <h3 className="text-xs font-semibold text-zinc-200">Konu performansı</h3>
            <dl className="mt-3 grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-3 lg:grid-cols-4">
              <SummaryValue label="Toplam soru" value={totals.questions.toLocaleString("tr-TR")} />
              <SummaryValue label="Doğru" value={totals.correct.toLocaleString("tr-TR")} />
              <SummaryValue label="Yanlış" value={totals.incorrect.toLocaleString("tr-TR")} />
              <SummaryValue label="Boş" value={totals.empty.toLocaleString("tr-TR")} />
              <SummaryValue label="Net" value={Number(totals.net.toFixed(2)).toLocaleString("tr-TR")} />
              <SummaryValue label="Doğruluk oranı" value={`%${accuracy}`} />
              <SummaryValue label="Çalışma süresi" value={`${totals.minutes} dk`} />
            </dl>
          </section>

          <section className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-3 sm:p-4">
            <div className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-zinc-400" /><div><h3 className="text-xs font-semibold text-zinc-100">Günlük net değişimi</h3><p className="mt-0.5 text-[10px] text-zinc-500">Günlük net toplamı</p></div></div>
            <div className="mt-3 h-40 sm:h-44">
              {dailyTrend.length === 0 ? <div className="flex h-full items-center justify-center text-xs text-zinc-500">Bu dönemde kayıt bulunmuyor.</div> : <ResponsiveContainer width="100%" height="100%"><LineChart data={dailyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="label" stroke="var(--chart-axis)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--chart-axis)" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: "var(--chart-tooltip-bg)", borderColor: "var(--chart-tooltip-border)", borderRadius: "0.75rem", fontSize: "11px", color: "var(--chart-foreground)" }} formatter={(value: number) => [`${value} net`, "Günlük net"]} />
                <Line type="monotone" dataKey="net" stroke="#fbbf24" strokeWidth={2.5} dot={{ fill: "#fbbf24", r: 3 }} activeDot={{ r: 5 }} />
              </LineChart></ResponsiveContainer>}
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-zinc-800">
            <div className="border-b border-zinc-800 px-4 py-3"><h3 className="text-xs font-semibold text-zinc-100">Son çalışma kayıtları</h3></div>
            {recentSessions.length === 0 ? <p className="px-4 py-6 text-center text-xs text-zinc-500">Bu dönemde çalışma kaydı yok.</p> : <div className="divide-y divide-zinc-800/80">
              {recentSessions.map((session) => {
                const correct = session.correctCount ?? 0;
                const incorrect = session.incorrectCount ?? 0;
                const empty = session.emptyCount ?? Math.max(0, (session.totalCount ?? 0) - correct - incorrect);
                const net = correct - incorrect / (examType === "lgs" ? 3 : 4);
                return <div key={session.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs">
                  <div><p className="font-medium text-zinc-200">{formatDate(session.createdAt, timeZoneId)}</p><p className="mt-1 text-[10px] text-zinc-500">{session.totalCount ?? correct + incorrect + empty} soru · {correct} D / {incorrect} Y / {empty} B</p></div>
                  <div className="flex items-center gap-3 text-[11px]"><span className="font-mono font-semibold text-amber-200">{Number(net.toFixed(2))} net</span><span className="text-zinc-500">{session.durationMinutes} dk</span></div>
                </div>;
              })}
            </div>}
          </section>
        </div>
    </section>
  );
};

const SummaryValue: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="min-w-0">
    <dt className="text-[11px] text-zinc-500">{label}</dt>
    <dd className="mt-0.5 text-sm font-semibold tabular-nums text-zinc-100">{value}</dd>
  </div>
);
