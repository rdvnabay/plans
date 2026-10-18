import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, IslamTopicProgressDto, IslamNoteDto } from "@personalhub/api-client";
import {
  Moon,
  Sun,
  BookOpen,
  Clock,
  Play,
  RotateCw,
  Plus,
  Edit2,
  Trash2,
  X,
  FileText,
  CalendarCheck2,
  Compass,
  Sparkles
} from "lucide-react";
import { IslamStudyModal } from "./components/IslamStudyModal";
import { PrayerTracker } from "./components/PrayerTracker";
import { QuranReadingTracker } from "./components/QuranReadingTracker";
import { IslamDailyFlow } from "./components/IslamDailyFlow";
import { DhikrGoalTracker } from "./components/DhikrGoalTracker";
import { IslamKnowledgeMap } from "./components/IslamKnowledgeMap";
import { confirmWithToast } from "../../shared/confirmWithToast";
import { Input } from "@personalhub/ui";
import { ModuleGoalsPanel, ModuleGoalsSection } from "../../shared/goals/module-goals-section";

export const IslamModulePage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>("__daily");
  const [activeSessionTopic, setActiveSessionTopic] = useState<{
    topic: IslamTopicProgressDto;
    categoryName: string;
  } | null>(null);

  // Konu Ekleme / Düzenleme State
  const [activeCategoryForAdd, setActiveCategoryForAdd] = useState<string | null>(null);
  const [editingTopic, setEditingTopic] = useState<{
    categoryId: string;
    topicId: string;
    title: string;
  } | null>(null);
  const [topicTitleInput, setTopicTitleInput] = useState("");

  const queryClient = useQueryClient();

  const { data: summaryData, isLoading } = useQuery({
    queryKey: ["islam-summary"],
    queryFn: () => apiClient.getIslamSummary(),
  });

  const recordSessionMutation = useMutation({
    mutationFn: async (vars: {
      topicId: string;
      topicTitle: string;
      durationMinutes: number;
      notes?: string;
      referenceSource?: string;
    }) => {
      return apiClient.recordIslamSession(vars);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["islam-summary"] });
      setActiveSessionTopic(null);
    },
  });

  // Konu CRUD
  const addTopicMutation = useMutation({
    mutationFn: (vars: { categoryId: string; title: string }) =>
      apiClient.addIslamTopic(vars.categoryId, vars.title),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["islam-summary"] });
      setActiveCategoryForAdd(null);
      setTopicTitleInput("");
    },
  });

  const updateTopicMutation = useMutation({
    mutationFn: (vars: { categoryId: string; topicId: string; title: string }) =>
      apiClient.updateIslamTopic(vars.categoryId, vars.topicId, vars.title),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["islam-summary"] });
      setEditingTopic(null);
      setTopicTitleInput("");
    },
  });

  const deleteTopicMutation = useMutation({
    mutationFn: (vars: { categoryId: string; topicId: string }) =>
      apiClient.deleteIslamTopic(vars.categoryId, vars.topicId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["islam-summary"] });
    },
  });

  // Not Silme
  const deleteNoteMutation = useMutation({
    mutationFn: (noteId: string) => apiClient.deleteIslamNote(noteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["islam-summary"] });
    },
  });

  const summary = summaryData?.data;
  const categories = summary?.categories || [];
  const dueTopics = summary?.dueReviewTopics || [];
  const recentNotes = summary?.recentNotes || [];

  const selectedCurriculum = categories.find((category) => category.categoryId === selectedCategory);

  return (
    <div className="flex h-[calc(100dvh-7rem)] min-h-0 flex-col gap-3 overflow-hidden">
      {/* Üst Başlık & Kontroller */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <h2 className="text-xl font-semibold text-white tracking-tight flex items-center gap-2">
            <Moon className="w-5 h-5 text-pink-400" />
            İslami Gelişim & İlimler
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Temel İslami ilim dalları, mütalaa seansları, aralıklı tekrar ve not arşivi.
          </p>
        </div>

      </div>

      <div className="grid min-h-0 min-w-0 flex-1 gap-3 xl:grid-rows-[minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="flex min-h-0 flex-col rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3">
          <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Çalışma alanları</p>
          <nav aria-label="İslami gelişim bölümleri" className="mt-2 min-h-0 space-y-1 overflow-y-auto">
            <button onClick={() => setSelectedCategory("__daily")} aria-current={selectedCategory === "__daily" ? "page" : undefined} className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs ${selectedCategory === "__daily" ? "border border-emerald-500/20 bg-emerald-500/10 font-semibold text-emerald-200" : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"}`}><CalendarCheck2 className="h-4 w-4" />Günlük akış</button>
            <button onClick={() => setSelectedCategory("prayer")} aria-current={selectedCategory === "prayer" ? "page" : undefined} className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs ${selectedCategory === "prayer" ? "border border-emerald-500/20 bg-emerald-500/10 font-semibold text-emerald-200" : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"}`}><Moon className="h-4 w-4" />Namaz takibi</button>
            <button onClick={() => setSelectedCategory("quran-reading")} aria-current={selectedCategory === "quran-reading" ? "page" : undefined} className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs ${selectedCategory === "quran-reading" ? "border border-emerald-500/20 bg-emerald-500/10 font-semibold text-emerald-200" : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"}`}><BookOpen className="h-4 w-4" />Kur’an okuma takibi</button>
            <button onClick={() => setSelectedCategory("__dhikr")} aria-current={selectedCategory === "__dhikr" ? "page" : undefined} className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs ${selectedCategory === "__dhikr" ? "border border-emerald-500/20 bg-emerald-500/10 font-semibold text-emerald-200" : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"}`}><Sparkles className="h-4 w-4" />Zikir hedefleri</button>
            <p className="px-3 pb-1 pt-4 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">İlimler</p>
            <button onClick={() => setSelectedCategory("__map")} aria-current={selectedCategory === "__map" ? "page" : undefined} className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs ${selectedCategory === "__map" ? "border border-pink-500/20 bg-pink-500/10 font-semibold text-pink-200" : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"}`}><Compass className="h-4 w-4" />İlim haritası</button>
            {categories.map((category) => <button key={category.categoryId} onClick={() => setSelectedCategory(category.categoryId)} aria-current={selectedCategory === category.categoryId ? "page" : undefined} className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-xs ${selectedCategory === category.categoryId ? "border border-pink-500/20 bg-pink-500/10 font-semibold text-pink-200" : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"}`}><span className="truncate">{category.categoryName}</span><span className="text-[10px] text-zinc-500">{category.topics.length}</span></button>)}
          </nav>
          <ModuleGoalsSection moduleKey="islam" selected={selectedCategory === "__goals"} onSelect={() => setSelectedCategory("__goals")} />
          <div className="mt-4 space-y-2 border-t border-zinc-800 pt-4">
            <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">İlerleme</p>
            <div className="rounded-xl bg-zinc-950/70 p-3"><p className="text-[10px] text-zinc-500">Mütalaa süresi</p><p className="mt-1 text-lg font-semibold text-zinc-100">{summary ? Math.round((summary.totalMinutes / 60) * 10) / 10 : 0} <span className="text-xs font-normal text-zinc-500">saat</span></p></div>
            <div className="rounded-xl bg-zinc-950/70 p-3"><p className="text-[10px] text-zinc-500">Tekrar vakti gelen</p><p className="mt-1 text-lg font-semibold text-pink-300">{dueTopics.length} <span className="text-xs font-normal text-zinc-500">konu</span></p></div>
            <div className="grid grid-cols-2 gap-2"><div className="rounded-xl bg-zinc-950/70 p-3"><p className="text-[10px] text-zinc-500">Notlar</p><p className="mt-1 text-lg font-semibold text-zinc-100">{summary?.totalNotes || 0}</p></div><div className="rounded-xl bg-zinc-950/70 p-3"><p className="text-[10px] text-zinc-500">Seans</p><p className="mt-1 text-lg font-semibold text-zinc-100">{summary?.totalSessions || 0}</p></div></div>
          </div>
        </aside>
        <section aria-label="İslami gelişim içeriği" className="min-h-0 min-w-0 overflow-y-auto">
      {selectedCategory === "__goals" && <ModuleGoalsPanel moduleKey="islam" />}
      {selectedCategory === "__daily" && <IslamDailyFlow dueTopics={dueTopics} onPrayer={() => setSelectedCategory("prayer")} onQuran={() => setSelectedCategory("quran-reading")} onDhikr={() => setSelectedCategory("__dhikr")} onTopic={(topic) => { const category = categories.find((item) => item.categoryId === topic.categoryId); setSelectedCategory(topic.categoryId); setActiveSessionTopic({ topic, categoryName: category?.categoryName ?? "İlim çalışması" }); }} />}
      {selectedCategory === "__dhikr" && <DhikrGoalTracker />}
      {selectedCategory === "__map" && <IslamKnowledgeMap />}
      {selectedCategory === "prayer" ? <PrayerTracker /> : null}
      {selectedCategory === "quran-reading" ? <QuranReadingTracker /> : null}
      {/* İlim Kategorileri ve Konuları */}
      {selectedCategory !== "prayer" && selectedCategory !== "quran-reading" && selectedCategory !== "__goals" && selectedCategory !== "__daily" && selectedCategory !== "__dhikr" && selectedCategory !== "__map" && isLoading ? (
        <div className="text-center py-12 text-sm text-zinc-500">İlim müfredatı yükleniyor...</div>
      ) : selectedCategory !== "prayer" && selectedCategory !== "quran-reading" && selectedCategory !== "__goals" && selectedCategory !== "__daily" && selectedCategory !== "__dhikr" && selectedCategory !== "__map" && selectedCurriculum ? (
        <div className="grid grid-cols-1 gap-4">
          {[selectedCurriculum].map((cat) => {
            const isAdding = activeCategoryForAdd === cat.categoryId;

            return (
              <div
                key={cat.categoryId}
                className="bg-zinc-900/80 border border-zinc-800 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Başlık */}
                  <div className="px-4 py-3 bg-zinc-800/40 border-b border-zinc-800 flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-sm text-white">{cat.categoryName}</h4>
                      <span className="text-[11px] text-zinc-400">
                        {cat.topics.length} konu • {cat.totalMinutes} dk mütalaa
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        setActiveCategoryForAdd(isAdding ? null : cat.categoryId);
                        setTopicTitleInput("");
                      }}
                      className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-md transition-colors"
                      title="Konu Ekle"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Hızlı Konu Ekleme */}
                  {isAdding && (
                    <div className="p-3 bg-zinc-950/50 border-b border-zinc-800 flex items-center gap-2">
                      <Input
                        type="text"
                        placeholder="Yeni ilim konusu..."
                        value={topicTitleInput}
                        onChange={(e) => setTopicTitleInput(e.target.value)}
                        accent="pink"
                        controlSize="sm"
                        className="flex-1 rounded-lg border-zinc-700 bg-zinc-900 text-xs"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && topicTitleInput.trim()) {
                            addTopicMutation.mutate({
                              categoryId: cat.categoryId,
                              title: topicTitleInput.trim(),
                            });
                          }
                        }}
                      />
                      <button
                        disabled={!topicTitleInput.trim()}
                        onClick={() =>
                          addTopicMutation.mutate({
                            categoryId: cat.categoryId,
                            title: topicTitleInput.trim(),
                          })
                        }
                        className="px-3 py-1.5 bg-pink-600 hover:bg-pink-500 disabled:opacity-50 text-white font-semibold text-xs rounded-lg"
                      >
                        Ekle
                      </button>
                      <button
                        onClick={() => setActiveCategoryForAdd(null)}
                        className="p-1.5 hover:bg-zinc-800 text-zinc-400 rounded-md"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Konu Listesi */}
                  <div className="grid grid-cols-1 gap-2 p-3 md:grid-cols-2 2xl:grid-cols-3">
                    {cat.topics.length === 0 ? (
                      <div className="text-center py-4 text-xs text-zinc-600">Bu ilme henüz konu eklenmedi.</div>
                    ) : (
                      cat.topics.map((topic) => (
                        <div
                          key={topic.topicId}
                          className="group p-2.5 rounded-lg bg-zinc-950/40 border border-zinc-800/60 hover:border-zinc-700 flex items-center justify-between gap-3 transition-colors"
                        >
                          <div className="flex-1 min-w-0">
                            <span className="text-xs font-medium text-zinc-200 block truncate">
                              {topic.title}
                            </span>
                            <div className="flex items-center gap-2 mt-0.5 text-[10px] text-zinc-500">
                              <span>{topic.totalMinutes > 0 ? `${topic.totalMinutes} dk` : "Henüz çalışılmadı"}</span>
                              {topic.needsReview && (
                                <span className="text-pink-400 font-semibold">• Tekrar Vakti Geldi</span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() =>
                                setActiveSessionTopic({
                                  topic,
                                  categoryName: cat.categoryName,
                                })
                              }
                              className="flex items-center gap-1 px-2.5 py-1 bg-pink-500/10 hover:bg-pink-600 text-pink-400 hover:text-white text-xs font-medium rounded-md transition-colors"
                            >
                              <Play className="w-3 h-3 fill-current" />
                              <span>Mütalaa</span>
                            </button>
                            <button
                              onClick={() => {
                                setEditingTopic({
                                  categoryId: cat.categoryId,
                                  topicId: topic.topicId,
                                  title: topic.title,
                                });
                                setTopicTitleInput(topic.title);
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
                                    categoryId: cat.categoryId,
                                    topicId: topic.topicId,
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
                      ))
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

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

            <div>
              <label className="text-xs text-zinc-400 block mb-1">Konu Başlığı</label>
              <Input
                type="text"
                value={topicTitleInput}
                onChange={(e) => setTopicTitleInput(e.target.value)}
                accent="pink"
                controlSize="sm"
                className="rounded-lg bg-zinc-950 text-xs"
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
                disabled={!topicTitleInput.trim()}
                onClick={() => {
                  updateTopicMutation.mutate({
                    categoryId: editingTopic.categoryId,
                    topicId: editingTopic.topicId,
                    title: topicTitleInput.trim(),
                  });
                }}
                className="px-4 py-1.5 bg-pink-600 hover:bg-pink-500 disabled:opacity-50 text-white font-semibold text-xs rounded-lg transition-colors"
              >
                Güncelle
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Canlı Mütalaa Seansı Modalı */}
      {activeSessionTopic && (
        <IslamStudyModal
          topicId={activeSessionTopic.topic.topicId}
          topicTitle={activeSessionTopic.topic.title}
          categoryName={activeSessionTopic.categoryName}
          onSaveSession={async (data) => {
            await recordSessionMutation.mutateAsync({
              topicId: activeSessionTopic.topic.topicId,
              topicTitle: activeSessionTopic.topic.title,
              durationMinutes: data.durationMinutes,
              notes: data.notes,
              referenceSource: data.referenceSource,
            });
          }}
          onClose={() => setActiveSessionTopic(null)}
        />
      )}
    </div>
  );
};
