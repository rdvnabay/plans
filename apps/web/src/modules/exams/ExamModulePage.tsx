import React, { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ExamTopic, ExamSubject, ExamPreparationPreferences } from "@personalhub/api-client";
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
  Sparkles,
  Search
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  Legend
} from "recharts";
import { StudyTimerModal } from "./components/StudyTimerModal";
import { toast } from "sonner";
import { confirmWithToast } from "../../shared/confirmWithToast";
import { ExamYearActivityHeatmap } from "./components/ExamYearActivityHeatmap";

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

const EXAM_CALENDAR_URLS: Record<SupportedExam, string> = {
  tyt: "https://www.osym.gov.tr/Sayfa/SinavTakvimi/tr-TR",
  ayt: "https://www.osym.gov.tr/Sayfa/SinavTakvimi/tr-TR",
  kpss: "https://www.osym.gov.tr/Sayfa/SinavTakvimi/tr-TR",
  lgs: "https://www.meb.gov.tr/meb_iys_dosyalar/2026_04/03170012_LGS_BaYvuru_ve_Uygulama_Kilavuzu_2026_.pdf",
};

function nextOfficialExam(exam: SupportedExam, today: string) {
  return OFFICIAL_EXAM_DATES[exam].find((item) => item.date >= today) ?? null;
}

function formatExamDate(date: string): string {
  return new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(`${date}T12:00:00Z`));
}

