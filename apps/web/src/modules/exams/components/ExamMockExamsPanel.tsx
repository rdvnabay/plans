import React, { useEffect, useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, type CreateMockExamInput, type ExamSubject, type MockExamDto, type MockExamScope } from "@personalhub/api-client";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowDownRight, ArrowUpRight, BookOpen, CheckCircle2, ChevronDown, ClipboardList, Minus, Plus, Target, TrendingUp, Trophy, X } from "lucide-react";
import { toast } from "sonner";
import { DateInput, Input, Select, TextArea } from "../../../shared/ui";

type ExamType = MockExamDto["examType"];
type ResultRow = { correct: string; incorrect: string; empty: string };

/** Official section sizes: question limits let the form derive "boş" automatically for full mock exams. */
const EXAM_FORMATS: Record<ExamType, { minutes: number; sections: Array<[id: string, name: string, questions: number]>; presets?: Array<{ label: string; ids: string[] }> }> = {
  tyt: { minutes: 165, sections: [["tyt_turkce", "Türkçe", 40], ["tyt_sosyal", "Sosyal Bilimler", 20], ["tyt_mat", "Temel Matematik", 40], ["tyt_fen", "Fen Bilimleri", 20]] },
  ayt: {
    minutes: 180,
    sections: [["ayt_mat", "Matematik", 40], ["ayt_fizik", "Fizik", 14], ["ayt_kimya", "Kimya", 13], ["ayt_biyoloji", "Biyoloji", 13], ["ayt_edebiyat", "Türk Dili ve Edebiyatı", 24], ["ayt_tarih1", "Tarih-1", 10], ["ayt_cografya1", "Coğrafya-1", 6], ["ayt_tarih2", "Tarih-2", 11], ["ayt_cografya2", "Coğrafya-2", 11], ["ayt_felsefe", "Felsefe Grubu", 12], ["ayt_din", "Din Kültürü ve Ahlak Bilgisi", 6]],
    presets: [
      { label: "Sayısal", ids: ["ayt_mat", "ayt_fizik", "ayt_kimya", "ayt_biyoloji"] },
      { label: "Eşit ağırlık", ids: ["ayt_mat", "ayt_edebiyat", "ayt_tarih1", "ayt_cografya1"] },
      { label: "Sözel", ids: ["ayt_edebiyat", "ayt_tarih1", "ayt_cografya1", "ayt_tarih2", "ayt_cografya2", "ayt_felsefe", "ayt_din"] },
    ],
  },
  kpss: { minutes: 130, sections: [["kpss_turkce", "Türkçe", 30], ["kpss_matematik", "Matematik ve Geometri", 30], ["kpss_tarih", "Tarih", 27], ["kpss_cografya", "Coğrafya", 18], ["kpss_vatandaslik", "Vatandaşlık", 9], ["kpss_guncel", "Güncel Bilgiler", 6]] },
  lgs: { minutes: 155, sections: [["lgs_turkce", "Türkçe", 20], ["lgs_mat", "Matematik", 20], ["lgs_fen", "Fen Bilimleri", 20], ["lgs_inkilap", "T.C. İnkılap Tarihi ve Atatürkçülük", 10], ["lgs_din", "Din Kültürü ve Ahlak Bilgisi", 10], ["lgs_ingilizce", "İngilizce", 10]] },
};

const SCOPES: Array<{ scope: MockExamScope; label: string; detail: string; icon: typeof ClipboardList }> = [
  { scope: "fullExam", label: "Tam deneme", detail: "Tüm dersler", icon: ClipboardList },
  { scope: "subject", label: "Branş", detail: "Tek ders", icon: BookOpen },
  { scope: "topic", label: "Konu testi", detail: "Tek konu", icon: Target },
];
const SCOPE_LABELS: Record<MockExamScope, string> = { fullExam: "Tam deneme", subject: "Branş", topic: "Konu testi" };
const EMPTY_ROW: ResultRow = { correct: "", incorrect: "", empty: "" };

const normalize = (value: string) => value.toLocaleLowerCase("tr-TR").trim();
const toCount = (value: string) => Math.max(0, Math.floor(Number(value) || 0));
const formatNet = (value: number) => value.toLocaleString("tr-TR", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const toDateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const formatShortDate = (iso: string) => new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });

function questionLimit(examType: ExamType, subject: ExamSubject): number | null {
  const section = EXAM_FORMATS[examType].sections.find(([id, name]) => id === subject.id || normalize(name) === normalize(subject.name));
  return section?.[2] ?? null;
}

function readStoredSelection(examType: ExamType): string[] | null {
  try {
    const value = localStorage.getItem(`personalhub.exam-mock-subjects.${examType}`);
    return value ? JSON.parse(value) as string[] : null;
  } catch {
    return null;
  }
}

function storeSelection(examType: ExamType, ids: string[]) {
  try { localStorage.setItem(`personalhub.exam-mock-subjects.${examType}`, JSON.stringify(ids)); } catch { /* optional convenience */ }
}

