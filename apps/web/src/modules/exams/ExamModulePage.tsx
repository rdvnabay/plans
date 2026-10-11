import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ExamTopic, ExamSubject } from "@personalhub/api-client";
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

export const ExamModulePage: React.FC = () => {
  const [selectedExam, setSelectedExam] = useState<"tyt" | "ayt" | "kpss" | "lgs">("tyt");
  const [timeframe, setTimeframe] = useState<"daily" | "weekly" | "monthly" | "yearly">("daily");
  const [activeTab, setActiveTab] = useState<"curriculum" | "analytics" | "yearly">("analytics"); // Öncelikli analitik/grafik ve net görünümü
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [topicSearch, setTopicSearch] = useState("");
  const [selectedStudyDate, setSelectedStudyDate] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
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

  const { data: sessionsData } = useQuery({
    queryKey: ["study-sessions"],
    queryFn: () => apiClient.getSessions(),
  });

  const { data: userPreferences } = useQuery({
    queryKey: ["user-preferences"],
    queryFn: () => apiClient.getUserPreferences().then(response => response.data),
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
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["curriculum", selectedExam] });
      queryClient.invalidateQueries({ queryKey: ["exam-summary", selectedExam] });
      queryClient.invalidateQueries({ queryKey: ["exam-analytics", selectedExam] });
      queryClient.invalidateQueries({ queryKey: ["study-sessions"] });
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
    const createdAt = new Date(session.createdAt);
    const localDate = `${createdAt.getFullYear()}-${String(createdAt.getMonth() + 1).padStart(2, "0")}-${String(createdAt.getDate()).padStart(2, "0")}`;
    return localDate === selectedStudyDate;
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

  return (
    <div className="space-y-6">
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

        <div className="flex items-center gap-2.5">
          {/* Sınav Seçici */}
          <div className="flex bg-zinc-900 border border-zinc-800 p-1 rounded-lg">
            {(["tyt", "ayt", "kpss", "lgs"] as const).map((type) => (
              <button
                key={type}
                onClick={() => setSelectedExam(type)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold uppercase transition-colors ${
                  selectedExam === type
                    ? "bg-amber-500 text-zinc-950 shadow-sm"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

        </div>
      </div>

      {/* Ana Görünüm Sekmeleri (Analitik & Grafikler vs Müfredat Ağacı) */}
      <div className="flex items-center justify-between border-b border-zinc-800/80 pb-1">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("analytics")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg transition-colors ${
              activeTab === "analytics"
                ? "bg-amber-500/10 text-amber-400 border border-amber-500/20 font-semibold"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Net & İstatistik Grafikleri</span>
          </button>

          <button
            onClick={() => setActiveTab("curriculum")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg transition-colors ${
              activeTab === "curriculum"
                ? "bg-amber-500/10 text-amber-400 border border-amber-500/20 font-semibold"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Dersler & Konular</span>
          </button>

          <button
            onClick={() => setActiveTab("yearly")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg transition-colors ${
              activeTab === "yearly"
                ? "bg-amber-500/10 text-amber-400 border border-amber-500/20 font-semibold"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Yıllık Aktivite</span>
          </button>
        </div>

        {/* Zaman Aralığı Filtresi (Günlük, Haftalık, Aylık, Yıllık) */}
        {activeTab === "analytics" && (
          <div className="flex bg-zinc-900 border border-zinc-800 p-0.5 rounded-lg text-xs">
            {[
              { id: "daily", label: "Günlük" },
              { id: "weekly", label: "Haftalık" },
              { id: "monthly", label: "Aylık" },
              { id: "yearly", label: "Yıllık" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTimeframe(t.id as any)}
                className={`px-3 py-1 rounded-md transition-colors ${
                  timeframe === t.id
                    ? "bg-zinc-800 text-white font-semibold shadow-sm"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      </div>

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
                className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-200 focus:border-amber-500 focus:outline-none"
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

            {dailyStudyBySubject.length === 0 ? (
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
                            <span className="truncate text-zinc-300">{topicRow.topic.name}</span>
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
            <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-4 items-start">
              <aside className="rounded-2xl border border-zinc-800 bg-zinc-900/60 overflow-hidden">
                <div className="px-4 py-4 border-b border-zinc-800">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-white">Dersler</h3>
                      <p className="text-xs text-zinc-500 mt-1">İncelemek için bir ders seçin</p>
                    </div>
                    <span className="text-xs font-medium text-zinc-400 bg-zinc-800 px-2 py-1 rounded-md">{subjects.length}</span>
                  </div>
                </div>

                <div className="p-2 flex gap-2 overflow-x-auto lg:flex-col lg:overflow-y-auto lg:max-h-[min(68vh,720px)]">
                  {subjects.map((subject) => {
                    const subjectTopics = subject.topics ?? [];
                    const studiedCount = subjectTopics.filter((topic) => (progressMap.get(topic.id)?.sessionCount ?? 0) > 0).length;
                    const isSelected = selectedSubject?.id === subject.id;
                    const completion = subjectTopics.length > 0 ? Math.round((studiedCount / subjectTopics.length) * 100) : 0;

                    return (
                      <button
                        key={subject.id}
                        onClick={() => {
                          setSelectedSubjectId(subject.id);
                          setTopicSearch("");
                          setActiveSubjectForTopic(null);
                        }}
                        className={`min-w-[220px] lg:min-w-0 w-full text-left p-3 rounded-xl border transition-colors ${
                          isSelected
                            ? "bg-amber-500/10 border-amber-500/30"
                            : "bg-zinc-950/30 border-transparent hover:border-zinc-700 hover:bg-zinc-800/50"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className={`text-sm font-medium ${isSelected ? "text-amber-300" : "text-zinc-200"}`}>{subject.name}</span>
                          <ChevronRight className={`w-4 h-4 shrink-0 ${isSelected ? "text-amber-400" : "text-zinc-600"}`} />
                        </div>
                        <div className="flex items-center justify-between mt-2 text-[11px] text-zinc-500">
                          <span>{studiedCount} / {subjectTopics.length} konu çalışıldı</span>
                          <span>{completion}%</span>
                        </div>
                        <div className="h-1 mt-2 rounded-full bg-zinc-800 overflow-hidden">
                          <div className="h-full rounded-full bg-amber-400 transition-all" style={{ width: `${completion}%` }} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </aside>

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
              ...data,
            });
          }}
          onCancel={() => setActiveSessionTopic(null)}
        />
      )}
    </div>
  );
};
