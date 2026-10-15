import { Input as SharedInput } from "../../shared/ui";
import React, { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ExamTopic, ExamSubject, ExamProgressDto, ExamPreparationPreferences, MockExamScope, CreateMockExamInput } from "@personalhub/api-client";
import {
  GraduationCap,
  Clock,
  Target,
  Play,
  Plus,
  Trash2,
  Edit2,
  BookOpen,
  X,
  CheckCircle2,
  Calculator,
  BarChart3,
  Calendar,
  Layers,
  ChevronRight,
  Search,
  ClipboardList
} from "lucide-react";
import { StudyTimerModal } from "./components/StudyTimerModal";
import { ExamTopicStatisticsPanel } from "./components/ExamTopicStatisticsPanel";
import { ExamMockCalendar } from "./components/ExamMockCalendar";
import { toast } from "sonner";
import { confirmWithToast } from "../../shared/confirmWithToast";
import { DateInput, Input } from "../../shared/ui";
import { ModuleGoalsPanel, ModuleGoalsSection } from "../goals/ModuleGoalsSection";

function localDateAtNoonToUtc(dateKey: string, timeZoneId: string): string {
  const [year = 1970, month = 1, day = 1] = dateKey.split("-").map(Number);
  const nominalUtc = Date.UTC(year, month - 1, day, 12);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timeZoneId,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(nominalUtc));
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const representedUtc = Date.UTC(
    Number(values.year), Number(values.month) - 1, Number(values.day),
    Number(values.hour), Number(values.minute), Number(values.second),
  );
  return new Date(nominalUtc - (representedUtc - nominalUtc)).toISOString();
}

function dateKeyInTimeZone(date: Date, timeZoneId: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timeZoneId,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

type SupportedExam = "tyt" | "ayt" | "kpss" | "lgs";

const OFFICIAL_EXAM_DATES: Record<SupportedExam, Array<{ date: string; label: string }>> = {
  tyt: [{ date: "2026-06-20", label: "2026 TYT" }],
  ayt: [{ date: "2026-06-21", label: "2026 AYT" }],
  lgs: [{ date: "2026-06-13", label: "2026 LGS" }],
  kpss: [
    { date: "2026-10-25", label: "2026 KPSS Ortaöğretim" },
    { date: "2026-11-01", label: "2026 KPSS DHBT" },
  ],
};

function nextOfficialExam(exam: SupportedExam, today: string) {
  return OFFICIAL_EXAM_DATES[exam].find((item) => item.date >= today) ?? null;
}

function getCurriculumTopicGroup(subjectName: string, topicName: string): string | null {
  const prefix = topicName.match(/^([^:：]+)[:：]/)?.[1]?.trim();
  if (prefix) return prefix;

  if (subjectName.toLocaleLowerCase("tr-TR").includes("matematik")
    && /geometri|geometrik|üçgen|dörtgen|çember|analitik/i.test(topicName)) {
    return "Geometri";
  }

  return null;
}

function getDisplayTopicName(topicName: string): string {
  return topicName.replace(/^[^:：]+[:：]\s*/, "");
}

function formatExamDate(date: string): string {
  return new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(`${date}T12:00:00Z`));
}