const Delta: React.FC<{ value: number | null; suffix?: string }> = ({ value, suffix = "" }) => {
  if (value == null) return null;
  const rounded = Math.round(value * 100) / 100;
  const Icon = rounded > 0 ? ArrowUpRight : rounded < 0 ? ArrowDownRight : Minus;
  const color = rounded > 0 ? "text-emerald-300 bg-emerald-400/10" : rounded < 0 ? "text-rose-300 bg-rose-400/10" : "text-zinc-400 bg-zinc-800";
  return <span className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${color}`}><Icon className="h-3 w-3" />{rounded > 0 ? "+" : ""}{formatNet(rounded)}{suffix}</span>;
};

/** Correct / incorrect / empty share as one thin bar, so a row reads at a glance. */
const ResultBar: React.FC<{ correct: number; incorrect: number; empty: number; total?: number }> = ({ correct, incorrect, empty, total }) => {
  const base = Math.max(total ?? 0, correct + incorrect + empty, 1);
  return <div className="flex h-1.5 overflow-hidden rounded-full bg-zinc-800" aria-hidden="true">
    <div className="bg-emerald-400" style={{ width: `${(correct / base) * 100}%` }} />
    <div className="bg-rose-400" style={{ width: `${(incorrect / base) * 100}%` }} />
    <div className="bg-zinc-500" style={{ width: `${(empty / base) * 100}%` }} />
  </div>;
};

export function ExamMockExamsPanel({ examType, subjects: curriculumSubjects, exams, isLoading, isError, requestedDate, onRequestHandled }: {
  examType: ExamType;
  subjects: ExamSubject[];
  exams: MockExamDto[];
  isLoading: boolean;
  isError: boolean;
  /** Set by the calendar: opens the entry form on that date. */
  requestedDate: string | null;
  onRequestHandled: () => void;
}) {
  const queryClient = useQueryClient();
  const format = EXAM_FORMATS[examType];
  // Booklet order (e.g. TYT: Türkçe, Sosyal, Matematik, Fen) so typing follows the answer key.
  const subjects = useMemo(() => {
    const rank = (subject: ExamSubject) => {
      const index = format.sections.findIndex(([id, name]) => id === subject.id || normalize(name) === normalize(subject.name));
      return index < 0 ? format.sections.length : index;
    };
    return [...curriculumSubjects].sort((left, right) => rank(left) - rank(right));
  }, [curriculumSubjects, format]);
  const examLabel = examType.toUpperCase();
  const penalty = examType === "lgs" ? 3 : 4;
  const today = toDateKey(new Date());
  const yesterday = toDateKey(new Date(Date.now() - 86_400_000));

  const [isEntryOpen, setIsEntryOpen] = useState(false);
  const [scope, setScope] = useState<MockExamScope>("fullExam");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(today);
  const [duration, setDuration] = useState(String(format.minutes));
  const [subjectId, setSubjectId] = useState("");
  const [topicId, setTopicId] = useState("");
  const [rows, setRows] = useState<Record<string, ResultRow>>({});
  const [includedIds, setIncludedIds] = useState<string[] | null>(() => readStoredSelection(examType));
  const [notes, setNotes] = useState("");
  const [studyNotes, setStudyNotes] = useState("");
  const [reviewTopics, setReviewTopics] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const sortedExams = useMemo(() => [...exams].sort((left, right) => right.takenAt.localeCompare(left.takenAt)), [exams]);
  // Branş/konu results are only comparable with earlier tests of the same subject or topic.
  const isSameTarget = (left: MockExamDto, right: MockExamDto) => left.scope === right.scope
    && (left.scope === "fullExam" || (left.results[0]?.subjectId === right.results[0]?.subjectId && (left.scope !== "topic" || left.results[0]?.topicId === right.results[0]?.topicId)));
  const previousOf = (exam: MockExamDto) => sortedExams.slice(sortedExams.indexOf(exam) + 1).find((item) => isSameTarget(item, exam)) ?? null;
  const fullExamCount = sortedExams.filter((exam) => exam.scope === "fullExam").length;
  const scopeExams = sortedExams.filter((exam) => exam.scope === scope);
  const latest = scopeExams[0] ?? null;
  const latestPrevious = latest ? previousOf(latest) : null;
  const best = scopeExams.reduce<MockExamDto | null>((top, exam) => (!top || exam.totalNet > top.totalNet ? exam : top), null);
  const recentAverage = scopeExams.length > 0 ? scopeExams.slice(0, 5).reduce((sum, exam) => sum + exam.totalNet, 0) / Math.min(5, scopeExams.length) : null;
  const trend = scopeExams.slice(0, 12).reverse().map((exam) => ({ label: formatShortDate(exam.takenAt), net: Math.round(exam.totalNet * 100) / 100, title: exam.title }));
  const breakdown = (() => {
    if (scope === "fullExam") {
      return (latest?.results ?? []).map((result) => {
        const previous = latestPrevious?.results.find((item) => item.subjectId === result.subjectId);
        const limit = format.sections.find(([id, name]) => id === result.subjectId || normalize(name) === normalize(result.subjectName))?.[2] ?? result.totalCount;
        return { key: result.id, name: result.subjectName, net: result.netScore, correct: result.correctCount, incorrect: result.incorrectCount, empty: result.emptyCount, total: limit, delta: previous ? result.netScore - previous.netScore : null };
      });
    }
    const latestByTarget = new Map<string, MockExamDto>();
    scopeExams.forEach((exam) => {
      const key = (scope === "topic" ? exam.results[0]?.topicId : exam.results[0]?.subjectId) ?? exam.id;
      if (!latestByTarget.has(key)) latestByTarget.set(key, exam);
    });
    return Array.from(latestByTarget.values()).slice(0, 8).map((exam) => {
      const result = exam.results[0];
      const previous = previousOf(exam);
      return { key: exam.id, name: result?.topicName?.replace(/^[^:：]+[:：]\s*/, "") ?? result?.subjectName ?? exam.title, net: exam.totalNet, correct: exam.correctCount, incorrect: exam.incorrectCount, empty: exam.emptyCount, total: exam.totalQuestions, delta: previous ? exam.totalNet - previous.totalNet : null };
    });
  })();

  const selectedSubject = subjects.find((subject) => subject.id === subjectId) ?? subjects[0];
  const selectedTopic = selectedSubject?.topics.find((topic) => topic.id === topicId) ?? selectedSubject?.topics[0];
  const included = includedIds ? subjects.filter((subject) => includedIds.includes(subject.id)) : subjects;
  const entryRows = scope === "fullExam"
    ? included.map((subject) => ({ key: subject.id, subject, topic: null, limit: questionLimit(examType, subject) }))
    : selectedSubject && (scope === "subject" || selectedTopic)
      ? [{ key: scope === "topic" ? selectedTopic!.id : selectedSubject.id, subject: selectedSubject, topic: scope === "topic" ? selectedTopic! : null, limit: null }]
      : [];
  const computedRows = entryRows.map((row) => {
    const values = rows[row.key] ?? EMPTY_ROW;
    const correct = toCount(values.correct);
    const incorrect = toCount(values.incorrect);
    const empty = row.limit != null ? Math.max(0, row.limit - correct - incorrect) : toCount(values.empty);
    return { ...row, values, correct, incorrect, empty, net: correct - incorrect / penalty, isOver: row.limit != null && correct + incorrect > row.limit };
  });
  const totals = computedRows.reduce((sum, row) => ({
    correct: sum.correct + row.correct, incorrect: sum.incorrect + row.incorrect, empty: sum.empty + row.empty,
    answered: sum.answered + row.correct + row.incorrect + (row.limit == null ? row.empty : 0),
  }), { correct: 0, incorrect: 0, empty: 0, answered: 0 });
  const totalNet = totals.correct - totals.incorrect / penalty;
  const hasOverflow = computedRows.some((row) => row.isOver);
  const lastSameScope = sortedExams.find((exam) => exam.scope === scope && (scope === "fullExam" || exam.results[0]?.[scope === "topic" ? "topicId" : "subjectId"] === (scope === "topic" ? selectedTopic?.id : selectedSubject?.id)));
  const defaultTitle = scope === "fullExam" ? `${examLabel} Deneme ${fullExamCount + 1}`
    : scope === "subject" ? `${selectedSubject?.name ?? "Branş"} denemesi`
      : `${selectedTopic?.name.replace(/^[^:：]+[:：]\s*/, "") ?? "Konu"} testi`;
  const canSave = computedRows.length > 0 && totals.answered > 0 && !hasOverflow;

  const resetEntry = () => {
    setTitle(""); setNotes(""); setStudyNotes(""); setReviewTopics(""); setRows({});
  };
  const openEntry = (nextDate = today) => {
    setRows({});
    setDate(nextDate);
    setDuration(scope === "fullExam" ? String(format.minutes) : "");
    setIsEntryOpen(true);
  };
  const selectScope = (nextScope: MockExamScope) => {
    if (nextScope === scope) return;
    setScope(nextScope);
    setRows({});
    setExpandedId(null);
    setDuration(nextScope === "fullExam" ? String(format.minutes) : "");
  };

  useEffect(() => {
    if (!requestedDate) return;
    openEntry(requestedDate);
    onRequestHandled();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestedDate]);

  const mutation = useMutation({
    mutationFn: (input: CreateMockExamInput) => apiClient.createMockExam(input),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["mock-exams", examType] });
      resetEntry();
      setIsEntryOpen(false);
      setExpandedId(response.data.id);
      toast.success(`Deneme kaydedildi · ${formatNet(response.data.totalNet)} net`);
    },
    onError: () => toast.error("Deneme kaydedilemedi."),
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSave) { toast.error(hasOverflow ? "Doğru + yanlış, dersin soru sayısını aşamaz." : "En az bir dersin sonucunu girin."); return; }
    const minutes = toCount(duration);
    const results = computedRows
      .filter((row) => scope !== "fullExam" || row.correct + row.incorrect + row.empty > 0)
      .map((row) => ({
        subjectId: row.subject.id, subjectName: row.subject.name,
        ...(row.topic ? { topicId: row.topic.id, topicName: row.topic.name } : {}),
        correctCount: row.correct, incorrectCount: row.incorrect, emptyCount: row.empty,
        durationMinutes: scope === "fullExam" ? 0 : minutes,
      }));
    mutation.mutate({
      examType, scope, title: title.trim() || defaultTitle, takenAt: new Date(`${date}T12:00:00`).toISOString(),
      durationMinutes: minutes, notes, studyNotes, reviewTopics, results,
    });
  };

  const updateRow = (key: string, field: keyof ResultRow, value: string) => {
    const sanitized = value.replace(/\D/g, "").slice(0, 3);
    setRows((current) => ({ ...current, [key]: { ...(current[key] ?? EMPTY_ROW), [field]: sanitized } }));
  };
  const toggleSubject = (id: string) => {
    const current = includedIds ?? subjects.map((subject) => subject.id);
    const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    if (next.length === 0) return;
    setIncludedIds(next);
    storeSelection(examType, next);
  };
  const applyPreset = (ids: string[] | null) => {
    const available = ids?.filter((id) => subjects.some((subject) => subject.id === id)) ?? null;
    setIncludedIds(available && available.length > 0 ? available : null);
    storeSelection(examType, available ?? subjects.map((subject) => subject.id));
  };
  // Enter moves to the next score field instead of submitting, so a whole exam can be typed without the mouse.
  const handleScoreKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const fields = Array.from(event.currentTarget.form?.querySelectorAll<HTMLInputElement>("[data-score-field]") ?? []);
    const next = fields[fields.indexOf(event.currentTarget) + 1];
    if (next) next.focus();
    else event.currentTarget.form?.querySelector<HTMLButtonElement>("button[type=submit]")?.focus();
  };

  const mobileCaption = (text: string, tone: string) => <span className={`mb-1 block text-center text-[9px] font-semibold uppercase tracking-wide sm:hidden ${tone}`}>{text}</span>;
  const scoreInput = (key: string, field: keyof ResultRow, label: string, value: string, tone: string) => (
    <div>{mobileCaption(field === "correct" ? "Doğru" : field === "incorrect" ? "Yanlış" : "Boş", field === "correct" ? "text-emerald-300/80" : field === "incorrect" ? "text-rose-300/80" : "text-zinc-500")}<Input data-score-field aria-label={label} placeholder="0" inputMode="numeric" autoComplete="off" value={value}
      onChange={(event) => updateRow(key, field, event.target.value)} onKeyDown={handleScoreKeyDown} onFocus={(event) => event.currentTarget.select()}
      accent={field === "correct" ? "emerald" : "amber"} className={`h-11 text-center text-base font-semibold tabular-nums ${tone}`} /></div>
  );

  const scopeLabel = SCOPE_LABELS[scope];
  const activePreset = format.presets?.find((preset) => preset.ids.length === included.length && preset.ids.every((id) => included.some((subject) => subject.id === id)));

  // The header (with the scope switch) never moves; only the area under it changes, and it scrolls on its own.
  return (
    <div className="flex h-[calc(100dvh-9rem)] min-h-[32rem] flex-col gap-4 xl:h-full xl:min-h-0">
      <header className="relative isolate flex shrink-0 flex-wrap items-end justify-between gap-4 overflow-hidden rounded-2xl border border-indigo-400/15 bg-gradient-to-br from-indigo-950 via-slate-900 to-zinc-900 p-4 shadow-lg shadow-black/10 sm:p-5">
        <div className="pointer-events-none absolute -right-12 -top-24 -z-10 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-200">{examLabel} · DENEME TAKİBİ</p>
          <h3 className="mt-1 text-lg font-semibold tracking-tight text-white">{isEntryOpen ? `Yeni ${scopeLabel.toLocaleLowerCase("tr-TR")}` : "Deneme takibi"}</h3>
          <p className="mt-1 text-xs text-slate-300">Sonuçlarını kaydet, gelişimini tek bakışta takip et.</p>
        </div>
        <div className="flex items-center gap-2">
          <div role="radiogroup" aria-label="Deneme türü" className="flex rounded-xl border border-white/10 bg-slate-950/40 p-1 shadow-sm">
            {SCOPES.map(({ scope: value, label, icon: Icon }) => <button key={value} type="button" role="radio" aria-checked={scope === value} onClick={() => selectScope(value)} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-medium transition-colors ${scope === value ? "bg-white text-indigo-950 shadow-sm" : "text-slate-300 hover:bg-white/[0.08] hover:text-white"}`}><Icon className={`h-3.5 w-3.5 ${scope === value ? "text-indigo-700" : ""}`} />{label}</button>)}
          </div>
          <button type="button" onClick={() => (isEntryOpen ? setIsEntryOpen(false) : openEntry())} className={`inline-flex h-10 w-36 items-center justify-center gap-2 rounded-xl text-xs font-semibold transition-colors ${isEntryOpen ? "border border-white/15 bg-white/[0.08] text-white hover:bg-white/[0.12]" : "bg-white text-indigo-950 shadow-sm hover:bg-indigo-50"}`}>{isEntryOpen ? <><X className="h-4 w-4" />Kapat</> : <><Plus className="h-4 w-4" />Deneme ekle</>}</button>
        </div>
      </header>

      {isEntryOpen ? <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/70">
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-4 [scrollbar-gutter:stable] sm:p-5">
          {/* 1 · Ne zaman, hangi deneme */}
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_7rem]">
            <label className="text-[11px] font-medium text-zinc-400">Deneme adı <span className="font-normal text-zinc-600">(isteğe bağlı)</span>
              <Input maxLength={160} value={title} onChange={(event) => setTitle(event.target.value)} placeholder={defaultTitle} accent="amber" className="mt-1.5 h-10" />
            </label>
            <div className="text-[11px] font-medium text-zinc-400">
              <div className="flex items-center justify-between"><label htmlFor="mock-date">Tarih</label><span className="flex gap-1">{([[today, "Bugün"], [yesterday, "Dün"]] as const).map(([value, label]) => <button key={value} type="button" onClick={() => setDate(value)} className={`rounded-md px-1.5 py-0.5 text-[10px] transition ${date === value ? "bg-amber-400/15 text-amber-200" : "text-zinc-500 hover:text-zinc-200"}`}>{label}</button>)}</span></div>
              <DateInput id="mock-date" required max={today} value={date} onChange={(event) => setDate(event.target.value)} accent="amber" className="mt-1.5 h-10" />
            </div>
            <label className="text-[11px] font-medium text-zinc-400">Süre (dk)
              <Input inputMode="numeric" value={duration} onChange={(event) => setDuration(event.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="—" accent="amber" className="mt-1.5 h-10 tabular-nums" />
            </label>
          </div>

          {/* 2 · Kapsam seçimi */}
          <div>
            <div className="mb-2 flex h-6 items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-zinc-400">{scope === "fullExam" ? "Dersler" : "Ders seç"}</span>
              {scope === "fullExam" && format.presets && <div className="flex gap-1">
                <button type="button" aria-pressed={included.length === subjects.length} onClick={() => applyPreset(null)} className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold transition ${included.length === subjects.length ? "border-amber-300/40 bg-amber-300/10 text-amber-200" : "border-zinc-800 text-zinc-400 hover:text-white"}`}>Tümü</button>
                {format.presets.map((preset) => <button key={preset.label} type="button" aria-pressed={activePreset === preset} onClick={() => applyPreset(preset.ids)} className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold transition ${activePreset === preset ? "border-amber-300/40 bg-amber-300/10 text-amber-200" : "border-zinc-800 text-zinc-400 hover:text-white"}`}>{preset.label}</button>)}
              </div>}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {subjects.map((subject) => {
                const isOn = scope === "fullExam" ? included.some((item) => item.id === subject.id) : selectedSubject?.id === subject.id;
                return <button key={subject.id} type="button" aria-pressed={isOn} onClick={() => { if (scope === "fullExam") { toggleSubject(subject.id); return; } setSubjectId(subject.id); setTopicId(""); setRows({}); }} className={`rounded-lg border px-3 py-1.5 text-xs transition ${isOn ? "border-amber-300/40 bg-amber-300/10 text-amber-100" : "border-zinc-800 bg-zinc-950/40 text-zinc-500 hover:border-zinc-700 hover:text-zinc-200"}`}>{subject.name}</button>;
              })}
            </div>
          </div>

          {/* 3 · Sonuçlar */}
          <div className="rounded-xl border border-zinc-800">
            <div className="hidden grid-cols-[minmax(0,1fr)_repeat(3,4.75rem)_4.5rem] gap-2 border-b border-zinc-800 bg-zinc-950/40 px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-zinc-500 sm:grid">
              <span>{scope === "topic" ? "Konu" : "Ders"}</span><span className="text-center text-emerald-300/80">Doğru</span><span className="text-center text-rose-300/80">Yanlış</span><span className="text-center">Boş</span><span className="text-right">Net</span>
            </div>
            {computedRows.length === 0 && <p className="p-5 text-center text-xs text-zinc-500">Önce bu sınav türü için müfredat dersleri oluşturun.</p>}
            {computedRows.map((row) => {
              const name = row.topic?.name ?? row.subject.name;
              return <div key={row.key} className={`flex flex-col gap-2 border-t border-zinc-800/80 px-3 py-3 first:border-t-0 sm:grid sm:grid-cols-[minmax(0,1fr)_repeat(3,4.75rem)_4.5rem] sm:items-center ${row.isOver ? "bg-rose-500/[0.06]" : ""}`}>
                <div className="flex min-w-0 items-center justify-between gap-2 sm:block">
                  <div className="min-w-0 flex-1">
                    {row.topic ? <Select aria-label="Konu" value={row.topic.id} onChange={(event) => { setTopicId(event.target.value); setRows({}); }} accent="amber" controlSize="sm" className="h-8 max-w-full truncate pr-7 text-xs">{row.subject.topics.map((topic) => <option key={topic.id} value={topic.id}>{topic.name}</option>)}</Select>
                      : <p className="truncate text-xs font-medium text-zinc-100">{name}</p>}
                    <p className={`mt-0.5 text-[10px] ${row.isOver ? "text-rose-300" : "text-zinc-500"}`}>{row.isOver ? `En fazla ${row.limit} soru` : row.limit != null ? `${row.limit} soru` : row.topic ? row.subject.name : "Soru sayısı serbest"}</p>
                    {row.limit != null && <div className="mt-1.5 hidden max-w-40 sm:block"><ResultBar correct={row.correct} incorrect={row.incorrect} empty={row.correct + row.incorrect > 0 ? row.empty : 0} total={row.limit} /></div>}
                  </div>
                  <span className="text-sm font-semibold tabular-nums text-white sm:hidden">{formatNet(row.net)} <span className="text-[10px] font-normal text-zinc-500">net</span></span>
                </div>
                <div className="grid grid-cols-3 gap-2 sm:contents">
                  {scoreInput(row.key, "correct", `${name} doğru`, row.values.correct, "text-emerald-200")}
                  {scoreInput(row.key, "incorrect", `${name} yanlış`, row.values.incorrect, "text-rose-200")}
                  {row.limit != null
                    ? <div>{mobileCaption("Boş", "text-zinc-500")}<div aria-label={`${name} boş`} className="grid h-11 place-items-center rounded-lg border border-dashed border-zinc-800 text-base font-semibold tabular-nums text-zinc-500">{row.empty}</div></div>
                    : scoreInput(row.key, "empty", `${name} boş`, row.values.empty, "text-zinc-300")}
                </div>
                <span className="hidden text-right text-sm font-semibold tabular-nums text-white sm:block">{formatNet(row.net)}</span>
              </div>;
            })}
          </div>
          <p className="-mt-3 text-[10px] text-zinc-500">{computedRows.some((row) => row.limit != null) ? "Boş sayısı, dersin soru sayısından otomatik hesaplanır. Doğru ve yanlış girmen yeterli" : "Doğru, yanlış ve boş sayılarını gir"} · <kbd className="rounded border border-zinc-700 px-1 font-sans">Enter</kbd> sonraki alana geçer.</p>

          {/* 4 · İsteğe bağlı analiz */}
          <details className="group rounded-xl border border-zinc-800 bg-zinc-950/30">
            <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-xs font-medium text-zinc-300"><Plus className="h-3.5 w-3.5 text-zinc-500 transition group-open:rotate-45" />Not ve tekrar planı ekle <span className="font-normal text-zinc-500">· isteğe bağlı</span></summary>
            <div className="grid gap-3 border-t border-zinc-800 p-3 md:grid-cols-3">
              <label className="text-[11px] text-zinc-400">Genel değerlendirme<TextArea maxLength={2000} rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Süre yetti mi, nerede zorlandın?" accent="amber" className="mt-1 text-xs" /></label>
              <label className="text-[11px] text-zinc-400">Yanlış analizi / plan<TextArea maxLength={2000} rows={2} value={studyNotes} onChange={(event) => setStudyNotes(event.target.value)} placeholder="Bilgi eksiği, dikkat hatası, süre…" accent="amber" className="mt-1 text-xs" /></label>
              <label className="text-[11px] text-zinc-400">Tekrar edilecek konular<TextArea maxLength={2000} rows={2} value={reviewTopics} onChange={(event) => setReviewTopics(event.target.value)} placeholder="Örn. problemler, paragraf" accent="amber" className="mt-1 text-xs" /></label>
            </div>
          </details>
        </div>

        <footer className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-3 border-t border-zinc-800 bg-zinc-950/95 px-4 py-3 sm:px-5">
          <div className="flex min-w-[10rem] items-baseline gap-2">
            <span className="text-2xl font-semibold tabular-nums text-white">{formatNet(totalNet)}</span>
            <span className="text-xs text-zinc-500">net</span>
            {lastSameScope && totals.answered > 0 && <Delta value={totalNet - lastSameScope.totalNet} />}
          </div>
          <div className="flex items-center gap-3 text-[11px] tabular-nums">
            <span className="text-emerald-300">{totals.correct} D</span><span className="text-rose-300">{totals.incorrect} Y</span><span className="text-zinc-400">{totals.empty} B</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={() => setIsEntryOpen(false)} className="h-10 rounded-lg px-3 text-xs font-medium text-zinc-400 hover:bg-zinc-800 hover:text-white">Vazgeç</button>
            <button type="submit" disabled={mutation.isPending || !canSave} className="inline-flex h-10 items-center gap-2 rounded-lg bg-amber-400 px-4 text-xs font-semibold text-zinc-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"><CheckCircle2 className="h-4 w-4" />{mutation.isPending ? "Kaydediliyor…" : "Kaydet"}</button>
          </div>
        </footer>
      </form> : <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain [scrollbar-gutter:stable]">
        {isLoading ? <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-10 text-center text-xs text-zinc-500">Denemeler yükleniyor…</div>
          : isError ? <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-6 text-center text-xs text-rose-200">Denemeler yüklenemedi. Sayfayı yenileyip tekrar deneyin.</div>
            : scopeExams.length === 0 ? <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 px-5 py-12 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-amber-400/10 text-amber-300"><TrendingUp className="h-6 w-6" /></span>
              <h4 className="mt-4 text-sm font-semibold text-white">Henüz {scopeLabel.toLocaleLowerCase("tr-TR")} kaydı yok</h4>
              <p className="mx-auto mt-1 max-w-sm text-xs text-zinc-500">{scope === "fullExam" ? "Ders başına sadece doğru ve yanlış sayını gir; net, boş ve gelişim grafiği otomatik oluşsun." : scope === "subject" ? "Tek bir dersin denemesini kaydet; aynı dersteki önceki sonucunla karşılaştır." : "Bir konu testini kaydet; o konudaki gelişimini takip et."}</p>
              <button type="button" onClick={() => openEntry()} className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-amber-400 px-4 text-xs font-semibold text-zinc-950 transition hover:bg-amber-300"><Plus className="h-4 w-4" />İlk kaydı ekle</button>
            </div>
              : <>
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                  {[
                    { label: "Son kayıt", value: latest ? formatNet(latest.totalNet) : "—", hint: latest ? `${formatShortDate(latest.takenAt)} · ${latest.title}` : "—", delta: latest && latestPrevious ? latest.totalNet - latestPrevious.totalNet : null, icon: ClipboardList },
                    { label: "En yüksek", value: best ? formatNet(best.totalNet) : "—", hint: best?.title ?? "—", delta: null, icon: Trophy },
                    { label: "Son 5 ortalama", value: recentAverage != null ? formatNet(Math.round(recentAverage * 100) / 100) : "—", hint: `${Math.min(5, scopeExams.length)} kayıt`, delta: null, icon: TrendingUp },
                    { label: `${scopeLabel} sayısı`, value: String(scopeExams.length), hint: `Tüm türlerde ${sortedExams.length} kayıt`, delta: null, icon: Target },
                  ].map(({ label, value, hint, delta, icon: Icon }) => <div key={label} className="rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-4">
                    <p className="flex items-center gap-1.5 text-[11px] text-zinc-400"><Icon className="h-3.5 w-3.5 text-zinc-500" />{label}</p>
                    <div className="mt-1.5 flex items-center gap-2"><span className="text-2xl font-semibold tabular-nums text-white">{value}</span><Delta value={delta} /></div>
                    <p className="mt-0.5 truncate text-[10px] text-zinc-500">{hint}</p>
                  </div>)}
                </div>

                <div className="grid gap-3 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                  <section aria-label="Net gelişimi" className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-4">
                    <div className="flex items-center justify-between"><h4 className="text-sm font-semibold text-zinc-100">Net gelişimi</h4><span className="text-[10px] text-zinc-500">Son {trend.length} kayıt</span></div>
                    {trend.length < 2 ? <p className="grid h-44 place-items-center text-center text-xs text-zinc-500">Grafik için en az iki kayıt gerekli.</p>
                      : <div className="mt-3 h-44"><ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={trend} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
                          <defs><linearGradient id="mock-net-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fbbf24" stopOpacity={0.35} /><stop offset="100%" stopColor="#fbbf24" stopOpacity={0} /></linearGradient></defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                          <XAxis dataKey="label" stroke="var(--chart-axis)" fontSize={10} tickLine={false} axisLine={false} />
                          <YAxis stroke="var(--chart-axis)" fontSize={10} tickLine={false} axisLine={false} domain={["auto", "auto"]} />
                          <Tooltip contentStyle={{ backgroundColor: "var(--chart-tooltip-bg)", borderColor: "var(--chart-tooltip-border)", borderRadius: "0.75rem", fontSize: "11px", color: "var(--chart-foreground)" }} formatter={(value: number) => [`${formatNet(value)} net`, "Toplam"]} labelFormatter={(_, payload) => payload?.[0]?.payload?.title ?? ""} />
                          <Area type="monotone" dataKey="net" stroke="#fbbf24" strokeWidth={2.5} fill="url(#mock-net-fill)" dot={{ fill: "#fbbf24", r: 3 }} activeDot={{ r: 5 }} />
                        </AreaChart>
                      </ResponsiveContainer></div>}
                  </section>
                  <section aria-label="Net dağılımı" className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-4">
                    <div className="flex items-center justify-between"><h4 className="text-sm font-semibold text-zinc-100">{scope === "topic" ? "Konu netleri" : "Ders netleri"}</h4><span className="text-[10px] text-zinc-500">{scope === "fullExam" ? "Son deneme · önceki farkı" : "Son sonuç · önceki farkı"}</span></div>
                    <ul className="mt-3 space-y-2.5">
                      {breakdown.map((item) => <li key={item.key}>
                        <div className="flex items-center justify-between gap-2 text-xs"><span className="truncate text-zinc-200">{item.name}</span><span className="flex shrink-0 items-center gap-1.5"><span className="font-semibold tabular-nums text-white">{formatNet(item.net)}</span><span className="text-[10px] text-zinc-500">/ {item.total}</span><Delta value={item.delta} /></span></div>
                        <div className="mt-1.5"><ResultBar correct={item.correct} incorrect={item.incorrect} empty={item.empty} total={item.total} /></div>
                      </li>)}
                    </ul>
                  </section>
                </div>

                <section className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60">
                  <div className="flex items-center justify-between gap-2 border-b border-zinc-800 px-4 py-3">
                    <h4 className="text-sm font-semibold text-zinc-100">Geçmiş</h4>
                    <span className="text-[11px] text-zinc-500">{scopeExams.length} kayıt</span>
                  </div>
                  <ul className="divide-y divide-zinc-800/80">
                    {scopeExams.map((exam) => {
                      const isExpanded = expandedId === exam.id;
                      const previous = previousOf(exam);
                      const taken = new Date(exam.takenAt);
                      const target = exam.scope === "fullExam" ? null : exam.results[0]?.topicName?.replace(/^[^:：]+[:：]\s*/, "") ?? exam.results[0]?.subjectName;
                      return <li key={exam.id}>
                        <button type="button" aria-expanded={isExpanded} onClick={() => setExpandedId(isExpanded ? null : exam.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-zinc-800/30">
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-zinc-950/70 text-center leading-none"><span><span className="block text-sm font-semibold tabular-nums text-zinc-100">{taken.getDate()}</span><span className="mt-0.5 block text-[9px] uppercase text-zinc-500">{taken.toLocaleDateString("tr-TR", { month: "short" })}</span></span></span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2"><span className="truncate text-xs font-semibold text-zinc-100">{exam.title}</span>{target && <span className="shrink-0 truncate rounded-full bg-zinc-800 px-2 py-0.5 text-[9px] text-zinc-400">{target}</span>}</span>
                            <span className="mt-1.5 flex items-center gap-2"><span className="w-full max-w-48"><ResultBar correct={exam.correctCount} incorrect={exam.incorrectCount} empty={exam.emptyCount} /></span><span className="shrink-0 text-[10px] tabular-nums text-zinc-500">{exam.correctCount}D · {exam.incorrectCount}Y · {exam.emptyCount}B</span></span>
                          </span>
                          <span className="shrink-0 text-right"><span className="block text-base font-semibold tabular-nums text-white">{formatNet(exam.totalNet)}</span><span className="mt-0.5 flex justify-end"><Delta value={previous ? exam.totalNet - previous.totalNet : null} /></span></span>
                          <ChevronDown className={`h-4 w-4 shrink-0 text-zinc-600 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                        </button>
                        {isExpanded && <div className="space-y-3 px-4 pb-4 sm:pl-[4.75rem]">
                          <div className="grid gap-2 sm:grid-cols-2">
                            {exam.results.map((result) => <div key={result.id} className="rounded-lg border border-zinc-800 bg-zinc-950/50 px-3 py-2">
                              <div className="flex items-center justify-between gap-2 text-[11px]"><span className="truncate text-zinc-300">{result.topicName ?? result.subjectName}</span><span className="shrink-0 font-semibold tabular-nums text-white">{formatNet(result.netScore)} net</span></div>
                              <div className="mt-1.5"><ResultBar correct={result.correctCount} incorrect={result.incorrectCount} empty={result.emptyCount} /></div>
                              <p className="mt-1 text-[10px] tabular-nums text-zinc-500">{result.correctCount} D · {result.incorrectCount} Y · {result.emptyCount} B</p>
                            </div>)}
                          </div>
                          <p className="text-[10px] text-zinc-500">{taken.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}{exam.durationMinutes > 0 ? ` · ${exam.durationMinutes} dk` : ""} · {exam.totalQuestions} soru</p>
                          {(exam.notes || exam.studyNotes || exam.reviewTopics) && <dl className="grid gap-2 text-[11px] sm:grid-cols-3">
                            {exam.notes && <div><dt className="text-zinc-500">Değerlendirme</dt><dd className="mt-0.5 text-zinc-300">{exam.notes}</dd></div>}
                            {exam.studyNotes && <div><dt className="text-zinc-500">Yanlış analizi / plan</dt><dd className="mt-0.5 text-zinc-300">{exam.studyNotes}</dd></div>}
                            {exam.reviewTopics && <div><dt className="text-zinc-500">Tekrar</dt><dd className="mt-0.5 text-zinc-300">{exam.reviewTopics}</dd></div>}
                          </dl>}
                        </div>}
                      </li>;
                    })}
                  </ul>
                </section>
              </>}
      </div>}
    </div>
  );
}