export const ExamModulePage: React.FC = () => {
  const [selectedExam, setSelectedExam] = useState<"tyt" | "ayt" | "kpss" | "lgs">("tyt");
  const [timeframe, setTimeframe] = useState<"daily" | "weekly" | "monthly" | "yearly">("daily");
  const [activeTab, setActiveTab] = useState<"curriculum" | "analytics" | "yearly">("analytics"); // Öncelikli analitik/grafik ve net görünümü
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [expandedSubjectId, setExpandedSubjectId] = useState<string | null | undefined>(undefined);
  const [topicSearch, setTopicSearch] = useState("");
  const [selectedStudyDate, setSelectedStudyDate] = useState(() =>
    dateKeyInTimeZone(new Date(), Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Istanbul")
  );
  const [sessionDateForNewSession, setSessionDateForNewSession] = useState<string | null>(null);
  const [targetNetInput, setTargetNetInput] = useState("");
  const [examDateInput, setExamDateInput] = useState("");
  const [guestExamPreferences, setGuestExamPreferences] = useState<ExamPreparationPreferences | null>(() => {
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

  // Modal State'leri
  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<ExamSubject | null>(null);
  const [subjectNameInput, setSubjectNameInput] = useState("");

  const [activeSubjectForTopic, setActiveSubjectForTopic] = useState<string | null>(null);
  const [editingTopic, setEditingTopic] = useState<{ subjectId: string; topic: ExamTopic } | null>(null);
  const [topicNameInput, setTopicNameInput] = useState("");

  const queryClient = useQueryClient();

  useEffect(() => {
    setExpandedSubjectId(undefined);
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

  const { data: sessionsData, isLoading: isSessionsLoading, isError: isSessionsError } = useQuery({
    queryKey: ["study-sessions"],
    queryFn: () => apiClient.getSessions(),
  });

  const { data: userPreferences } = useQuery({
    queryKey: ["user-preferences"],
    queryFn: () => apiClient.getUserPreferences().then(response => response.data),
  });

  useEffect(() => {
    if (userPreferences?.timeZoneId) {
      setSelectedStudyDate(dateKeyInTimeZone(new Date(), userPreferences.timeZoneId));
    }
  }, [userPreferences?.timeZoneId]);

  const { data: examPreparationData, isError: isExamPreparationUnavailable } = useQuery({
    queryKey: ["exam-preparation-preferences"],
    queryFn: () => apiClient.getExamPreparationPreferences(),
    enabled: !apiClient.isGuestSession(),
  });
  const examPreparationPreferences = apiClient.isGuestSession()
    ? guestExamPreferences
    : examPreparationData?.data;

  useEffect(() => {
    if (examPreparationPreferences?.examType === selectedExam) {
      setTargetNetInput(examPreparationPreferences.targetNet?.toString() ?? "");
      setExamDateInput(examPreparationPreferences.examDate ?? "");
      return;
    }

    setTargetNetInput("");
    setExamDateInput("");
  }, [examPreparationPreferences, selectedExam]);

  const saveExamPreparationMutation = useMutation({
    mutationFn: (preferences: ExamPreparationPreferences) => apiClient.updateExamPreparationPreferences(preferences),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["exam-preparation-preferences"] });
      toast.success("Sınav hedefi kaydedildi.");
    },
    onError: () => toast.error("Sınav hedefi kaydedilemedi."),
  });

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
  const topicSubjects = new Map(subjects.flatMap((subject) => subject.topics.map((topic) => [topic.id, subject] as const)));
  const selectedDaySessions = sessions.filter((session) => {
    if (session.moduleType !== "exam" || !topicSubjects.has(session.subjectId)) return false;
    return dateKeyInTimeZone(new Date(session.createdAt), userPreferences?.timeZoneId ?? "Europe/Istanbul") === selectedStudyDate;
  });
  const dailyStudyBySubject = subjects.map((subject) => {
    const subjectSessions = selectedDaySessions.filter((session) => topicSubjects.get(session.subjectId)?.id === subject.id);
    return {
      subject,
      sessions: subjectSessions,
      totalQuestions: subjectSessions.reduce((total, session) => total + (session.totalCount ?? 0), 0),
      correct: subjectSessions.reduce((total, session) => total + (session.correctCount ?? 0), 0),
      incorrect: subjectSessions.reduce((total, session) => total + (session.incorrectCount ?? 0), 0),
      empty: subjectSessions.reduce((total, session) => total + (session.emptyCount ?? Math.max(0, (session.totalCount ?? 0) - (session.correctCount ?? 0) - (session.incorrectCount ?? 0))), 0),
      minutes: subjectSessions.reduce((total, session) => total + session.durationMinutes, 0),
    };
  }).filter((row) => row.sessions.length > 0);
  const dailyTotals = dailyStudyBySubject.reduce((totals, row) => ({
    totalQuestions: totals.totalQuestions + row.totalQuestions,
    minutes: totals.minutes + row.minutes,
    correct: totals.correct + row.correct,
    incorrect: totals.incorrect + row.incorrect,
    empty: totals.empty + row.empty,
  }), { totalQuestions: 0, minutes: 0, correct: 0, incorrect: 0, empty: 0 });
  const selectedSubject = subjects.find((subject) => subject.id === selectedSubjectId) ?? subjects[0];
  const selectedTopics = selectedSubject?.topics ?? [];
  const visibleTopics = selectedTopics.filter((topic) =>
    topic.name.toLocaleLowerCase("tr-TR").includes(topicSearch.trim().toLocaleLowerCase("tr-TR"))
  );

  const progressMap = new Map(
    summary?.topicProgresses.map((p) => [p.topicId, p]) || []
  );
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

  const saveExamPreparation = () => {
    const preferences: ExamPreparationPreferences = {
      examType: selectedExam,
      targetNet: targetNetInput.trim() ? Number(targetNetInput) : null,
      examDate: examDateInput || null,
    };
    if (apiClient.isGuestSession()) {
      localStorage.setItem("personalhub.guest.exam-preparation", JSON.stringify(preferences));
      setGuestExamPreferences(preferences);
      toast.success("Bu misafir oturumu için sınav hedefi kaydedildi.");
      return;
    }

    saveExamPreparationMutation.mutate(preferences);
  };

  return (
    <div className="flex min-h-[calc(100dvh-7rem)] flex-col gap-3 xl:h-[calc(100dvh-7rem)] xl:min-h-0 xl:overflow-hidden">
      {/* Üst Başlık & Kontroller */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <h2 className="text-xl font-semibold text-white tracking-tight flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-amber-400" />
            Sınav Hazırlık & Net Analitiği
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Ders/konu bazlı net hesaplama, günlük, haftalık, aylık ve yıllık grafiksel gelişim takibi.
          </p>
        </div>

      </div>

      <div className="grid min-h-0 min-w-0 flex-1 gap-3 xl:grid-rows-[minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3 xl:sticky xl:top-4 xl:max-h-[calc(100vh-2rem)] xl:overflow-y-auto">
          <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Sınav türü</p>
          <div className="mt-2 grid grid-cols-4 gap-1 rounded-xl bg-zinc-950 p-1">
            {(["tyt", "ayt", "kpss", "lgs"] as const).map((type) => <button key={type} onClick={() => setSelectedExam(type)} aria-pressed={selectedExam === type} className={`rounded-lg px-2 py-2 text-[11px] font-semibold uppercase ${selectedExam === type ? "bg-amber-500 text-zinc-950" : "text-zinc-400 hover:bg-zinc-800 hover:text-white"}`}>{type}</button>)}
          </div>
          <form onSubmit={(event) => { event.preventDefault(); saveExamPreparation(); }} className="mt-4 space-y-3 border-t border-zinc-800 pt-4">
            <div>
              <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Hedef & sınav tarihi</p>
              <p className="mt-1 px-1 text-[10px] text-zinc-500">{selectedExam.toUpperCase()} için kişisel hedefiniz</p>
            </div>
            <label className="block text-[11px] text-zinc-400">Hedef net
              <input type="number" min="0" max="1000" step="0.01" value={targetNetInput} onChange={(event) => setTargetNetInput(event.target.value)} placeholder="Örn. 95" className="mt-1 min-h-10 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-amber-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500" />
            </label>
            <label className="block text-[11px] text-zinc-400">Sınav tarihi
              <input type="date" value={examDateInput} onChange={(event) => setExamDateInput(event.target.value)} className="mt-1 min-h-10 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 focus:border-amber-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500" />
            </label>
            <button type="submit" disabled={saveExamPreparationMutation.isPending} className="min-h-10 w-full rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-amber-400 disabled:opacity-50">Hedefi kaydet</button>
            <div aria-live="polite" className="space-y-1 rounded-lg bg-zinc-950/70 p-3 text-[11px]">
              {activeExamPreferences?.targetNet != null && <><p className="text-zinc-400">Mevcut net <span className="font-semibold text-zinc-100">{currentExamNet}</span> / hedef <span className="font-semibold text-amber-300">{activeExamPreferences.targetNet}</span></p><div className="h-1.5 overflow-hidden rounded-full bg-zinc-800"><div className="h-full rounded-full bg-amber-400 transition-[width]" style={{ width: `${targetNetProgress}%` }} /></div><p className="text-[10px] text-zinc-500">{Math.max(0, activeExamPreferences.targetNet - currentExamNet).toFixed(2)} net hedefe kaldı</p></>}
              {daysUntilExam !== null ? <><p className={daysUntilExam < 0 ? "text-zinc-500" : "font-medium text-amber-200"}>{daysUntilExam < 0 ? `${Math.abs(daysUntilExam)} gün önce gerçekleşti` : `${activeExamPreferences?.examDate ? "Sınavınıza" : upcomingOfficialExam?.label ?? "Sınava"} ${daysUntilExam} gün kaldı`}</p>{!activeExamPreferences?.examDate && upcomingOfficialExam && <p className="text-[10px] text-zinc-500">Resmî sınav tarihi: {formatExamDate(upcomingOfficialExam.date)} · <a href={EXAM_CALENDAR_URLS[selectedExam]} target="_blank" rel="noreferrer" className="text-amber-400 hover:text-amber-300">Takvimi görüntüle</a></p>}</>
                : <p className="text-[10px] leading-relaxed text-zinc-500">Bir sonraki resmî {selectedExam.toUpperCase()} tarihi henüz açıklanmadı. Tarihi girerek kişisel geri sayımınızı başlatabilirsiniz. <a href={EXAM_CALENDAR_URLS[selectedExam]} target="_blank" rel="noreferrer" className="text-amber-400 hover:text-amber-300">Resmî takvim</a></p>}
            </div>
            {!apiClient.isGuestSession() && isExamPreparationUnavailable && <p role="status" className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-[11px] leading-relaxed text-amber-200">Hedef ayarları sunucudan alınamadı. Veritabanı migration’ı uygulanmamış olabilir; bu koşulda değişiklikler kaydedilemeyebilir.</p>}
          </form>
          <nav aria-label="Sınav hazırlık bölümleri" className="mt-4 space-y-1">
            {([
              ["analytics", BarChart3, "Net & İstatistik"],
              ["curriculum", Layers, "Dersler & Konular"],
              ["yearly", Calendar, "Yıllık Aktivite"],
            ] as const).map(([tab, Icon, label]) => <button key={tab} onClick={() => setActiveTab(tab)} aria-current={activeTab === tab ? "page" : undefined} className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs ${activeTab === tab ? "border border-amber-500/20 bg-amber-500/10 font-semibold text-amber-300" : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"}`}><Icon className="h-4 w-4" />{label}</button>)}
          </nav>
          <div className="mt-4 border-t border-zinc-800 pt-4">
            <div className="flex items-center justify-between px-1">
              <div><p className="text-xs font-semibold text-zinc-200">{activeTab === "curriculum" ? "Dersler" : "Hızlı konu başlat"}</p><p className="mt-1 text-[10px] text-zinc-500">{activeTab === "curriculum" ? "İçeriği görüntülemek için seçin" : "Konu seçip çalışmaya başlayın"}</p></div>
            </div>
            {activeTab !== "curriculum" && <label className="relative mt-3 block"><Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" /><input value={topicSearch} onChange={(event) => setTopicSearch(event.target.value)} placeholder="Konu ara" className="w-full rounded-lg border border-zinc-800 bg-zinc-950 py-2 pl-8 pr-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-amber-500/50 focus:outline-none" /></label>}
            <div className="mt-2 h-[34vh] min-h-48 space-y-1 overflow-y-auto overscroll-contain pr-1">
              {subjects.map((subject) => {
                const isExpanded = expandedSubjectId === undefined
                  ? (selectedSubject?.id ?? subject.id) === subject.id
                  : expandedSubjectId === subject.id;
                const studiedTopicCount = (subject.topics ?? []).filter((topic) => (progressMap.get(topic.id)?.sessionCount ?? 0) > 0).length;
                const topics = (subject.topics ?? []).filter((topic) => topic.name.toLocaleLowerCase("tr-TR").includes(topicSearch.trim().toLocaleLowerCase("tr-TR")));
                return <div key={subject.id}>
                  <button type="button" aria-expanded={isExpanded} onClick={() => { setSelectedSubjectId(subject.id); setExpandedSubjectId(isExpanded ? null : subject.id); if (activeTab === "curriculum") setTopicSearch(""); }} className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs ${isExpanded ? "bg-zinc-800 text-zinc-100" : "text-zinc-400 hover:bg-zinc-800/60 hover:text-white"}`}><span className="truncate">{subject.name}</span><ChevronRight className={`h-3.5 w-3.5 shrink-0 transition-transform ${isExpanded ? "rotate-90 text-amber-400" : "text-zinc-600"}`} /></button>
                  {isExpanded && activeTab === "curriculum" && <p className="px-3 pb-2 pt-1 text-[10px] text-zinc-500">{studiedTopicCount}/{subject.topics.length} konu çalışıldı · içerik sağda</p>}
                  {isExpanded && activeTab !== "curriculum" && topics.length > 0 && <div className="ml-2 mt-1 space-y-0.5 border-l border-zinc-800 pl-2">{topics.slice(0, 8).map((topic) => <button key={topic.id} type="button" onClick={() => setActiveSessionTopic({ topic, subjectName: subject.name })} className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-[11px] text-zinc-400 hover:bg-amber-500/10 hover:text-amber-200"><span className="truncate">{topic.name}</span><Play className="h-3 w-3 shrink-0" /></button>)}{topics.length > 8 && <button type="button" onClick={() => { setActiveTab("curriculum"); setSelectedSubjectId(subject.id); }} className="px-2 py-1 text-[10px] text-amber-400">Tüm {topics.length} konuyu gör</button>}</div>}
                </div>;
              })}
              {!isCurriculumLoading && subjects.length === 0 && <p className="px-2 py-3 text-xs text-zinc-500">Ders bulunamadı.</p>}
            </div>
          </div>
        </aside>
        <section aria-label="Sınav içeriği" className="min-h-0 min-w-0 space-y-5 xl:overflow-y-auto">
          {activeTab === "analytics" && <div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-sm font-semibold text-white">Net & İstatistik Grafikleri</h3><p className="mt-1 text-xs text-zinc-500">Gelişiminizi seçtiğiniz zaman aralığında inceleyin.</p></div><div className="flex rounded-lg border border-zinc-800 bg-zinc-900 p-1 text-xs">{([["daily", "Günlük"], ["weekly", "Haftalık"], ["monthly", "Aylık"], ["yearly", "Yıllık"]] as const).map(([value, label]) => <button key={value} onClick={() => setTimeframe(value)} aria-pressed={timeframe === value} className={`rounded-md px-3 py-1.5 ${timeframe === value ? "bg-zinc-800 font-semibold text-white" : "text-zinc-400 hover:text-white"}`}>{label}</button>)}</div></div>}
          {activeTab === "yearly" && <div><h3 className="text-sm font-semibold text-white">Yıllık Aktivite</h3><p className="mt-1 text-xs text-zinc-500">Günlük soru çözüm yoğunluğunu ve devamlılığınızı izleyin.</p></div>}

      {/* METRİK ÖZET KARTLARI */}
      {activeTab !== "yearly" && <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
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

      {/* GRAFİK VE ANALİTİK GÖRÜNÜMÜ */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          <section className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">Günlük Soru Takibi</h3>
                <p className="mt-1 text-xs text-zinc-500">Seçilen tarihte ders ve konu bazında tamamlanan çalışmalar.</p>
              </div>
              <input
                aria-label="Günlük çalışma tarihi"
                type="date"
                value={selectedStudyDate}
                onChange={(event) => setSelectedStudyDate(event.target.value)}
                className="min-h-10 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-200 focus:border-amber-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { label: "Toplam Soru", value: dailyTotals.totalQuestions },
                { label: "Doğru / Yanlış / Boş", value: `${dailyTotals.correct} / ${dailyTotals.incorrect} / ${dailyTotals.empty}` },
                { label: "Çalışma Süresi", value: `${dailyTotals.minutes} dk` },
                { label: "Çalışılan Konu", value: new Set(selectedDaySessions.map((session) => session.subjectId)).size },
              ].map((item) => (
                <div key={item.label} className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3">
                  <div className="text-[10px] text-zinc-500">{item.label}</div>
                  <div className="mt-1 text-sm font-semibold text-zinc-100">{item.value}</div>
                </div>
              ))}
            </div>

            {isSessionsLoading ? (
              <div role="status" className="rounded-lg border border-zinc-800 px-4 py-8 text-center text-xs text-zinc-500">Günlük çalışmalar yükleniyor…</div>
            ) : isSessionsError ? (
              <div role="alert" className="rounded-lg border border-red-900/50 bg-red-950/20 px-4 py-8 text-center text-xs text-red-300">Çalışma kayıtları yüklenemedi. Biraz sonra yeniden deneyin.</div>
            ) : dailyStudyBySubject.length === 0 ? (
              <div className="rounded-lg border border-dashed border-zinc-800 px-4 py-8 text-center text-xs text-zinc-500">
                Bu tarihte kayıtlı çalışma yok. Dersler & Konular bölümünden konuya çalışma kaydı ekleyebilirsiniz.
              </div>
            ) : (
              <div className="space-y-3">
                {dailyStudyBySubject.map((row) => {
                  const topicRows = row.subject.topics.map((topic) => {
                    const topicSessions = row.sessions.filter((session) => session.subjectId === topic.id);
                    return {
                      topic,
                      questions: topicSessions.reduce((total, session) => total + (session.totalCount ?? 0), 0),
                      correct: topicSessions.reduce((total, session) => total + (session.correctCount ?? 0), 0),
                      incorrect: topicSessions.reduce((total, session) => total + (session.incorrectCount ?? 0), 0),
                      empty: topicSessions.reduce((total, session) => total + (session.emptyCount ?? Math.max(0, (session.totalCount ?? 0) - (session.correctCount ?? 0) - (session.incorrectCount ?? 0))), 0),
                      minutes: topicSessions.reduce((total, session) => total + session.durationMinutes, 0),
                      hasTimedSession: topicSessions.some((session) => session.durationMinutes > 0),
                      hasUntimedSession: topicSessions.some((session) => session.durationMinutes === 0),
                    };
                  }).filter((topic) => topic.questions > 0 || topic.minutes > 0);

                  return (
                    <div key={row.subject.id} className="overflow-hidden rounded-lg border border-zinc-800">
                      <div className="flex items-center justify-between gap-3 bg-zinc-800/40 px-3 py-2.5">
                        <span className="text-xs font-semibold text-zinc-200">{row.subject.name}</span>
                        <span className="text-[11px] text-zinc-400">{row.totalQuestions} soru · {row.minutes} dk</span>
                      </div>
                      <div className="divide-y divide-zinc-800/70">
                        {topicRows.map((topicRow) => (
                          <div key={topicRow.topic.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3 py-2 text-[11px] sm:grid-cols-[minmax(0,1fr)_repeat(4,auto)]">
                            <div className="min-w-0">
                              <span className="block truncate text-zinc-300">{topicRow.topic.name}</span>
                              <span className="mt-1 flex flex-wrap gap-1">
                                {topicRow.hasTimedSession && <span className="rounded bg-amber-500/10 px-1.5 py-0.5 text-[9px] text-amber-300">Süreli</span>}
                                {topicRow.hasUntimedSession && <span className="rounded bg-sky-500/10 px-1.5 py-0.5 text-[9px] text-sky-300">Süresiz</span>}
                              </span>
                            </div>
                            <span className="font-mono text-zinc-200">{topicRow.questions} soru</span>
                            <span className="hidden font-mono text-emerald-400 sm:inline">{topicRow.correct} D</span>
                            <span className="hidden font-mono text-red-400 sm:inline">{topicRow.incorrect} Y</span>
                            <span className="hidden font-mono text-zinc-400 sm:inline">{topicRow.empty} B · {topicRow.minutes} dk</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
          {/* Net Skoru ve Soru Çözüm Grafikleri (Recharts) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 1. Grafik: Net Skoru Trendi (Line Chart) */}
            <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-sm text-white flex items-center gap-1.5">
                    <Calculator className="w-4 h-4 text-amber-400" />
                    Net Skoru Gelişimi ({selectedExam.toUpperCase()})
                  </h4>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    {timeframe === "daily"
                      ? "Günlük Net Değişimi"
                      : timeframe === "weekly"
                      ? "Haftalık Ortalama Net"
                      : timeframe === "monthly"
                      ? "Aylık Net Dağılımı"
                      : "Yıllık Net Seyri"}
                  </p>
                </div>
              </div>

              <div className="h-64 w-full pt-2">
                {isAnalyticsLoading || !analytics?.timeline ? (
                  <div className="h-full flex items-center justify-center text-xs text-zinc-500">
                    Grafik yükleniyor...
                  </div>
                ) : analytics.timeline.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-zinc-500">
                    Seçili zaman aralığında veri bulunmuyor.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analytics.timeline}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                      <XAxis
                        dataKey="label"
                        stroke="var(--chart-axis)"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        stroke="var(--chart-axis)"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--chart-tooltip-bg)",
                          borderColor: "var(--chart-tooltip-border)",
                          borderRadius: "0.75rem",
                          fontSize: "12px",
                          color: "var(--chart-foreground)",
                        }}
                        formatter={(val: any) => [`${val} Net`, "Net"]}
                      />
                      <Line
                        type="monotone"
                        dataKey="netScore"
                        name="Net Skoru"
                        stroke="#f59e0b"
                        strokeWidth={2.5}
                        dot={{ fill: "#f59e0b", r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* 2. Grafik: Doğru ve Yanlış Soru Dağılımı (Bar Chart) */}
            <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-sm text-white flex items-center gap-1.5">
                    <Target className="w-4 h-4 text-emerald-400" />
                    Soru Çözüm Analizi (Doğru vs Yanlış)
                  </h4>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    Periyot boyunca çözülen doğru ve yanlış soru adetleri
                  </p>
                </div>
              </div>

              <div className="h-64 w-full pt-2">
                {isAnalyticsLoading || !analytics?.timeline ? (
                  <div className="h-full flex items-center justify-center text-xs text-zinc-500">
                    Grafik yükleniyor...
                  </div>
                ) : analytics.timeline.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-zinc-500">
                    Seçili zaman aralığında soru verisi bulunmuyor.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.timeline}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                      <XAxis
                        dataKey="label"
                        stroke="var(--chart-axis)"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        stroke="var(--chart-axis)"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--chart-tooltip-bg)",
                          borderColor: "var(--chart-tooltip-border)",
                          borderRadius: "0.75rem",
                          fontSize: "12px",
                          color: "var(--chart-foreground)",
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "6px" }} />
                      <Bar dataKey="correct" name="Doğru (D)" fill="#10b981" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="incorrect" name="Yanlış (Y)" fill="#ef4444" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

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

      {activeTab === "yearly" && (
        <ExamYearActivityHeatmap
          key={selectedExam}
          examType={selectedExam}
          subjects={subjects}
          sessions={sessions}
          timeZoneId={userPreferences?.timeZoneId ?? "Europe/Istanbul"}
          onUpdateSession={(sessionId, input) => updateStudySessionMutation.mutateAsync({ sessionId, input })}
          onDeleteSession={async (sessionId) => {
            if (await confirmWithToast("Bu çalışma kaydı silinsin mi?")) {
              try {
                await deleteStudySessionMutation.mutateAsync(sessionId);
              } catch { /* The mutation reports the error through a toast. */ }
            }
          }}
          onCreateSession={(date) => {
            setSessionDateForNewSession(date);
            setSelectedStudyDate(date);
            setActiveTab("curriculum");
          }}
        />
      )}

      {/* DERSLER & KONU MÜFREDAT LİSTESİ */}
      {activeTab === "curriculum" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white">Ders ve Konu Yönetimi</h3>
              <p className="text-xs text-zinc-500 mt-0.5">{selectedExam.toUpperCase()} müfredatını düzenleyin.</p>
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
                  const studiedCount = selectedTopics.filter((topic) => (progressMap.get(topic.id)?.sessionCount ?? 0) > 0).length;
                  const totalMinutes = selectedTopics.reduce((sum, topic) => sum + (progressMap.get(topic.id)?.totalMinutes ?? 0), 0);
                  const totalNet = selectedTopics.reduce((sum, topic) => sum + (progressMap.get(topic.id)?.netScore ?? 0), 0);

                  return (
                    <>
                      <div className="p-4 sm:p-5 border-b border-zinc-800">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-[11px] uppercase tracking-wide text-zinc-500">
                              <BookOpen className="w-3.5 h-3.5" /> Müfredat
                            </div>
                            <h3 className="text-lg font-semibold text-white mt-1 truncate">{selectedSubject.name}</h3>
                            <p className="text-xs text-zinc-500 mt-1">Konularınızı takip edin, çalışmanızı kaydedin ve ilerlemenizi görün.</p>
                          </div>
                          <div className="flex items-center gap-1 self-start">
                            <button
                              onClick={() => {
                                setActiveSubjectForTopic(isAddingTopic ? null : selectedSubject.id);
                                setTopicNameInput("");
                              }}
                              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 text-xs font-medium transition-colors"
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

                        <div className="grid grid-cols-3 gap-2 mt-4">
                          <div className="rounded-xl bg-zinc-950/60 border border-zinc-800/70 px-3 py-2.5">
                            <div className="text-[10px] uppercase tracking-wide text-zinc-500">Konu ilerlemesi</div>
                            <div className="text-sm font-semibold text-white mt-1">{studiedCount}<span className="text-zinc-500 font-normal"> / {selectedTopics.length}</span></div>
                          </div>
                          <div className="rounded-xl bg-zinc-950/60 border border-zinc-800/70 px-3 py-2.5">
                            <div className="text-[10px] uppercase tracking-wide text-zinc-500">Çalışma süresi</div>
                            <div className="text-sm font-semibold text-white mt-1">{totalMinutes}<span className="text-zinc-500 font-normal"> dk</span></div>
                          </div>
                          <div className="rounded-xl bg-zinc-950/60 border border-zinc-800/70 px-3 py-2.5">
                            <div className="text-[10px] uppercase tracking-wide text-zinc-500">Toplam net</div>
                            <div className="text-sm font-semibold text-amber-300 mt-1">{Number(totalNet.toFixed(2))}</div>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2 mt-4">
                          <label className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                            <input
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
                            <input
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
                              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-semibold text-sm"
                            >
                              Ekle
                            </button>
                            <button onClick={() => setActiveSubjectForTopic(null)} className="p-2 rounded-lg text-zinc-400 hover:bg-zinc-800" aria-label="Kapat">
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="divide-y divide-zinc-800/80">
                        {visibleTopics.length === 0 ? (
                          <div className="py-14 px-5 text-center">
                            <Search className="w-6 h-6 mx-auto text-zinc-600 mb-2" />
                            <p className="text-sm text-zinc-400">{selectedTopics.length === 0 ? "Bu derste henüz konu yok." : "Aramanızla eşleşen konu bulunamadı."}</p>
                            {selectedTopics.length === 0 && <p className="text-xs text-zinc-600 mt-1">“Konu ekle” ile ilk konuyu oluşturabilirsiniz.</p>}
                          </div>
                        ) : visibleTopics.map((topic: ExamTopic, index) => {
                          const progress = progressMap.get(topic.id);
                          const duration = progress?.totalMinutes ?? 0;
                          const hasStudyRecord = (progress?.sessionCount ?? 0) > 0;
                          const correct = progress?.correctCount ?? 0;
                          const incorrect = progress?.incorrectCount ?? 0;
                          const net = progress?.netScore ?? 0;

                          return (
                            <div key={topic.id} className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center gap-3 hover:bg-zinc-800/20 transition-colors">
                              <div className="flex items-start gap-3 flex-1 min-w-0">
                                <span className="w-7 h-7 shrink-0 flex items-center justify-center rounded-lg bg-zinc-800 text-[11px] font-semibold text-zinc-400">{String(index + 1).padStart(2, "0")}</span>
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <h4 className="text-sm font-medium text-zinc-100">{topic.name}</h4>
                                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${hasStudyRecord ? "text-emerald-300 border-emerald-500/20 bg-emerald-500/5" : "text-zinc-500 border-zinc-700 bg-zinc-800/50"}`}>
                                      {hasStudyRecord ? "Çalışıldı" : "Başlanmadı"}
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-[11px] text-zinc-500">
                                    <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" />{duration} dk</span>
                                    <span><b className="font-medium text-emerald-400">{correct} D</b><span className="mx-1 text-zinc-700">/</span><b className="font-medium text-red-400">{incorrect} Y</b></span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center justify-between sm:justify-end gap-3">
                                <div className="sm:text-right min-w-[68px]">
                                  <div className="text-[10px] uppercase tracking-wide text-zinc-600">Net</div>
                                  <div className="text-sm font-semibold font-mono text-amber-300">{Number(net.toFixed(2))}</div>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    onClick={() => setActiveSessionTopic({ topic, subjectName: selectedSubject.name })}
                                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-500/10 hover:bg-amber-500 text-amber-300 hover:text-zinc-950 text-xs font-semibold transition-colors"
                                  >
                                    <Play className="w-3 h-3 fill-current" /> Çalışma ekle
                                  </button>
                                  <button
                                    onClick={() => {
                                      setEditingTopic({ subjectId: selectedSubject.id, topic });
                                      setTopicNameInput(topic.name);
                                    }}
                                    className="p-2 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-800 transition-colors"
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
                                    className="p-2 rounded-lg text-zinc-600 hover:text-red-400 hover:bg-red-500/5 transition-colors"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 max-w-sm w-full space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                {editingSubject ? "Dersi Düzenle" : "Yeni Ders Ekle"}
              </h3>
              <button
                onClick={() => {
                  setIsAddSubjectOpen(false);
                  setEditingSubject(null);
                }}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="text-xs text-zinc-400 block mb-1">Ders Adı</label>
              <input
                type="text"
                placeholder="Örn: Geometri, Coğrafya..."
                value={subjectNameInput}
                onChange={(e) => setSubjectNameInput(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 px-3 py-2 rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                autoFocus
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  setIsAddSubjectOpen(false);
                  setEditingSubject(null);
                }}
                className="px-3 py-1.5 text-xs text-zinc-400 hover:text-white rounded-lg"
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
                className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-semibold text-xs rounded-lg transition-colors"
              >
                Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Konu Düzenleme Modal */}
      {editingTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 max-w-sm w-full space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Konuyu Düzenle</h3>
              <button onClick={() => setEditingTopic(null)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="text-xs text-zinc-400 block mb-1">Konu Adı</label>
              <input
                type="text"
                value={topicNameInput}
                onChange={(e) => setTopicNameInput(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 px-3 py-2 rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                autoFocus
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setEditingTopic(null)}
                className="px-3 py-1.5 text-xs text-zinc-400 hover:text-white rounded-lg"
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
                className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-semibold text-xs rounded-lg transition-colors"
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