const CircularAccuracy: React.FC<{ value: number | null; label: string; size?: "sm" | "md" }> = ({ value, label, size = "sm" }) => {
  const percentage = value == null ? null : Math.min(100, Math.max(0, value));
  const color = percentage == null ? "text-zinc-600" : percentage >= 70 ? "text-emerald-400" : percentage >= 50 ? "text-amber-400" : "text-rose-400";
  const dimension = size === "md" ? "h-12 w-12" : "h-9 w-9";
  return (
    <span role="img" aria-label={percentage == null ? `${label}: henüz veri yok` : `${label}: yüzde ${percentage} başarı`} className={`relative inline-grid ${dimension} shrink-0 place-items-center ${color}`}>
      <svg viewBox="0 0 36 36" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="3.5" />
        {percentage != null && <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${percentage * 0.942} 100`} />}
      </svg>
      <span className={`relative font-semibold tabular-nums ${size === "md" ? "text-[10px]" : "text-[8px]"}`}>{percentage == null ? "—" : `${percentage}%`}</span>
    </span>
  );
};

export const ExamModulePage: React.FC = () => {
  const [selectedExam, setSelectedExam] = useState<"tyt" | "ayt" | "kpss" | "lgs">("tyt");
  const [timeframe, setTimeframe] = useState<"daily" | "weekly" | "monthly" | "yearly">("daily");
  const [activeTab, setActiveTab] = useState<"curriculum" | "analytics" | "mocks" | "calendar" | "goals">("analytics");
  const [mockScope, setMockScope] = useState<MockExamScope>("fullExam");
  const [mockTitle, setMockTitle] = useState("");
  const [mockDate, setMockDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [mockDuration, setMockDuration] = useState("165");
  const [mockSubjectId, setMockSubjectId] = useState("");
  const [mockTopicId, setMockTopicId] = useState("");
  const [mockNotes, setMockNotes] = useState("");
  const [mockStudyNotes, setMockStudyNotes] = useState("");
  const [mockReviewTopics, setMockReviewTopics] = useState("");
  const [mockResults, setMockResults] = useState<Record<string, { correct: string; incorrect: string; empty: string; minutes: string }>>({});
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [topicSearch, setTopicSearch] = useState("");
  const [sessionDateForNewSession, setSessionDateForNewSession] = useState<string | null>(null);
  const [guestExamPreferences] = useState<ExamPreparationPreferences | null>(() => {
    try {
      const value = localStorage.getItem("personalhub.guest.exam-preparation");
      return value ? JSON.parse(value) as ExamPreparationPreferences : null;
    } catch {
      return null;
    }
  });

  const [activeSessionTopic, setActiveSessionTopic] = useState<{
    topic: ExamTopic;
    subjectName: string;
  } | null>(null);
  const [statisticsTopic, setStatisticsTopic] = useState<{
    topic: ExamTopic;
    subjectName: string;
  } | null>(null);

  // Modal State'leri
  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<ExamSubject | null>(null);
  const [subjectNameInput, setSubjectNameInput] = useState("");

  const [activeSubjectForTopic, setActiveSubjectForTopic] = useState<string | null>(null);
  const [editingTopic, setEditingTopic] = useState<{ subjectId: string; topic: ExamTopic } | null>(null);
  const [topicNameInput, setTopicNameInput] = useState("");

  const queryClient = useQueryClient();

  useEffect(() => {
    setSelectedSubjectId(null);
    setStatisticsTopic(null);
  }, [selectedExam]);

  // Veri Sorguları
  const { data: curriculumData, isLoading: isCurriculumLoading } = useQuery({
    queryKey: ["curriculum", selectedExam],
    queryFn: () => apiClient.getCurriculum(selectedExam),
  });

  const { data: summaryData } = useQuery({
    queryKey: ["exam-summary", selectedExam],
    queryFn: () => apiClient.getExamSummary(selectedExam),
  });

  const { data: analyticsData, isLoading: isAnalyticsLoading } = useQuery({
    queryKey: ["exam-analytics", selectedExam, timeframe],
    queryFn: () => apiClient.getExamAnalytics(selectedExam, timeframe),
  });

  const { data: mockExamsData, isLoading: isMockExamsLoading, isError: isMockExamsError } = useQuery({
    queryKey: ["mock-exams", selectedExam],
    queryFn: () => apiClient.getMockExams(selectedExam),
  });
  const mockExamMutation = useMutation({
    mutationFn: (input: CreateMockExamInput) => apiClient.createMockExam(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mock-exams", selectedExam] });
      setMockTitle(""); setMockNotes(""); setMockStudyNotes(""); setMockReviewTopics(""); setMockResults({});
      toast.success("Deneme ve analiz bilgileri kaydedildi.");
    },
    onError: () => toast.error("Deneme kaydedilemedi."),
  });

  const { data: sessionsData } = useQuery({
    queryKey: ["study-sessions"],
    queryFn: () => apiClient.getSessions(),
  });

  const { data: userPreferences } = useQuery({
    queryKey: ["user-preferences"],
    queryFn: () => apiClient.getUserPreferences().then(response => response.data),
  });

  const { data: examPreparationData } = useQuery({
    queryKey: ["exam-preparation-preferences"],
    queryFn: () => apiClient.getExamPreparationPreferences(),
    enabled: !apiClient.isGuestSession(),
  });
  const examPreparationPreferences = apiClient.isGuestSession()
    ? guestExamPreferences
    : examPreparationData?.data;

  // Seans Kaydetme (Net, Doğru, Yanlış ile)
  const saveSessionMutation = useMutation({
    mutationFn: async (vars: {
      topicId: string;
      topicName: string;
      durationMinutes: number;
      correctCount: number;
      incorrectCount: number;
      emptyCount: number;
      totalCount: number;
      notes: string;
      sessionDate?: string;
    }) => {
      return apiClient.createSession({
        moduleType: "exam",
        subjectId: vars.topicId,
        subjectName: vars.topicName,
        durationMinutes: vars.durationMinutes,
        correctCount: vars.correctCount,
        incorrectCount: vars.incorrectCount,
        emptyCount: vars.emptyCount,
        totalCount: vars.totalCount,
        notes: vars.notes,
        sessionDate: vars.sessionDate,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["curriculum", selectedExam] });
      queryClient.invalidateQueries({ queryKey: ["exam-summary", selectedExam] });
      queryClient.invalidateQueries({ queryKey: ["exam-analytics", selectedExam] });
      queryClient.invalidateQueries({ queryKey: ["study-sessions"] });
      setSessionDateForNewSession(null);
      setActiveSessionTopic(null);
      toast.success("Çalışma kaydı başarıyla kaydedildi!");
    },
    onError: () => {
      toast.error("Seans kaydedilirken bir hata oluştu.");
    },
  });

  const updateStudySessionMutation = useMutation({
    mutationFn: ({ sessionId, input }: {
      sessionId: string;
      input: { durationMinutes: number; correctCount: number; incorrectCount: number; emptyCount: number; notes?: string };
    }) => apiClient.updateExamSession(sessionId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["study-sessions"] });
      queryClient.invalidateQueries({ queryKey: ["exam-summary", selectedExam] });
      queryClient.invalidateQueries({ queryKey: ["exam-analytics", selectedExam] });
      queryClient.invalidateQueries({ queryKey: ["curriculum", selectedExam] });
      toast.success("Çalışma kaydı güncellendi.");
    },
    onError: () => toast.error("Çalışma kaydı güncellenemedi."),
  });

  const deleteStudySessionMutation = useMutation({
    mutationFn: (sessionId: string) => apiClient.deleteExamSession(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["study-sessions"] });
      queryClient.invalidateQueries({ queryKey: ["exam-summary", selectedExam] });
      queryClient.invalidateQueries({ queryKey: ["exam-analytics", selectedExam] });
      queryClient.invalidateQueries({ queryKey: ["curriculum", selectedExam] });
      toast.success("Çalışma kaydı silindi.");
    },
    onError: () => toast.error("Çalışma kaydı silinemedi."),
  });

  // Ders CRUD
  const addSubjectMutation = useMutation({
    mutationFn: (name: string) => apiClient.addExamSubject(selectedExam, name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["curriculum", selectedExam] });
      setIsAddSubjectOpen(false);
      setSubjectNameInput("");
      toast.success("Yeni ders başarıyla eklendi.");
    },
    onError: () => toast.error("Ders eklenemedi."),
  });

  const updateSubjectMutation = useMutation({
    mutationFn: (vars: { id: string; name: string }) =>
      apiClient.updateExamSubject(vars.id, vars.name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["curriculum", selectedExam] });
      setEditingSubject(null);
      setSubjectNameInput("");
      toast.success("Ders adı güncellendi.");
    },
    onError: () => toast.error("Ders güncellenemedi."),
  });

  const deleteSubjectMutation = useMutation({
    mutationFn: (subjectId: string) => apiClient.deleteExamSubject(subjectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["curriculum", selectedExam] });
      queryClient.invalidateQueries({ queryKey: ["exam-summary", selectedExam] });
      queryClient.invalidateQueries({ queryKey: ["exam-analytics", selectedExam] });
      toast.success("Ders ve ilişkili konuları silindi.");
    },
    onError: () => toast.error("Ders silinemedi."),
  });

  // Konu CRUD
  const addTopicMutation = useMutation({
    mutationFn: (vars: { subjectId: string; name: string }) =>
      apiClient.addExamTopic(vars.subjectId, vars.name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["curriculum", selectedExam] });
      queryClient.invalidateQueries({ queryKey: ["exam-summary", selectedExam] });
      queryClient.invalidateQueries({ queryKey: ["exam-analytics", selectedExam] });
      setActiveSubjectForTopic(null);
      setTopicNameInput("");
      toast.success("Konu başarıyla eklendi.");
    },
    onError: () => toast.error("Konu eklenemedi."),
  });

  const updateTopicMutation = useMutation({
    mutationFn: (vars: { subjectId: string; topicId: string; name: string }) =>
      apiClient.updateExamTopic(vars.subjectId, vars.topicId, vars.name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["curriculum", selectedExam] });
      queryClient.invalidateQueries({ queryKey: ["exam-summary", selectedExam] });
      queryClient.invalidateQueries({ queryKey: ["exam-analytics", selectedExam] });
      setEditingTopic(null);
      setTopicNameInput("");
      toast.success("Konu güncellendi.");
    },
    onError: () => toast.error("Konu güncellenemedi."),
  });

  const deleteTopicMutation = useMutation({
    mutationFn: (vars: { subjectId: string; topicId: string }) =>
      apiClient.deleteExamTopic(vars.subjectId, vars.topicId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["curriculum", selectedExam] });
      queryClient.invalidateQueries({ queryKey: ["exam-summary", selectedExam] });
      queryClient.invalidateQueries({ queryKey: ["exam-analytics", selectedExam] });
      toast.success("Konu silindi.");
    },
    onError: () => toast.error("Konu silinemedi."),
  });

  const subjects = curriculumData?.data || [];
  const summary = summaryData?.data;
  const analytics = analyticsData?.data;
  const sessions = sessionsData && "data" in sessionsData ? sessionsData.data : [];
  const mockExams = mockExamsData?.data ?? [];
  const mockSubject = subjects.find((subject) => subject.id === mockSubjectId) ?? subjects[0];
  const mockTopic = mockSubject?.topics.find((topic) => topic.id === mockTopicId) ?? mockSubject?.topics[0];
  const mockResultSubjects = mockScope === "subject" ? (mockSubject ? [mockSubject] : [])
    : mockScope === "topic" ? (mockSubject && mockTopic ? [mockSubject] : []) : subjects;
  const handleCreateMockExam = (event: React.FormEvent) => {
    event.preventDefault();
    const results = mockResultSubjects.flatMap((subject) => {
      const topicRows = mockScope === "topic" ? (mockTopic ? [mockTopic] : []) : mockScope === "subject" ? [null] : [null];
      return topicRows.map((topic) => {
        const key = topic?.id ?? subject.id;
        const row = mockResults[key] ?? { correct: "0", incorrect: "0", empty: "0", minutes: "0" };
        return { subjectId: subject.id, subjectName: subject.name, ...(topic ? { topicId: topic.id, topicName: topic.name } : {}), correctCount: Number(row.correct) || 0, incorrectCount: Number(row.incorrect) || 0, emptyCount: Number(row.empty) || 0, durationMinutes: Number(row.minutes) || 0 };
      });
    });
    if (!mockTitle.trim() || results.length === 0) { toast.error("Deneme adı ve en az bir ders/konu sonucu girin."); return; }
    mockExamMutation.mutate({ examType: selectedExam, scope: mockScope, title: mockTitle.trim(), takenAt: new Date(`${mockDate}T12:00:00`).toISOString(), durationMinutes: Number(mockDuration) || 0, notes: mockNotes, studyNotes: mockStudyNotes, reviewTopics: mockReviewTopics, results });
  };
  const selectedSubject = subjects.find((subject) => subject.id === selectedSubjectId) ?? subjects[0];
  const selectedTopics = selectedSubject?.topics ?? [];
  const visibleTopics = selectedTopics.filter((topic) =>
    topic.name.toLocaleLowerCase("tr-TR").includes(topicSearch.trim().toLocaleLowerCase("tr-TR"))
  );
  const visibleTopicGroups = (() => {
    if (!selectedSubject) return [{ name: "", topics: visibleTopics }];
    const topicsByGroup = new Map<string, ExamTopic[]>();
    visibleTopics.forEach((topic) => {
      const groupName = getCurriculumTopicGroup(selectedSubject.name, topic.name)
        ?? (selectedSubject.name.toLocaleLowerCase("tr-TR").includes("matematik") ? "Matematik" : "Diğer konular");
      topicsByGroup.set(groupName, [...(topicsByGroup.get(groupName) ?? []), topic]);
    });
    return topicsByGroup.size > 1
      ? Array.from(topicsByGroup, ([name, topics]) => ({ name, topics }))
      : [{ name: "", topics: visibleTopics }];
  })();

  useEffect(() => {
    if (activeTab !== "curriculum" || !selectedSubject) return;
    const selectedTopicStillExists = selectedTopics.some((topic) => topic.id === statisticsTopic?.topic.id);
    if (selectedTopicStillExists) return;

    const firstTopic = selectedTopics[0];
    setStatisticsTopic(firstTopic ? { topic: firstTopic, subjectName: selectedSubject.name } : null);
  }, [activeTab, selectedSubject, selectedTopics, statisticsTopic?.topic.id]);

  const progressMap = new Map(
    summary?.topicProgresses.map((p) => [p.topicId, p]) || []
  );
  const selectedSubjectProgress: ExamProgressDto[] = selectedSubject
    ? (summary?.topicProgresses ?? []).filter((progress) => progress.subjectId === selectedSubject.id)
    : [];
  const subjectStatistics = selectedSubjectProgress.reduce((totals, progress) => ({
    topicsStudied: totals.topicsStudied + (progress.sessionCount > 0 ? 1 : 0),
    questions: totals.questions + progress.totalCount,
    correct: totals.correct + progress.correctCount,
    net: totals.net + progress.netScore,
    minutes: totals.minutes + progress.totalMinutes,
  }), { topicsStudied: 0, questions: 0, correct: 0, net: 0, minutes: 0 });
  const subjectAccuracy = subjectStatistics.questions > 0
    ? Math.round((subjectStatistics.correct / subjectStatistics.questions) * 100)
    : 0;
  const nextTopicToStudy = selectedTopics.find((topic) => !selectedSubjectProgress.some((progress) => progress.topicId === topic.id && progress.sessionCount > 0))
    ?? selectedTopics[0];
  const subjectTopicCoverage = selectedTopics.length > 0
    ? Math.min(100, (subjectStatistics.topicsStudied / selectedTopics.length) * 100)
    : 0;
  const activeExamPreferences = examPreparationPreferences?.examType === selectedExam ? examPreparationPreferences : null;
  const currentExamNet = summary?.totalNet ?? 0;
  const targetNetProgress = activeExamPreferences?.targetNet && activeExamPreferences.targetNet > 0
    ? Math.min(100, Math.max(0, (currentExamNet / activeExamPreferences.targetNet) * 100))
    : 0;
  const currentDateKey = dateKeyInTimeZone(new Date(), userPreferences?.timeZoneId ?? "Europe/Istanbul");
  const upcomingOfficialExam = nextOfficialExam(selectedExam, currentDateKey);
  const countdownDate = activeExamPreferences?.examDate ?? upcomingOfficialExam?.date ?? null;
  const daysUntilExam = countdownDate
    ? Math.round((Date.parse(`${countdownDate}T00:00:00Z`) - Date.parse(`${currentDateKey}T00:00:00Z`)) / 86_400_000)
    : null;
  const priorityTopics = (summary?.topicProgresses ?? [])
    .filter((progress) => progress.totalCount > 0)
    .sort((left, right) => left.accuracyPercentage - right.accuracyPercentage)
    .slice(0, 3);
  const subjectProgress = subjects.map((subject) => {
    const topicProgress = (summary?.topicProgresses ?? []).filter((progress) => progress.subjectId === subject.id);
    const questionCount = topicProgress.reduce((total, progress) => total + progress.totalCount, 0);
    const correctCount = topicProgress.reduce((total, progress) => total + progress.correctCount, 0);
    return {
      ...subject,
      questionCount,
      accuracy: questionCount > 0 ? Math.round((correctCount / questionCount) * 100) : null,
    };
  });

  return (
    <div className="flex min-h-[calc(100dvh-7rem)] flex-col gap-4 xl:h-[calc(100dvh-7rem)] xl:min-h-0 xl:overflow-hidden">
      {/* Üst Başlık & Kontroller */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800/80">
        <div>
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-400">Kişisel çalışma alanı</p>
          <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-white sm:text-[28px]">
            <GraduationCap className="h-6 w-6 text-amber-400" />
            Sınav hazırlık
          </h2>
          <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
            Hedefinizi takip edin, ilerlemenizi görün ve sıradaki adımınızı belirleyin.
          </p>
        </div>

      </div>

      <div className="grid min-h-0 min-w-0 flex-1 gap-3 xl:grid-rows-[minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-zinc-800/80 bg-zinc-900/80 p-3 shadow-sm xl:sticky xl:top-4 xl:max-h-[calc(100vh-2rem)] xl:overflow-y-auto sm:p-4">
          <div className="flex items-center justify-between px-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">Sınav türü</p>
            <span className="text-[10px] font-medium text-zinc-500">Aktif sınav</span>
          </div>
          <div className="mt-2 grid grid-cols-4 gap-1.5 rounded-xl bg-zinc-950/80 p-1">
            {(["tyt", "ayt", "kpss", "lgs"] as const).map((type) => <button key={type} onClick={() => setSelectedExam(type)} aria-pressed={selectedExam === type} className={`rounded-lg px-2 py-2.5 text-[11px] font-bold uppercase tracking-wide transition-all ${selectedExam === type ? "bg-amber-400 text-zinc-950 shadow-md shadow-amber-950/20" : "text-zinc-400 hover:bg-zinc-800 hover:text-white"}`}>{type}</button>)}
          </div>
          <nav aria-label="Sınav hazırlık bölümleri" className="mt-4 space-y-1">
            {([
              ["analytics", BarChart3, "Genel Bakış"],
              ["curriculum", Layers, "Çalışma Alanı"],
              ["mocks", ClipboardList, "Denemeler"],
              ["calendar", Calendar, "Takvim"],
            ] as const).map(([tab, Icon, label]) => <button key={tab} onClick={() => setActiveTab(tab)} aria-current={activeTab === tab ? "page" : undefined} className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs transition-colors ${activeTab === tab ? "border border-amber-400/20 bg-amber-400/10 font-semibold text-amber-200" : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"}`}><Icon className="h-4 w-4" />{label}</button>)}
          </nav>
          <ModuleGoalsSection moduleKey="exam" selected={activeTab === "goals"} onSelect={() => setActiveTab("goals")} />
          {activeTab === "curriculum" ? <div className="mt-4 border-t border-zinc-800 pt-4">
            <div className="flex items-center justify-between px-1">
              <div><p className="text-xs font-semibold text-zinc-200">Dersler</p><p className="mt-1 text-[10px] text-zinc-500">Bir ders seçerek konularını görüntüleyin</p></div>
            </div>
            <div className="mt-2 max-h-[48vh] min-h-32 space-y-1 overflow-y-auto overscroll-contain pr-1">
              {subjectProgress.map((subject) => {
                const isSelected = (selectedSubject?.id ?? subject.id) === subject.id;
                return <div key={subject.id}>
                  <button type="button" aria-current={isSelected ? "true" : undefined} onClick={() => { setSelectedSubjectId(subject.id); setStatisticsTopic(null); setTopicSearch(""); }} className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${isSelected ? "bg-zinc-800 font-medium text-zinc-100" : "text-zinc-400 hover:bg-zinc-800/60 hover:text-white"}`}><span className="min-w-0 flex-1"><span className="block truncate text-xs">{subject.name}</span><span className="mt-0.5 block text-[10px] text-zinc-500">{subject.topics.length} konu</span></span><CircularAccuracy value={subject.accuracy} label={subject.name} /></button>
                </div>;
              })}
              {!isCurriculumLoading && subjects.length === 0 && <p className="px-2 py-3 text-xs text-zinc-500">Ders bulunamadı.</p>}
            </div>
          </div> : <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950/50 p-3 text-[11px] leading-relaxed text-zinc-500">Ders ve konu çalışmalarınız burada değil, çalışma alanında kayıtlı kalır. Bu bölüm genel ilerleme görünümüdür.</div>}
        </aside>
        <section aria-label="Sınav içeriği" className="min-h-0 min-w-0 space-y-5 xl:overflow-y-auto">
          {activeTab === "goals" && <ModuleGoalsPanel moduleKey="exam" />}
          {activeTab === "analytics" && <>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-400">{selectedExam.toUpperCase()} hazırlık paneli</p><h3 className="mt-1 text-lg font-semibold tracking-tight text-white">Genel bakış</h3><p className="mt-1 text-xs text-zinc-500">Sınav yolculuğunuzdaki ilerleme ve çalışma özeti.</p></div>
              <div className="flex rounded-xl border border-zinc-800 bg-zinc-900/80 p-1 text-xs shadow-sm">{([["daily", "7 gün"], ["weekly", "4 hafta"], ["monthly", "6 ay"], ["yearly", "1 yıl"]] as const).map(([value, label]) => <button key={value} onClick={() => setTimeframe(value)} aria-pressed={timeframe === value} className={`rounded-lg px-3 py-2 transition-colors ${timeframe === value ? "bg-zinc-800 font-semibold text-white shadow-sm" : "text-zinc-400 hover:text-white"}`}>{label}</button>)}</div>
            </div>
            <section aria-label={`${selectedExam.toUpperCase()} hedef özeti`} className="relative isolate overflow-hidden rounded-2xl border border-indigo-400/15 bg-gradient-to-br from-indigo-950 via-slate-900 to-zinc-900 p-5 shadow-lg shadow-black/10 sm:p-7">
              <div className="pointer-events-none absolute -right-16 -top-28 -z-10 h-72 w-72 rounded-full bg-indigo-500/15 blur-3xl" />
              <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2"><span className="rounded-full border border-indigo-300/20 bg-indigo-300/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-indigo-200">Hazırlık özeti</span><span className="text-[11px] text-slate-400">{selectedExam.toUpperCase()} · {activeExamPreferences?.examDate ? "Kişisel sınav tarihi" : upcomingOfficialExam ? "Resmî sınav takvimi" : "Hedef takibi"}</span></div>
                  <h3 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">{activeExamPreferences?.targetNet ? "Hedefine doğru istikrarlı ilerle." : "Her çalışma, hedefine bir adım daha yakın."}</h3>
                  <p className="mt-2 max-w-xl text-xs leading-relaxed text-slate-300 sm:text-sm">{activeExamPreferences?.targetNet ? `Şu ana kadarki toplam netin ${Number(currentExamNet.toFixed(2)).toLocaleString("tr-TR")} / ${activeExamPreferences.targetNet.toLocaleString("tr-TR")}. İlerlemeni düzenli takip et.` : "Net hedefini ve sınav tarihini belirleyerek çalışma sürecini kendine göre planla."}</p>
                  {activeExamPreferences?.targetNet != null && <div className="mt-5 max-w-xl"><div className="mb-2 flex items-center justify-between text-[11px]"><span className="text-slate-300">Net hedefi</span><span className="font-semibold tabular-nums text-white">%{Math.round(targetNetProgress)}</span></div><div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-sky-300 transition-[width]" style={{ width: `${targetNetProgress}%` }} /></div></div>}
                  <button type="button" onClick={() => { setActiveTab("curriculum"); }} className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><BookOpen className="h-4 w-4" />Çalışma alanına git<ChevronRight className="h-3.5 w-3.5" /></button>
                </div>
                <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4 sm:min-w-40 sm:flex-col sm:gap-2 sm:px-6 sm:py-5 sm:text-center">
                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-amber-300/10 text-amber-300"><Calendar className="h-5 w-5" /></div>
                  <div><p className="text-3xl font-semibold tabular-nums tracking-tight text-white">{daysUntilExam == null ? "—" : Math.abs(daysUntilExam)}</p><p className="mt-0.5 text-[11px] text-slate-300">{daysUntilExam == null ? "Gün kaldı" : daysUntilExam < 0 ? "gün önce" : "gün kaldı"}</p><p className="mt-2 text-[10px] text-slate-400">{activeExamPreferences?.examDate ? formatExamDate(activeExamPreferences.examDate) : upcomingOfficialExam ? formatExamDate(upcomingOfficialExam.date) : "Tarih belirlenmedi"}</p></div>
                </div>
              </div>
            </section>
          </>}

      {/* METRİK ÖZET KARTLARI */}
      {activeTab === "analytics" && <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {/* Çözülen Soru */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-zinc-400" />
            Toplam Soru
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-1">
            {activeTab === "analytics" ? (analytics?.totalQuestions ?? 0) : (summary?.totalQuestions ?? 0)}
          </div>
          <span className="text-[10px] text-zinc-500 block mt-0.5">Çözülen soru sayısı</span>
        </div>

        {/* Doğru / Yanlış */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            Doğru / Yanlış
          </div>
          <div className="text-xl font-bold font-mono text-white mt-1">
            <span className="text-emerald-400">
              {activeTab === "analytics" ? (analytics?.totalCorrect ?? 0) : (summary?.totalCorrect ?? 0)}
            </span>
            <span className="text-zinc-600 mx-1">/</span>
            <span className="text-red-400">
              {activeTab === "analytics" ? (analytics?.totalIncorrect ?? 0) : (summary?.totalIncorrect ?? 0)}
            </span>
          </div>
          <span className="text-[10px] text-zinc-500 block mt-0.5">
            %{activeTab === "analytics" ? (analytics?.overallAccuracy ?? 0) : (summary?.overallAccuracy ?? 0)} doğruluk
          </span>
        </div>

        {/* Net Skoru */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5 font-medium">
            <Calculator className="w-3.5 h-3.5 text-zinc-400" />
            Toplam Net
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-1">
            {activeTab === "analytics"
              ? (analytics ? analytics.totalNet : 0)
              : (summary ? summary.totalNet : 0)}
          </div>
          <span className="text-[10px] text-zinc-500 block mt-0.5">
            {selectedExam === "lgs" ? "D - (Y / 3)" : "D - (Y / 4)"}
          </span>
        </div>

        {/* Çalışma Süresi */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-zinc-400" />
            Çalışma Süresi
          </div>
          <div className="text-2xl font-bold text-white mt-1">
            {activeTab === "analytics"
              ? (analytics ? Math.round((analytics.totalMinutes / 60) * 10) / 10 : 0)
              : (summary ? Math.round((summary.totalMinutes / 60) * 10) / 10 : 0)}{" "}
            <span className="text-xs font-normal text-zinc-500">saat</span>
          </div>
          <span className="text-[10px] text-zinc-500 block mt-0.5">
            {activeTab === "analytics" ? (analytics?.totalMinutes ?? 0) : (summary?.totalMinutes ?? 0)} dakika
          </span>
        </div>

        {/* Seçili Periyot */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4 col-span-2 md:col-span-1">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-zinc-400" />
            İnceleme Aralığı
          </div>
          <div className="text-base font-bold text-white capitalize mt-1">
            {timeframe === "daily"
              ? "Son 7 Gün"
              : timeframe === "weekly"
              ? "Son 4 Hafta"
              : timeframe === "monthly"
              ? "Son 6 Ay"
              : "Son 1 Yıl"}
          </div>
          <span className="text-[10px] text-emerald-400 block mt-0.5">İstatistikler güncel</span>
        </div>
      </div>}

      {activeTab === "analytics" && <div className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <section aria-labelledby="exam-priority-title" className="rounded-2xl border border-zinc-800/80 bg-zinc-900/70 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3"><div><div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-amber-400/10 text-amber-300"><Target className="h-4 w-4" /></span><h4 id="exam-priority-title" className="text-sm font-semibold text-zinc-100">Öncelikli konular</h4></div><p className="mt-2 text-[11px] text-zinc-500">Çalışma kayıtlarınızdaki doğruluk oranı düşük konular.</p></div><button type="button" onClick={() => setActiveTab("curriculum")} className="shrink-0 rounded-lg px-2.5 py-2 text-[11px] font-medium text-amber-300 transition hover:bg-amber-400/10">Tüm konular <ChevronRight className="ml-0.5 inline h-3 w-3" /></button></div>
          <div className="mt-3 divide-y divide-zinc-800/80">
            {priorityTopics.length === 0 ? <div className="rounded-xl border border-dashed border-zinc-800 px-4 py-6 text-center"><p className="text-xs font-medium text-zinc-300">Henüz konu performansı yok</p><p className="mt-1 text-[11px] text-zinc-500">Çalışma alanından bir konu çalışması kaydedin; öncelikleriniz burada görünür.</p><button type="button" onClick={() => setActiveTab("curriculum")} className="mt-3 text-[11px] font-semibold text-amber-300 hover:text-amber-200">Çalışma alanını aç <ChevronRight className="inline h-3 w-3" /></button></div> : priorityTopics.map((progress) => <div key={progress.topicId} className="flex items-center gap-3 py-3 first:pt-1 last:pb-1"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-rose-400/10 text-[11px] font-bold tabular-nums text-rose-300">%{progress.accuracyPercentage}</span><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-zinc-100">{getDisplayTopicName(progress.topicName)}</p><p className="mt-0.5 truncate text-[10px] text-zinc-500">{progress.subjectName} · {progress.totalCount} soru</p></div><button type="button" onClick={() => { const subject = subjects.find((item) => item.id === progress.subjectId); const topic = subject?.topics.find((item) => item.id === progress.topicId); if (subject && topic) { setSelectedSubjectId(subject.id); setStatisticsTopic({ topic, subjectName: subject.name }); } setActiveTab("curriculum"); }} className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg border border-zinc-700/80 px-2.5 text-[10px] font-semibold text-zinc-300 transition hover:border-amber-400/30 hover:bg-amber-400/5 hover:text-amber-200">İncele<ChevronRight className="h-3 w-3" /></button></div>)}
          </div>
        </section>
        <section aria-labelledby="exam-subject-title" className="rounded-2xl border border-zinc-800/80 bg-zinc-900/70 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3"><div><div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-indigo-400/10 text-indigo-300"><Layers className="h-4 w-4" /></span><h4 id="exam-subject-title" className="text-sm font-semibold text-zinc-100">Ders performansı</h4></div><p className="mt-2 text-[11px] text-zinc-500">Çözdüğünüz sorulara göre doğruluk dağılımı.</p></div></div>
          <div className="mt-4 space-y-3">
            {subjectProgress.length === 0 ? <p className="rounded-xl border border-dashed border-zinc-800 px-4 py-6 text-center text-[11px] text-zinc-500">Bu sınav türünde görüntülenecek ders yok.</p> : subjectProgress.slice(0, 5).map((subject) => <button type="button" key={subject.id} onClick={() => { setSelectedSubjectId(subject.id); setActiveTab("curriculum"); }} className="group w-full rounded-xl border border-transparent px-2 py-2 text-left transition hover:border-zinc-800 hover:bg-zinc-950/50"><div className="flex items-center justify-between gap-3"><span className="truncate text-xs font-medium text-zinc-200 group-hover:text-white">{subject.name}</span><span className="shrink-0 text-[10px] tabular-nums text-zinc-500">{subject.accuracy == null ? "Veri yok" : `%${subject.accuracy} · ${subject.questionCount} soru`}</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-800"><div className={`h-full rounded-full transition-all ${subject.accuracy == null ? "bg-zinc-700" : subject.accuracy >= 70 ? "bg-emerald-400" : subject.accuracy >= 50 ? "bg-amber-400" : "bg-rose-400"}`} style={{ width: `${subject.accuracy ?? 0}%` }} /></div></button>)}
          </div>
        </section>
      </div>}

      {activeTab === "analytics" && (
        <div>
          {/* Ders Bazlı Net Dağılım Tablosu */}
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 space-y-3">
            <div>
              <h4 className="font-semibold text-sm text-white">Ders Bazlı Net & Başarı Tablosu</h4>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                Net, soru sayısı ve doğruluk oranları burada görüntülenir. Yeni çalışma kayıtlarını Dersler &amp; Konular bölümünden ekleyebilirsiniz.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-400">
                    <th className="py-2.5 px-3 font-medium">Ders Adı</th>
                    <th className="py-2.5 px-3 font-medium">Toplam Soru</th>
                    <th className="py-2.5 px-3 font-medium">Doğru</th>
                    <th className="py-2.5 px-3 font-medium">Boş</th>
                    <th className="py-2.5 px-3 font-medium">Yanlış</th>
                    <th className="py-2.5 px-3 font-medium">Net</th>
                    <th className="py-2.5 px-3 font-medium">Başarı (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {analytics?.subjectBreakdown && analytics.subjectBreakdown.length > 0 ? (
                    analytics.subjectBreakdown.map((sub) => (
                      <tr key={sub.subjectId} className="hover:bg-zinc-850/40 transition-colors">
                        <td className="py-2.5 px-3 font-semibold text-white">{sub.subjectName}</td>
                        <td className="py-2.5 px-3 text-zinc-300 font-mono">{sub.totalCount}</td>
                        <td className="py-2.5 px-3 text-emerald-400 font-mono">{sub.correctCount}</td>
                        <td className="py-2.5 px-3 text-zinc-400 font-mono">
                          {Math.max(0, sub.totalCount - sub.correctCount - sub.incorrectCount)}
                        </td>
                        <td className="py-2.5 px-3 text-red-400 font-mono">{sub.incorrectCount}</td>
                        <td className="py-2.5 px-3 font-bold font-mono text-zinc-200 text-sm">
                          {sub.netScore}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              sub.accuracyPercentage >= 70
                                ? "bg-emerald-500/10 text-emerald-400"
                                : sub.accuracyPercentage >= 50
                                ? "bg-amber-500/10 text-amber-400"
                                : "bg-zinc-800 text-zinc-400"
                            }`}
                          >
                            %{sub.accuracyPercentage}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-zinc-500">
                        Henüz ders istatistiği bulunmuyor.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === "mocks" && <div className="space-y-5">
        <header><h3 className="text-sm font-semibold text-white">Deneme takibi</h3><p className="mt-1 text-xs text-zinc-500">Ders, konu veya tam sınav denemelerini sonuçları ve tekrar planıyla birlikte kaydedin.</p></header>
        <form onSubmit={handleCreateMockExam} className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-[11px] text-zinc-400">Deneme türü<select value={mockScope} onChange={(event) => { setMockScope(event.target.value as MockExamScope); setMockResults({}); }} className="mt-1 h-10 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-xs text-zinc-100"><option value="fullExam">Tam deneme · {selectedExam.toUpperCase()}</option><option value="subject">Ders denemesi</option><option value="topic">Konu denemesi</option></select></label>
            <label className="text-[11px] text-zinc-400">Deneme adı<Input required maxLength={160} value={mockTitle} onChange={(event) => setMockTitle(event.target.value)} placeholder={mockScope === "fullExam" ? `${selectedExam.toUpperCase()} Türkiye geneli 1` : "Örn. Branş denemesi 1"} accent="amber" controlSize="sm" className="mt-1 h-10" /></label>
            <label className="text-[11px] text-zinc-400">Tarih<DateInput required value={mockDate} onChange={(event) => setMockDate(event.target.value)} accent="amber" controlSize="sm" className="mt-1 h-10" /></label>
            <label className="text-[11px] text-zinc-400">Toplam süre (dk)<Input type="number" min={0} max={1440} value={mockDuration} onChange={(event) => setMockDuration(event.target.value)} accent="amber" controlSize="sm" className="mt-1 h-10" /></label>
          </div>
          {mockScope !== "fullExam" && <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-[11px] text-zinc-400">Ders<select value={mockSubject?.id ?? ""} onChange={(event) => { setMockSubjectId(event.target.value); setMockTopicId(""); setMockResults({}); }} className="mt-1 h-10 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-xs text-zinc-100">{subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}</select></label>
            {mockScope === "topic" && <label className="text-[11px] text-zinc-400">Konu<select value={mockTopic?.id ?? ""} onChange={(event) => { setMockTopicId(event.target.value); setMockResults({}); }} className="mt-1 h-10 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-xs text-zinc-100">{mockSubject?.topics.map((topic) => <option key={topic.id} value={topic.id}>{topic.name}</option>)}</select></label>}
          </div>}
          <div className="overflow-x-auto rounded-xl border border-zinc-800"><div className="min-w-[620px]">
            <div className="grid grid-cols-[minmax(180px,1fr)_repeat(4,minmax(80px,110px))] gap-2 bg-zinc-800/70 px-3 py-2 text-[10px] font-medium text-zinc-400"><span>{mockScope === "topic" ? "Konu" : "Ders"}</span><span>Doğru</span><span>Yanlış</span><span>Boş</span><span>Süre (dk)</span></div>
            {mockResultSubjects.map((subject) => (mockScope === "topic" && mockTopic ? [mockTopic] : [null]).map((topic) => {
              const key = topic?.id ?? subject.id;
              const row = mockResults[key] ?? { correct: "", incorrect: "", empty: "", minutes: "" };
              return <div key={key} className="grid grid-cols-[minmax(180px,1fr)_repeat(4,minmax(80px,110px))] items-center gap-2 border-t border-zinc-800 px-3 py-2"><span className="truncate text-xs text-zinc-200">{topic?.name ?? subject.name}</span>{(["correct", "incorrect", "empty", "minutes"] as const).map((field) => <Input key={field} aria-label={`${topic?.name ?? subject.name} ${field}`} type="number" min={0} max={1440} value={row[field]} onChange={(event) => setMockResults((current) => ({ ...current, [key]: { ...(current[key] ?? { correct: "", incorrect: "", empty: "", minutes: "" }), [field]: event.target.value } }))} accent="amber" controlSize="sm" className="h-9 text-xs tabular-nums" />)}</div>;
            }))}
            {mockResultSubjects.length === 0 && <p className="p-4 text-xs text-zinc-500">Önce bu sınav türü için müfredat dersleri oluşturun.</p>}
          </div></div>
          <div className="grid gap-3 md:grid-cols-3"><label className="text-[11px] text-zinc-400">Deneme notu<Input maxLength={2000} value={mockNotes} onChange={(event) => setMockNotes(event.target.value)} placeholder="Genel değerlendirme" accent="amber" controlSize="sm" className="mt-1 h-10" /></label><label className="text-[11px] text-zinc-400">Deneme sonrası çalışma planı<Input maxLength={2000} value={mockStudyNotes} onChange={(event) => setMockStudyNotes(event.target.value)} placeholder="Yanlış analizi, kaynak, çalışma süresi…" accent="amber" controlSize="sm" className="mt-1 h-10" /></label><label className="text-[11px] text-zinc-400">Tekrar edilecek konular<Input maxLength={2000} value={mockReviewTopics} onChange={(event) => setMockReviewTopics(event.target.value)} placeholder="Örn. problemler, ekoloji" accent="amber" controlSize="sm" className="mt-1 h-10" /></label></div>
          <div className="flex justify-end"><button type="submit" disabled={mockExamMutation.isPending || mockResultSubjects.length === 0} className="inline-flex h-10 items-center gap-2 rounded-lg bg-amber-400 px-4 text-xs font-semibold text-zinc-950 hover:bg-amber-300 disabled:opacity-50"><CheckCircle2 className="h-4 w-4" />{mockExamMutation.isPending ? "Kaydediliyor…" : "Denemeyi kaydet"}</button></div>
        </form>
        <section className="space-y-3"><div className="flex items-center justify-between"><h4 className="text-sm font-semibold text-zinc-200">{selectedExam.toUpperCase()} deneme geçmişi</h4><span className="text-[11px] text-zinc-500">{mockExams.length} deneme</span></div>
          {isMockExamsLoading ? <p className="rounded-xl border border-zinc-800 p-6 text-center text-xs text-zinc-500">Denemeler yükleniyor…</p> : mockExams.length === 0 ? <p className="rounded-xl border border-dashed border-zinc-800 p-6 text-center text-xs text-zinc-500">Henüz deneme kaydı yok. İlk denemenizi yukarıdan ekleyin.</p> : mockExams.map((exam) => <article key={exam.id} className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex flex-wrap items-center gap-2"><h5 className="text-sm font-semibold text-zinc-100">{exam.title}</h5><span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-[10px] text-amber-200">{exam.scope === "fullExam" ? "Tam deneme" : exam.scope === "subject" ? "Ders denemesi" : "Konu denemesi"}</span></div><p className="mt-1 text-[11px] text-zinc-500">{new Date(exam.takenAt).toLocaleDateString("tr-TR")} · {exam.durationMinutes} dk · {exam.totalQuestions} soru</p></div><div className="text-right"><p className="text-xl font-semibold tabular-nums text-emerald-300">{exam.totalNet.toFixed(2)} net</p><p className="text-[10px] text-zinc-500">{exam.correctCount} D · {exam.incorrectCount} Y · {exam.emptyCount} B</p></div></div>
            <div className="mt-3 flex flex-wrap gap-2">{exam.results.map((result) => <span key={result.id} className="rounded-lg border border-zinc-800 bg-zinc-950/60 px-2.5 py-1.5 text-[10px] text-zinc-300">{result.topicName ?? result.subjectName}: <b className="text-emerald-300">{result.netScore.toFixed(2)} net</b> · {result.correctCount}D/{result.incorrectCount}Y/{result.emptyCount}B</span>)}</div>
            {(exam.notes || exam.studyNotes || exam.reviewTopics) && <div className="mt-3 grid gap-2 border-t border-zinc-800 pt-3 text-[11px] sm:grid-cols-3">{exam.notes && <p><span className="text-zinc-500">Not: </span><span className="text-zinc-300">{exam.notes}</span></p>}{exam.studyNotes && <p><span className="text-zinc-500">Çalışma planı: </span><span className="text-zinc-300">{exam.studyNotes}</span></p>}{exam.reviewTopics && <p><span className="text-zinc-500">Tekrar: </span><span className="text-zinc-300">{exam.reviewTopics}</span></p>}</div>}
          </article>)}
        </section>
      </div>}

      {activeTab === "calendar" && <ExamMockCalendar key={selectedExam} exams={mockExams} subjects={subjects} isLoading={isMockExamsLoading} isError={isMockExamsError} onAdd={(date) => { setMockDate(date); setActiveTab("mocks"); }} />}

      {/* DERSLER & KONU MÜFREDAT LİSTESİ */}
      {activeTab === "curriculum" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white">Çalışma Alanı</h3>
              <p className="text-xs text-zinc-500 mt-0.5">Bir ders ve konu seçip çalışmanızı kaydedin. Müfredat düzenleme seçenekleri ders kartında bulunur.</p>
            </div>
            <button
              onClick={() => {
                setSubjectNameInput("");
                setIsAddSubjectOpen(true);
              }}
              className="flex shrink-0 items-center gap-1.5 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium text-xs rounded-lg transition-colors border border-zinc-700"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Ders Ekle</span>
            </button>
          </div>
          {isCurriculumLoading ? (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-12 text-center text-sm text-zinc-500">Müfredat yükleniyor...</div>
          ) : subjects.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-zinc-800 rounded-2xl bg-zinc-900/30 text-zinc-400 text-sm">
              <BookOpen className="w-8 h-8 mx-auto mb-3 text-zinc-600" />
              Henüz eklenmiş bir ders bulunmuyor. "Ders Ekle" butonundan başlayabilirsiniz.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 items-start">
              <section className="min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900/60 overflow-hidden">
                {selectedSubject && (() => {
                  const isAddingTopic = activeSubjectForTopic === selectedSubject.id;
                  return (
                    <>
                      <div className="p-4 sm:p-5 border-b border-zinc-800">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-[11px] uppercase tracking-wide text-zinc-500">
                              <BookOpen className="w-3.5 h-3.5" /> {selectedExam.toUpperCase()} · DERS
                            </div>
                            <h3 className="text-lg font-semibold text-white mt-1 truncate">{selectedSubject.name}</h3>
                            <p className="text-xs text-zinc-500 mt-1">Çalışacağınız konunun yanındaki “Çalış” düğmesini seçin.</p>
                          </div>
                          <div className="flex items-center gap-1 self-start">
                            <button
                              onClick={() => {
                                setActiveSubjectForTopic(isAddingTopic ? null : selectedSubject.id);
                                setTopicNameInput("");
                              }}
                              className="flex items-center gap-1.5 rounded-lg border border-amber-400/25 bg-amber-400/10 px-3 py-2 text-xs font-medium text-amber-200 transition-colors hover:bg-amber-400/15"
                            >
                              <Plus className="w-3.5 h-3.5" /> Konu ekle
                            </button>
                            <button
                              onClick={() => {
                                setEditingSubject(selectedSubject);
                                setSubjectNameInput(selectedSubject.name);
                              }}
                              className="p-2 rounded-lg border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                              title="Dersi düzenle"
                              aria-label="Dersi düzenle"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={async () => {
                                if (await confirmWithToast(`"${selectedSubject.name}" dersini ve tüm konularını silmek istiyor musunuz?`)) {
                                  deleteSubjectMutation.mutate(selectedSubject.id);
                                }
                              }}
                              className="p-2 rounded-lg border border-zinc-800 text-zinc-500 hover:text-red-400 hover:border-red-500/30 hover:bg-red-500/5 transition-colors"
                              title="Dersi sil"
                              aria-label="Dersi sil"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <section aria-label={`${selectedSubject.name} ders istatistikleri`} className="relative isolate mt-4 overflow-hidden rounded-2xl border border-indigo-400/15 bg-gradient-to-br from-indigo-950 via-slate-900 to-zinc-900 p-5 shadow-lg shadow-black/10 sm:p-7">
                          <div className="pointer-events-none absolute -right-16 -top-28 -z-10 h-72 w-72 rounded-full bg-indigo-500/15 blur-3xl" />
                          <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                            <div className="max-w-2xl">
                              <div className="flex flex-wrap items-center gap-2"><span className="rounded-full border border-indigo-300/20 bg-indigo-300/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-indigo-200">Ders özeti</span><span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-medium text-slate-300">{selectedExam.toUpperCase()}</span></div>
                              <h4 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">İlerlemen, tek bakışta.</h4>
                              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3">
                                {[
                                  { label: "Soru", value: subjectStatistics.questions.toLocaleString("tr-TR"), Icon: Target },
                                  { label: "Süre", value: `${subjectStatistics.minutes} dk`, Icon: Clock },
                                ].map(({ label, value, Icon }) => <div key={label} className="flex min-w-20 items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-white/[0.08] text-sky-200"><Icon className="h-4 w-4" /></span><div><p className="text-[10px] text-slate-400">{label}</p><p className="text-xs font-semibold tabular-nums text-white">{value}</p></div></div>)}
                              </div>
                              <div className="mt-5 max-w-xl"><div className="mb-2 flex items-center justify-between gap-3 text-[11px]"><span className="text-slate-300">Konu ilerlemesi</span><span className="font-semibold tabular-nums text-white">{subjectStatistics.topicsStudied}<span className="mx-1 text-slate-500">/</span>{selectedTopics.length}</span></div><div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-sky-300 transition-[width]" style={{ width: `${subjectTopicCoverage}%` }} /></div></div>
                              <button type="button" onClick={() => { if (nextTopicToStudy) setActiveSessionTopic({ topic: nextTopicToStudy, subjectName: selectedSubject.name }); else { setActiveSubjectForTopic(selectedSubject.id); setTopicNameInput(""); } }} className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><Play className="h-4 w-4" />{nextTopicToStudy ? "Çalışmaya başla" : "Konu ekle"}<ChevronRight className="h-3.5 w-3.5" /></button>
                            </div>
                            <div className="flex items-center justify-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4 sm:min-w-52 sm:gap-5 sm:px-6 sm:py-6">
                              <CircularAccuracy value={subjectStatistics.questions > 0 ? subjectAccuracy : null} label={`${selectedSubject.name} başarı`} size="md" />
                              <div><p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Net</p><p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-white">{Number(subjectStatistics.net.toFixed(2)).toLocaleString("tr-TR")}</p></div>
                            </div>
                          </div>
                        </section>

                        <div className="mt-4 flex flex-col gap-2 border-t border-zinc-800 pt-3 sm:flex-row">
                          <label className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                            <SharedInput
                              type="search"
                              value={topicSearch}
                              onChange={(event) => setTopicSearch(event.target.value)}
                              placeholder="Bu derste konu ara..."
                              className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-zinc-950/70 border border-zinc-800 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/50"
                            />
                          </label>
                          <div className="px-3 py-2.5 rounded-lg bg-zinc-950/50 border border-zinc-800 text-xs text-zinc-400 whitespace-nowrap">
                            {visibleTopics.length} konu listeleniyor
                          </div>
                        </div>

                        {isAddingTopic && (
                          <div className="mt-3 p-3 rounded-xl bg-zinc-950/60 border border-amber-500/20 flex flex-col sm:flex-row gap-2">
                            <SharedInput
                              type="text"
                              placeholder="Yeni konu başlığı"
                              value={topicNameInput}
                              onChange={(event) => setTopicNameInput(event.target.value)}
                              className="flex-1 bg-zinc-900 border border-zinc-700 px-3 py-2 rounded-lg text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                              autoFocus
                              onKeyDown={(event) => {
                                if (event.key === "Enter" && topicNameInput.trim()) {
                                  addTopicMutation.mutate({ subjectId: selectedSubject.id, name: topicNameInput.trim() });
                                }
                              }}
                            />
                            <button
                              disabled={!topicNameInput.trim()}
                              onClick={() => addTopicMutation.mutate({ subjectId: selectedSubject.id, name: topicNameInput.trim() })}
                              className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Ekle
                            </button>
                            <button onClick={() => setActiveSubjectForTopic(null)} className="p-2 rounded-lg text-zinc-400 hover:bg-zinc-800" aria-label="Kapat">
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="grid min-w-0 grid-cols-1 xl:grid-cols-[minmax(15rem,0.38fr)_minmax(0,0.62fr)]">
                      <div className="order-2 min-w-0 divide-y divide-zinc-800/80 border-r border-zinc-800 xl:order-1">
                        {visibleTopics.length === 0 ? (
                          <div className="py-14 px-5 text-center">
                            <Search className="w-6 h-6 mx-auto text-zinc-600 mb-2" />
                            <p className="text-sm text-zinc-400">{selectedTopics.length === 0 ? "Bu derste henüz konu yok." : "Aramanızla eşleşen konu bulunamadı."}</p>
                            {selectedTopics.length === 0 && <p className="text-xs text-zinc-600 mt-1">“Konu ekle” ile ilk konuyu oluşturabilirsiniz.</p>}
                          </div>
                        ) : visibleTopicGroups.map((group) => <React.Fragment key={group.name || "topics"}>
                          {group.name && <h4 className="border-y border-zinc-800/70 bg-zinc-900/50 px-4 py-2 text-[10px] font-semibold uppercase tracking-wide text-zinc-500">{group.name}</h4>}
                          {group.topics.map((topic: ExamTopic) => {
                          const progress = progressMap.get(topic.id);

                          return (
                            <div key={topic.id} className={`border-l-2 px-3 py-2.5 transition-colors sm:px-4 ${statisticsTopic?.topic.id === topic.id ? "border-l-indigo-400 bg-indigo-500/10 ring-1 ring-inset ring-indigo-400/20" : "border-l-transparent hover:bg-zinc-800/20"}`}>
                              <div className="flex min-w-0 items-center gap-2">
                                <CircularAccuracy value={progress && progress.totalCount > 0 ? progress.accuracyPercentage : null} label={getDisplayTopicName(topic.name)} />
                                <button type="button" onClick={() => setStatisticsTopic({ topic, subjectName: selectedSubject.name })} aria-label={`${topic.name} istatistiklerini göster`} aria-pressed={statisticsTopic?.topic.id === topic.id} title="Konu istatistiklerini göster" className={`min-w-0 flex-1 text-left text-xs font-semibold leading-snug transition-colors sm:text-[13px] ${statisticsTopic?.topic.id === topic.id ? "text-indigo-200" : "text-zinc-100 hover:text-indigo-200"}`}>
                                  {getDisplayTopicName(topic.name)}
                                </button>
                                <div className="flex shrink-0 items-center gap-0.5">
                                  <button
                                    onClick={() => setActiveSessionTopic({ topic, subjectName: selectedSubject.name })}
                                    aria-label={`${topic.name} için çalışma başlat`}
                                    title="Çalış"
                                    className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-amber-400/10 hover:text-amber-300"
                                  >
                                    <Play className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      setEditingTopic({ subjectId: selectedSubject.id, topic });
                                      setTopicNameInput(topic.name);
                                    }}
                                    className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-white"
                                    title="Konuyu düzenle"
                                    aria-label={`${topic.name} konusunu düzenle`}
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={async () => {
                                      if (await confirmWithToast(`"${topic.name}" konusunu silmek istiyor musunuz?`)) {
                                         deleteTopicMutation.mutate({ subjectId: selectedSubject.id, topicId: topic.id });
                                      }
                                    }}
                                    className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-600 transition-colors hover:bg-red-500/5 hover:text-red-400"
                                    title="Konuyu sil"
                                    aria-label={`${topic.name} konusunu sil`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                          })}
                        </React.Fragment>)}
                      </div>
                      <aside className="order-1 min-w-0 border-b border-zinc-800 p-3 xl:order-2 xl:border-b-0 xl:p-4">
                        {statisticsTopic ? (
                        <div className="rounded-xl">
                          <ExamTopicStatisticsPanel
                            topic={statisticsTopic.topic}
                            subjectName={statisticsTopic.subjectName}
                            progress={progressMap.get(statisticsTopic.topic.id)}
                            sessions={sessions}
                            examType={selectedExam}
                            timeZoneId={userPreferences?.timeZoneId ?? "Europe/Istanbul"}
                          />
                        </div>
                        ) : (
                          <div className="flex min-h-36 flex-col justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-950/40 p-4 text-center xl:min-h-56">
                            <BarChart3 className="mx-auto h-5 w-5 text-zinc-600" />
                            <p className="mt-2 text-xs font-medium text-zinc-300">Konu istatistikleri</p>
                            <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">Detayları görmek için konu adına tıklayın.</p>
                          </div>
                        )}
                      </aside>
                      </div>
                    </>
                  );
                })()}
              </section>
            </div>
          )}
        </div>
      )}

      {/* Ders Ekleme / Düzenleme Modal */}
      {(isAddSubjectOpen || editingSubject) && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6">
          <div role="dialog" aria-modal="true" aria-labelledby="subject-dialog-title" className="w-full max-w-md space-y-5 rounded-2xl border border-zinc-700 bg-zinc-950 p-5 shadow-2xl sm:p-6">
            <div className="flex items-center justify-between">
              <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-400">{selectedExam.toUpperCase()} · MÜFREDAT</p>
              <h3 id="subject-dialog-title" className="mt-1 text-base font-semibold text-zinc-100">
                {editingSubject ? "Dersi Düzenle" : "Yeni Ders Ekle"}
              </h3>
              </div>
              <button type="button" aria-label="Pencereyi kapat"
                onClick={() => {
                  setIsAddSubjectOpen(false);
                  setEditingSubject(null);
                }}
                className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">Ders adı</label>
              <SharedInput
                type="text"
                placeholder="Örn: Geometri, Coğrafya..."
                value={subjectNameInput}
                onChange={(e) => setSubjectNameInput(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/10"
                autoFocus
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  setIsAddSubjectOpen(false);
                  setEditingSubject(null);
                }}
                className="rounded-lg border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
              >
                İptal
              </button>
              <button
                disabled={!subjectNameInput.trim()}
                onClick={() => {
                  if (editingSubject) {
                    updateSubjectMutation.mutate({ id: editingSubject.id, name: subjectNameInput.trim() });
                  } else {
                    addSubjectMutation.mutate(subjectNameInput.trim());
                  }
                }}
                className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Konu Düzenleme Modal */}
      {editingTopic && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6">
          <div role="dialog" aria-modal="true" aria-labelledby="topic-dialog-title" className="w-full max-w-md space-y-5 rounded-2xl border border-zinc-700 bg-zinc-950 p-5 shadow-2xl sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-400">MÜFREDAT · KONU</p>
                <h3 id="topic-dialog-title" className="mt-1 text-base font-semibold text-zinc-100">Konuyu düzenle</h3>
              </div>
              <button type="button" aria-label="Pencereyi kapat" onClick={() => setEditingTopic(null)} className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">Konu adı</label>
              <SharedInput
                type="text"
                value={topicNameInput}
                onChange={(e) => setTopicNameInput(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/10"
                autoFocus
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setEditingTopic(null)}
                className="rounded-lg border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
              >
                İptal
              </button>
              <button
                disabled={!topicNameInput.trim()}
                onClick={() => {
                  updateTopicMutation.mutate({
                    subjectId: editingTopic.subjectId,
                    topicId: editingTopic.topic.id,
                    name: topicNameInput.trim(),
                  });
                }}
                className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Güncelle
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Net Hesaplama & Seans Modalı */}
      {activeSessionTopic && (
        <StudyTimerModal
          topicId={activeSessionTopic.topic.id}
          topicName={activeSessionTopic.topic.name}
          subjectName={activeSessionTopic.subjectName}
          examType={selectedExam}
          onSaveSession={async (data) => {
            await saveSessionMutation.mutateAsync({
              topicId: activeSessionTopic.topic.id,
              topicName: activeSessionTopic.topic.name,
              sessionDate: sessionDateForNewSession
                ? localDateAtNoonToUtc(sessionDateForNewSession, userPreferences?.timeZoneId ?? "Europe/Istanbul")
                : undefined,
              ...data,
            });
          }}
          onCancel={() => { setActiveSessionTopic(null); setSessionDateForNewSession(null); }}
        />
      )}
        </section>
      </div>
    </div>
  );
};
