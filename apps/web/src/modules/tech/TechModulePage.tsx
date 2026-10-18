import { Input as SharedInput, Select as SharedSelect } from "@personalhub/ui";
import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, TechTopicDto } from "@personalhub/api-client";
import {
  Code2,
  Play,
  CheckCircle2,
  Clock,
  Layers,
  Plus,
  Edit2,
  Trash2,
  X
} from "lucide-react";
import { TechStudyModal } from "./components/TechStudyModal";
import { confirmWithToast } from "../../shared/confirmWithToast";
import { ModuleGoalsPanel, ModuleGoalsSection } from "../../shared/goals/module-goals-section";

export const TechModulePage: React.FC = () => {
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [showGoals, setShowGoals] = useState(false);
  const [activeSessionTopic, setActiveSessionTopic] = useState<{
    topic: TechTopicDto;
    phaseTitle: string;
  } | null>(null);

  // Konu Ekleme / Düzenleme State
  const [activePhaseForAdd, setActivePhaseForAdd] = useState<string | null>(null);
  const [editingTopic, setEditingTopic] = useState<{
    phaseId: string;
    topicId: string;
    title: string;
    tag: string;
  } | null>(null);
  const [topicTitleInput, setTopicTitleInput] = useState("");
  const [topicTagInput, setTopicTagInput] = useState("dev");

  const queryClient = useQueryClient();

  const { data: roadmapData, isLoading } = useQuery({
    queryKey: ["tech-roadmap"],
    queryFn: () => apiClient.getTechRoadmap(),
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ topicId, status }: { topicId: string; status: number }) => {
      return apiClient.updateTechTopicStatus({ topicId, status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tech-roadmap"] });
    },
  });

  const recordSessionMutation = useMutation({
    mutationFn: async (vars: {
      topicId: string;
      topicTitle: string;
      durationMinutes: number;
      notes?: string;
    }) => {
      return apiClient.recordTechSession(vars);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tech-roadmap"] });
      setActiveSessionTopic(null);
    },
  });

  // Konu CRUD
  const addTopicMutation = useMutation({
    mutationFn: (vars: { phaseId: string; title: string; tag: string }) =>
      apiClient.addTechTopic(vars.phaseId, vars.title, vars.tag),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tech-roadmap"] });
      setActivePhaseForAdd(null);
      setTopicTitleInput("");
    },
  });

  const updateTopicMutation = useMutation({
    mutationFn: (vars: { phaseId: string; topicId: string; title: string; tag: string }) =>
      apiClient.updateTechTopic(vars.phaseId, vars.topicId, vars.title, vars.tag),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tech-roadmap"] });
      setEditingTopic(null);
      setTopicTitleInput("");
    },
  });

  const deleteTopicMutation = useMutation({
    mutationFn: (vars: { phaseId: string; topicId: string }) =>
      apiClient.deleteTechTopic(vars.phaseId, vars.topicId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tech-roadmap"] });
    },
  });

  const summary = roadmapData?.data;
  const phases = summary?.phases || [];

  return (
    <div className="flex min-h-[calc(100dvh-7rem)] flex-col gap-3 xl:h-[calc(100dvh-7rem)] xl:min-h-0 xl:overflow-hidden">
      {/* Üst Başlık & Etiket Filtresi */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <h2 className="text-xl font-semibold text-white tracking-tight flex items-center gap-2">
            <Code2 className="w-5 h-5 text-teal-400" />
            Yazılım & Yapay Zeka Yol Haritası
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Aşamalı gelişim planı, kodlama seansları ve konu durum yönetimi.
          </p>
        </div>

      </div>

      <div className="grid min-h-0 min-w-0 flex-1 gap-3 xl:grid-rows-[minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3 xl:sticky xl:top-4">
          <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Yol haritası</p>
          <nav aria-label="Teknoloji etiketleri" className="mt-2 space-y-1">
            {([ ["all", "Tüm konular"], ["dev", "Mühendislik"], ["ai", "Yapay Zeka"], ["math", "Matematik"] ] as const).map(([tag, label]) => <button key={tag} onClick={() => { setShowGoals(false); setSelectedTag(tag); }} aria-current={!showGoals && selectedTag === tag ? "page" : undefined} className={`w-full rounded-lg px-3 py-2.5 text-left text-xs ${!showGoals && selectedTag === tag ? "border border-teal-500/20 bg-teal-500/10 font-semibold text-teal-200" : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"}`}>{label}</button>)}
          </nav>
          <ModuleGoalsSection moduleKey="tech" selected={showGoals} onSelect={() => setShowGoals(true)} />
          <div className="mt-4 space-y-2 border-t border-zinc-800 pt-4">
            <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">İlerleme</p>
            <div className="rounded-xl bg-zinc-950/70 p-3"><p className="text-[10px] text-zinc-500">Kodlama süresi</p><p className="mt-1 text-lg font-semibold text-zinc-100">{summary ? Math.round((summary.totalStudyMinutes / 60) * 10) / 10 : 0} <span className="text-xs font-normal text-zinc-500">saat</span></p></div>
            <div className="rounded-xl bg-zinc-950/70 p-3"><p className="text-[10px] text-zinc-500">Tamamlanan konu</p><p className="mt-1 text-lg font-semibold text-teal-300">{summary?.completedTopics || 0} / {summary?.totalTopics || 0}</p></div>
            <div className="grid grid-cols-2 gap-2"><div className="rounded-xl bg-zinc-950/70 p-3"><p className="text-[10px] text-zinc-500">Aşamalar</p><p className="mt-1 text-lg font-semibold text-zinc-100">{phases.length}</p></div><div className="rounded-xl bg-zinc-950/70 p-3"><p className="text-[10px] text-zinc-500">İlerleme</p><p className="mt-1 text-lg font-semibold text-zinc-100">%{summary?.overallProgressPercentage || 0}</p></div></div>
          </div>
        </aside>
        <section aria-label="Yazılım yol haritası" className="min-h-0 min-w-0 xl:overflow-y-auto">
      {showGoals ? <ModuleGoalsPanel moduleKey="tech" /> : <>
      {/* Aşamalar ve Konular Listesi */}
      {isLoading ? (
        <div className="text-center py-12 text-sm text-zinc-500">Yol haritası yükleniyor...</div>
      ) : (
        <div className="space-y-4">
          {phases.map((phase) => {
            const filteredTopics =
              selectedTag === "all"
                ? phase.topics
                : phase.topics.filter((t) => t.tag === selectedTag);

            if (selectedTag !== "all" && filteredTopics.length === 0) return null;

            const isAdding = activePhaseForAdd === phase.id;

            return (
              <div
                key={phase.id}
                className="bg-zinc-900/80 border border-zinc-800 rounded-xl overflow-hidden"
              >
                {/* Aşama Başlığı */}
                <div className="px-4 py-3 bg-zinc-800/40 border-b border-zinc-800 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-teal-400">{phase.phaseNumber}</span>
                      <h4 className="font-semibold text-sm text-white">{phase.title}</h4>
                    </div>
                    <p className="text-xs text-zinc-400 mt-0.5">{phase.subtitle}</p>
                  </div>

                  <button
                    onClick={() => {
                      setActivePhaseForAdd(isAdding ? null : phase.id);
                      setTopicTitleInput("");
                      setTopicTagInput("dev");
                    }}
                    className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-md transition-colors"
                    title="Konu Ekle"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Hızlı Konu Ekleme */}
                {isAdding && (
                  <div className="p-3 bg-zinc-950/50 border-b border-zinc-800 flex flex-wrap items-center gap-2">
                    <SharedInput
                      type="text"
                      placeholder="Yeni teknoloji/konu başlığı..."
                      value={topicTitleInput}
                      onChange={(e) => setTopicTitleInput(e.target.value)}
                      className="flex-1 min-w-[180px] bg-zinc-900 border border-zinc-700 px-3 py-1.5 rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-teal-500"
                      autoFocus
                    />
                    <SharedSelect
                      value={topicTagInput}
                      onChange={(e) => setTopicTagInput(e.target.value)}
                      className="bg-zinc-900 border border-zinc-700 px-2 py-1.5 rounded-lg text-xs text-white focus:outline-none"
                    >
                      <option value="dev">Mühendislik</option>
                      <option value="ai">Yapay Zeka</option>
                      <option value="math">Matematik</option>
                    </SharedSelect>
                    <button
                      disabled={!topicTitleInput.trim()}
                      onClick={() =>
                        addTopicMutation.mutate({
                          phaseId: phase.id,
                          title: topicTitleInput.trim(),
                          tag: topicTagInput,
                        })
                      }
                      className="px-3 py-1.5 bg-teal-600 hover:bg-teal-500 disabled:opacity-50 text-white font-semibold text-xs rounded-lg"
                    >
                      Ekle
                    </button>
                    <button
                      onClick={() => setActivePhaseForAdd(null)}
                      className="p-1.5 hover:bg-zinc-800 text-zinc-400 rounded-md"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Konular */}
                <div className="p-3 grid grid-cols-1 md:grid-cols-2 gap-2">
                  {filteredTopics.map((topic) => {
                    const isCompleted = topic.status === 3;
                    const isLearning = topic.status === 2;

                    return (
                      <div
                        key={topic.id}
                        className="group p-2.5 rounded-lg bg-zinc-950/40 border border-zinc-800/60 hover:border-zinc-700 flex items-center justify-between gap-3 transition-colors"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-zinc-200 truncate">
                              {topic.title}
                            </span>
                            <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-400 shrink-0 font-mono">
                              {topic.tag}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 mt-2">
                            {[
                              { s: 1, label: "Plan" },
                              { s: 2, label: "Öğreniliyor" },
                              { s: 3, label: "Bitti" },
                            ].map((st) => (
                              <button
                                key={st.s}
                                onClick={() =>
                                  updateStatusMutation.mutate({
                                    topicId: topic.id,
                                    status: st.s,
                                  })
                                }
                                className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors ${
                                  topic.status === st.s
                                    ? st.s === 3
                                      ? "bg-emerald-500/20 text-emerald-400 font-bold"
                                      : st.s === 2
                                      ? "bg-teal-500/20 text-teal-400 font-bold"
                                      : "bg-zinc-800 text-zinc-300 font-bold"
                                    : "text-zinc-500 hover:text-zinc-300"
                                }`}
                              >
                                {st.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() =>
                              setActiveSessionTopic({
                                topic,
                                phaseTitle: phase.title,
                              })
                            }
                            className="flex items-center gap-1 px-2.5 py-1 bg-teal-500/10 hover:bg-teal-600 text-teal-400 hover:text-white text-xs font-medium rounded-md transition-colors"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>Kodla</span>
                          </button>
                          <button
                            onClick={() => {
                              setEditingTopic({
                                phaseId: phase.id,
                                topicId: topic.id,
                                title: topic.title,
                                tag: topic.tag,
                              });
                              setTopicTitleInput(topic.title);
                              setTopicTagInput(topic.tag);
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded transition-opacity"
                            title="Düzenle"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                              onClick={async () => {
                                if (await confirmWithToast(`"${topic.title}" konusunu silmek istiyor musunuz?`)) {
                                deleteTopicMutation.mutate({
                                  phaseId: phase.id,
                                  topicId: topic.id,
                                });
                              }
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/10 text-zinc-500 hover:text-red-400 rounded transition-opacity"
                            title="Sil"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
      </>}

        </section>
      </div>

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

            <div className="space-y-3">
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Konu Başlığı</label>
                <SharedInput
                  type="text"
                  value={topicTitleInput}
                  onChange={(e) => setTopicTitleInput(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 px-3 py-2 rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-teal-500"
                  autoFocus
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1">Kategori / Etiket</label>
                <SharedSelect
                  value={topicTagInput}
                  onChange={(e) => setTopicTagInput(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 px-3 py-2 rounded-lg text-xs text-white focus:outline-none focus:border-teal-500"
                >
                  <option value="dev">Mühendislik</option>
                  <option value="ai">Yapay Zeka</option>
                  <option value="math">Matematik</option>
                </SharedSelect>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setEditingTopic(null)}
                className="px-3 py-1.5 text-xs text-zinc-400 hover:text-white rounded-lg"
              >
                İptal
              </button>
              <button
                disabled={!topicTitleInput.trim()}
                onClick={() => {
                  updateTopicMutation.mutate({
                    phaseId: editingTopic.phaseId,
                    topicId: editingTopic.topicId,
                    title: topicTitleInput.trim(),
                    tag: topicTagInput,
                  });
                }}
                className="px-4 py-1.5 bg-teal-600 hover:bg-teal-500 disabled:opacity-50 text-white font-semibold text-xs rounded-lg transition-colors"
              >
                Güncelle
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Canlı Kodlama Seansı Modalı */}
      {activeSessionTopic && (
        <TechStudyModal
          topicId={activeSessionTopic.topic.id}
          topicTitle={activeSessionTopic.topic.title}
          phaseTitle={activeSessionTopic.phaseTitle}
          onSaveSession={async (data) => {
            await recordSessionMutation.mutateAsync({
              topicId: activeSessionTopic.topic.id,
              topicTitle: activeSessionTopic.topic.title,
              durationMinutes: data.durationMinutes,
              notes: data.notes,
            });
          }}
          onClose={() => setActiveSessionTopic(null)}
        />
      )}
    </div>
  );
};
