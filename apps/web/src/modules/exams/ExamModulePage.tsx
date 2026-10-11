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
  Sparkles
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

export const ExamModulePage: React.FC = () => {
  const [selectedExam, setSelectedExam] = useState<"tyt" | "ayt" | "kpss" | "lgs">("tyt");
  const [timeframe, setTimeframe] = useState<"daily" | "weekly" | "monthly" | "yearly">("daily");
  const [activeTab, setActiveTab] = useState<"curriculum" | "analytics">("analytics"); // Öncelikli analitik/grafik ve net görünümü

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

  // Seans Kaydetme (Net, Doğru, Yanlış ile)
  const saveSessionMutation = useMutation({
    mutationFn: async (vars: {
      topicId: string;
      topicName: string;
      durationMinutes: number;
      correctCount: number;
      incorrectCount: number;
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
        totalCount: vars.totalCount,
        notes: vars.notes,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["curriculum", selectedExam] });
      queryClient.invalidateQueries({ queryKey: ["exam-summary", selectedExam] });
      queryClient.invalidateQueries({ queryKey: ["exam-analytics", selectedExam] });
      setActiveSessionTopic(null);
      toast.success("Çalışma seansı ve net başarıyla kaydedildi!");
    },
    onError: () => {
      toast.error("Seans kaydedilirken bir hata oluştu.");
    },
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

          <button
            onClick={() => {
              setSubjectNameInput("");
              setIsAddSubjectOpen(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium text-xs rounded-lg transition-colors border border-zinc-700"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ders Ekle</span>
          </button>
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
            <span>Ders & Konu Yönetimi ({subjects.length})</span>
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
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {/* Net Skoru */}
        <div className="bg-zinc-900/60 border border-amber-500/30 rounded-xl p-4">
          <div className="text-xs text-amber-400 flex items-center gap-1.5 font-medium">
            <Calculator className="w-3.5 h-3.5 text-amber-400" />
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
      </div>

      {/* GRAFİK VE ANALİTİK GÖRÜNÜMÜ */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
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
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                      <XAxis
                        dataKey="label"
                        stroke="#71717a"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        stroke="#71717a"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#18181b",
                          borderColor: "#27272a",
                          borderRadius: "0.75rem",
                          fontSize: "12px",
                          color: "#fff",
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
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                      <XAxis
                        dataKey="label"
                        stroke="#71717a"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        stroke="#71717a"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#18181b",
                          borderColor: "#27272a",
                          borderRadius: "0.75rem",
                          fontSize: "12px",
                          color: "#fff",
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
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-sm text-white">Ders Bazlı Net & Başarı Tablosu</h4>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Her ders için hesaplanan net skoru, toplam çözülen soru ve doğruluk oranı.
                </p>
              </div>

              <button
                onClick={() => {
                  if (subjects[0]?.topics[0]) {
                    setActiveSessionTopic({
                      topic: subjects[0].topics[0],
                      subjectName: subjects[0].name,
                    });
                  }
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-xs rounded-lg transition-colors"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>Hızlı Net Girişi</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-400">
                    <th className="py-2.5 px-3 font-medium">Ders Adı</th>
                    <th className="py-2.5 px-3 font-medium">Süre</th>
                    <th className="py-2.5 px-3 font-medium">Doğru</th>
                    <th className="py-2.5 px-3 font-medium">Yanlış</th>
                    <th className="py-2.5 px-3 font-medium">Toplam Soru</th>
                    <th className="py-2.5 px-3 font-medium text-amber-400 font-bold">Net</th>
                    <th className="py-2.5 px-3 font-medium">Başarı (%)</th>
                    <th className="py-2.5 px-3 text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {analytics?.subjectBreakdown && analytics.subjectBreakdown.length > 0 ? (
                    analytics.subjectBreakdown.map((sub) => (
                      <tr key={sub.subjectId} className="hover:bg-zinc-850/40 transition-colors">
                        <td className="py-2.5 px-3 font-semibold text-white">{sub.subjectName}</td>
                        <td className="py-2.5 px-3 text-zinc-400">{sub.totalMinutes} dk</td>
                        <td className="py-2.5 px-3 text-emerald-400 font-mono">{sub.correctCount}</td>
                        <td className="py-2.5 px-3 text-red-400 font-mono">{sub.incorrectCount}</td>
                        <td className="py-2.5 px-3 text-zinc-300 font-mono">{sub.totalCount}</td>
                        <td className="py-2.5 px-3 font-bold font-mono text-amber-400 text-sm">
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
                        <td className="py-2.5 px-3 text-right">
                          <button
                            onClick={() => {
                              const foundSubject = subjects.find((s) => s.id === sub.subjectId);
                              const firstTopic = foundSubject?.topics?.[0];
                              if (firstTopic && foundSubject) {
                                setActiveSessionTopic({
                                  topic: firstTopic,
                                  subjectName: foundSubject.name,
                                });
                              }
                            }}
                            className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded text-[11px] transition-colors"
                          >
                            Net Gir
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="py-6 text-center text-zinc-500">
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

      {/* DERSLER & KONU MÜFREDAT LİSTESİ */}
      {activeTab === "curriculum" && (
        <div className="space-y-4">
          {isCurriculumLoading ? (
            <div className="text-center py-12 text-sm text-zinc-500">Müfredat yükleniyor...</div>
          ) : subjects.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-zinc-800 rounded-xl text-zinc-500 text-sm">
              Henüz eklenmiş bir ders bulunmuyor. "Ders Ekle" butonundan başlayabilirsiniz.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subjects.map((subject) => {
                const subjectTopics = subject.topics || [];
                const isAddingTopic = activeSubjectForTopic === subject.id;

                return (
                  <div
                    key={subject.id}
                    className="bg-zinc-900/80 border border-zinc-800 rounded-xl overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {/* Ders Başlığı ve Yönetim Butonları */}
                      <div className="px-4 py-3 bg-zinc-800/40 border-b border-zinc-800 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-white">{subject.name}</span>
                          <span className="text-xs text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded-full">
                            {subjectTopics.length} konu
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setActiveSubjectForTopic(isAddingTopic ? null : subject.id);
                              setTopicNameInput("");
                            }}
                            className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-md transition-colors"
                            title="Konu Ekle"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setEditingSubject(subject);
                              setSubjectNameInput(subject.name);
                            }}
                            className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-md transition-colors"
                            title="Dersi Düzenle"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={async () => {
                              if (await confirmWithToast(`"${subject.name}" dersini ve tüm konularını silmek istiyor musunuz?`)) {
                                deleteSubjectMutation.mutate(subject.id);
                              }
                            }}
                            className="p-1.5 hover:bg-red-500/10 text-zinc-500 hover:text-red-400 rounded-md transition-colors"
                            title="Dersi Sil"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Hızlı Konu Ekleme Kutusu */}
                      {isAddingTopic && (
                        <div className="p-3 bg-zinc-950/50 border-b border-zinc-800 flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Yeni konu başlığı..."
                            value={topicNameInput}
                            onChange={(e) => setTopicNameInput(e.target.value)}
                            className="flex-1 bg-zinc-900 border border-zinc-700 px-3 py-1.5 rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && topicNameInput.trim()) {
                                addTopicMutation.mutate({ subjectId: subject.id, name: topicNameInput.trim() });
                              }
                            }}
                          />
                          <button
                            disabled={!topicNameInput.trim()}
                            onClick={() =>
                              addTopicMutation.mutate({ subjectId: subject.id, name: topicNameInput.trim() })
                            }
                            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-semibold text-xs rounded-lg"
                          >
                            Ekle
                          </button>
                          <button
                            onClick={() => setActiveSubjectForTopic(null)}
                            className="p-1.5 hover:bg-zinc-800 text-zinc-400 rounded-md"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      {/* Konular Listesi */}
                      <div className="p-3 space-y-2">
                        {subjectTopics.length === 0 ? (
                          <div className="text-center py-4 text-xs text-zinc-600">Bu derse henüz konu eklenmedi.</div>
                        ) : (
                          subjectTopics.map((topic: ExamTopic) => {
                            const prog = progressMap.get(topic.id);
                            const net = prog?.netScore ?? 0;
                            const duration = prog?.totalMinutes || 0;
                            const correct = prog?.correctCount || 0;
                            const incorrect = prog?.incorrectCount || 0;

                            return (
                              <div
                                key={topic.id}
                                className="group p-2.5 rounded-lg bg-zinc-950/40 border border-zinc-800/60 hover:border-zinc-700 flex items-center justify-between gap-3 transition-colors"
                              >
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs font-medium text-zinc-200 truncate">
                                      {topic.name}
                                    </span>
                                    <span className="text-[11px] font-mono font-semibold text-amber-400">
                                      {net > 0 ? `${net} Net` : "0 Net"}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-2 text-[10px] text-zinc-500">
                                    <span>⏱ {duration} dk</span>
                                    <span>•</span>
                                    <span className="text-emerald-400">{correct} D</span>
                                    <span>/</span>
                                    <span className="text-red-400">{incorrect} Y</span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    onClick={() =>
                                      setActiveSessionTopic({
                                        topic,
                                        subjectName: subject.name,
                                      })
                                    }
                                    className="flex items-center gap-1 px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500 text-amber-400 hover:text-zinc-950 text-xs font-medium rounded-md transition-colors"
                                  >
                                    <Play className="w-3 h-3 fill-current" />
                                    <span>Net Gir</span>
                                  </button>
                                  <button
                                    onClick={() => {
                                      setEditingTopic({ subjectId: subject.id, topic });
                                      setTopicNameInput(topic.name);
                                    }}
                                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded transition-opacity"
                                    title="Konuyu Düzenle"
                                  >
                                    <Edit2 className="w-3 h-3" />
                                  </button>
                                  <button
                                      onClick={async () => {
                                        if (await confirmWithToast(`"${topic.name}" konusunu silmek istiyor musunuz?`)) {
                                        deleteTopicMutation.mutate({ subjectId: subject.id, topicId: topic.id });
                                      }
                                    }}
                                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/10 text-zinc-500 hover:text-red-400 rounded transition-opacity"
                                    title="Konuyu Sil"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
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
