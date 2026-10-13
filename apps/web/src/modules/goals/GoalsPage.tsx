import { Input as SharedInput, Select as SharedSelect } from "../../shared/ui";
import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Target,
  Plus,
  Trash2,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  Layers,
  GraduationCap,
  BookOpen,
  Languages,
  Dumbbell,
  Moon,
  Code2,
  AlertCircle
} from "lucide-react";
import { apiClient, CreateGoalRequest, GoalDto } from "@personalhub/api-client";
import { toast } from "sonner";

const MODULE_OPTIONS = [
  { key: "exam", name: "Sınav Hazırlık", icon: GraduationCap, color: "#f59e0b" },
  { key: "library", name: "Kitap Rafı", icon: BookOpen, color: "#6366f1" },
  { key: "language", name: "Dil Öğrenme", icon: Languages, color: "#a855f7" },
  { key: "sports", name: "Spor Takibi", icon: Dumbbell, color: "#10b981" },
  { key: "islam", name: "İslami Gelişim", icon: Moon, color: "#ec4899" },
  { key: "tech", name: "Yazılım & YZ", icon: Code2, color: "#14b8a6" },
];

function fmt(minutes: number): string {
  if (minutes < 60) return `${minutes}dk`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}s ${m}dk` : `${h}s`;
}

export function GoalsPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedModuleFilter, setSelectedModuleFilter] = useState("all");

  // Form states
  const [moduleKey, setModuleKey] = useState("exam");
  const [title, setTitle] = useState("");
  const [periodType, setPeriodType] = useState<"weekly" | "monthly">("weekly");
  const [targetHours, setTargetHours] = useState<number>(5);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["goals"],
    queryFn: () => apiClient.getGoals().then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (req: CreateGoalRequest) => apiClient.createGoal(req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
      setIsModalOpen(false);
      setTitle("");
      setTargetHours(5);
      toast.success("Yeni hedef başarıyla oluşturuldu!");
    },
    onError: () => toast.error("Hedef oluşturulamadı."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.deleteGoal(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
      toast.success("Hedef silindi.");
    },
    onError: () => toast.error("Hedef silinemedi."),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || targetHours <= 0) return;
    createMutation.mutate({
      moduleKey,
      title: title.trim(),
      periodType,
      targetMinutes: Math.round(targetHours * 60),
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-20 bg-zinc-900 border border-zinc-800 rounded-xl animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-40 bg-zinc-900 border border-zinc-800 rounded-xl animate-pulse" />
          <div className="h-40 bg-zinc-900 border border-zinc-800 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="p-6 bg-red-950/20 border border-red-800/40 rounded-xl text-red-400 text-sm flex items-center gap-3">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <span>Hedefler yüklenirken bir problem oluştu.</span>
      </div>
    );
  }

  const { goals, totalGoals, completedGoals } = data;
  const filteredGoals = selectedModuleFilter === "all" ? goals : goals.filter((goal) => goal.moduleKey === selectedModuleFilter);

  return (
    <div className="flex min-h-[calc(100dvh-7rem)] flex-col gap-3 xl:h-[calc(100dvh-7rem)] xl:min-h-0 xl:overflow-hidden">
      {/* Üst Başlık & Ekle Butonu */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-teal-400" />
            <h2 className="text-xl font-semibold text-white tracking-tight">Hedef Yönetimi</h2>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">
            Her gelişim alanı için haftalık veya aylık çalışma süresi hedefleri belirleyin ve takibini yapın.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-zinc-950 font-medium text-xs transition-colors shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni Hedef Ekle</span>
        </button>
      </div>

      <div className="grid min-h-0 min-w-0 flex-1 gap-3 xl:grid-rows-[minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3 xl:sticky xl:top-4">
          <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Hedef alanı</p>
          <nav aria-label="Hedef modülü filtresi" className="mt-2 space-y-1">
            <button onClick={() => setSelectedModuleFilter("all")} aria-current={selectedModuleFilter === "all" ? "page" : undefined} className={`w-full rounded-lg px-3 py-2.5 text-left text-xs ${selectedModuleFilter === "all" ? "border border-teal-500/20 bg-teal-500/10 font-semibold text-teal-200" : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"}`}>Tüm hedefler <span className="float-right text-[10px] text-zinc-500">{goals.length}</span></button>
            {MODULE_OPTIONS.map((module) => { const Icon = module.icon; const count = goals.filter((goal) => goal.moduleKey === module.key).length; return <button key={module.key} onClick={() => setSelectedModuleFilter(module.key)} aria-current={selectedModuleFilter === module.key ? "page" : undefined} className={`flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs ${selectedModuleFilter === module.key ? "border border-teal-500/20 bg-teal-500/10 font-semibold text-teal-200" : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"}`}><Icon className="h-4 w-4" /><span className="min-w-0 flex-1 truncate">{module.name}</span><span className="text-[10px] text-zinc-500">{count}</span></button>; })}
          </nav>
          <div className="mt-4 space-y-2 border-t border-zinc-800 pt-4">
            <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Genel ilerleme</p>
            <div className="rounded-xl bg-zinc-950/70 p-3"><p className="text-[10px] text-zinc-500">Aktif hedef</p><p className="mt-1 text-lg font-semibold text-zinc-100">{totalGoals}</p></div>
            <div className="rounded-xl bg-zinc-950/70 p-3"><p className="text-[10px] text-zinc-500">Tamamlanan</p><p className="mt-1 text-lg font-semibold text-emerald-300">{completedGoals}</p></div>
            <div className="rounded-xl bg-zinc-950/70 p-3"><p className="text-[10px] text-zinc-500">Başarı oranı</p><p className="mt-1 text-lg font-semibold text-teal-300">{totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0}%</p></div>
          </div>
        </aside>
        <section aria-label="Hedef listesi" className="min-h-0 min-w-0 xl:overflow-y-auto">
      {/* Hedef Kartları Listesi */}
      {filteredGoals.length === 0 ? (
        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-500 mx-auto">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-medium text-white">Henüz bir hedef belirlemediniz</h3>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
            Gelişiminizi disiplinli kılmak için haftalık veya aylık modül hedefleri ekleyerek başlayabilirsiniz.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-teal-400 font-medium text-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>İlk Hedefini Tanımla</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredGoals.map((g) => {
            const mod = MODULE_OPTIONS.find((m) => m.key === g.moduleKey);
            const Icon = mod?.icon ?? Layers;
            const color = mod?.color ?? "#14b8a6";

            return (
              <div
                key={g.id}
                className="bg-zinc-900 border border-zinc-800 hover:border-zinc-700/80 rounded-xl p-4 flex flex-col justify-between transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="p-1.5 rounded-md shrink-0"
                        style={{ background: `${color}20`, color }}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <div>
                        <h4 className="text-sm font-semibold text-white leading-tight">{g.title}</h4>
                        <span className="text-[11px] text-zinc-400">{g.moduleName}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700/60">
                        {g.periodType === "weekly" ? "Haftalık" : "Aylık"}
                      </span>
                      <button
                        onClick={() => deleteMutation.mutate(g.id)}
                        className="p-1 text-zinc-500 hover:text-red-400 transition-colors"
                        title="Hedefi Sil"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* İlerleme Bilgisi */}
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-zinc-400 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-zinc-500" />
                      <span>{fmt(g.currentMinutes)}</span>
                      <span className="text-zinc-600">/</span>
                      <span className="text-zinc-300 font-medium">{fmt(g.targetMinutes)}</span>
                    </span>
                    <span className={`font-semibold ${g.isCompleted ? "text-emerald-400" : "text-teal-400"}`}>
                      %{g.progressPercent}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(g.progressPercent, 100)}%`,
                        background: g.isCompleted ? "#10b981" : color,
                      }}
                    />
                  </div>
                </div>

                <div className="mt-3.5 pt-2.5 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-500">
                  <span>
                    {g.isCompleted ? (
                      <span className="text-emerald-400 font-medium flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Hedef Tamamlandı!
                      </span>
                    ) : (
                      <span>Kalan: {fmt(Math.max(0, g.targetMinutes - g.currentMinutes))}</span>
                    )}
                  </span>
                  <span>Oluşturuldu: {new Date(g.createdAt).toLocaleDateString("tr-TR")}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

        </section>
      </div>

      {/* Yeni Hedef Ekleme Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md p-5 shadow-2xl relative">
            <h3 className="text-base font-semibold text-white mb-1">Yeni Hedef Oluştur</h3>
            <p className="text-xs text-zinc-400 mb-4">
              Düzenli çalışma alışkanlığı için süreli hedefinizi belirleyin.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-medium text-zinc-400 block mb-1.5">Gelişim Alanı / Modül</label>
                <div className="grid grid-cols-2 gap-2">
                  {MODULE_OPTIONS.map((m) => {
                    const Icon = m.icon;
                    const isSel = moduleKey === m.key;
                    return (
                      <button
                        type="button"
                        key={m.key}
                        onClick={() => setModuleKey(m.key)}
                        className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs text-left transition-all ${
                          isSel
                            ? "bg-zinc-800 border-teal-500/60 text-white font-medium"
                            : "bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                        }`}
                      >
                        <span style={{ color: m.color }}>
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                        <span>{m.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-medium text-zinc-400 block mb-1">Hedef Başlığı</label>
                <SharedInput
                  type="text"
                  required
                  placeholder="Örn: Haftalık 10 Saat Matematik & Fizik"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-800/80 border border-zinc-700/80 text-white text-xs placeholder:text-zinc-500 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-medium text-zinc-400 block mb-1">Dönem</label>
                  <SharedSelect
                    value={periodType}
                    onChange={(e) => setPeriodType(e.target.value as "weekly" | "monthly")}
                    className="w-full px-3 py-2 rounded-lg bg-zinc-800/80 border border-zinc-700/80 text-white text-xs focus:outline-none focus:border-teal-500"
                  >
                    <option value="weekly">Haftalık</option>
                    <option value="monthly">Aylık</option>
                  </SharedSelect>
                </div>

                <div>
                  <label className="text-[11px] font-medium text-zinc-400 block mb-1">Hedef Süre (Saat)</label>
                  <SharedInput
                    type="number"
                    min="1"
                    max="200"
                    step="0.5"
                    required
                    value={targetHours}
                    onChange={(e) => setTargetHours(parseFloat(e.target.value) || 1)}
                    className="w-full px-3 py-2 rounded-lg bg-zinc-800/80 border border-zinc-700/80 text-white text-xs focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-zinc-400 hover:text-white text-xs font-medium"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-4 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-zinc-950 text-xs font-semibold disabled:opacity-50"
                >
                  {createMutation.isPending ? "Kaydediliyor..." : "Hedefi Kaydet"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
