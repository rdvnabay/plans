import { Input as SharedInput } from "@personalhub/ui";
import React, { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, VocabularyCardDto } from "@personalhub/api-client";
import {
  Languages,
  Plus,
  Play,
  Flame,
  Trophy,
  Target,
  Volume2,
  Edit2,
  Trash2,
  Search
} from "lucide-react";
import { FlashcardReviewModal } from "./components/FlashcardReviewModal";
import { LanguageProfileModal } from "./components/LanguageProfileModal";
import { LanguageStudyTimer } from "./components/LanguageStudyTimer";
import { WordModal } from "./components/WordModal";
import { toast } from "sonner";
import { confirmWithToast } from "../../shared/confirmWithToast";
import { ModuleGoalsPanel, ModuleGoalsSection } from "../../shared/goals/module-goals-section";

export const LanguageModulePage: React.FC = () => {
  const [selectedLang, setSelectedLang] = useState<string>("en");
  const [showGoals, setShowGoals] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);
  const [wordModalState, setWordModalState] = useState<{
    isOpen: boolean;
    editingCard: VocabularyCardDto | null;
  }>({
    isOpen: false,
    editingCard: null,
  });

  const speakText = (text: string, langCode: string = "en") => {
    if (!("speechSynthesis" in window)) {
      toast.error("Tarayıcınız ses sentezini (Web Speech API) desteklemiyor.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langCode;
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  const queryClient = useQueryClient();

  const { data: profilesData, isLoading: isProfilesLoading } = useQuery({
    queryKey: ["language-profiles"],
    queryFn: () => apiClient.getLanguageProfiles(),
  });

  const { data: cardsData, isLoading: isCardsLoading } = useQuery({
    queryKey: ["language-cards", selectedLang],
    queryFn: () => apiClient.getLanguageCards(selectedLang),
    enabled: Boolean(profilesData?.data.some((profile) => profile.languageCode === selectedLang)),
  });

  const { data: studySessionsData } = useQuery({ queryKey: ["study-sessions"], queryFn: () => apiClient.getSessions() });
  const { data: userPreferencesData } = useQuery({ queryKey: ["user-preferences"], queryFn: () => apiClient.getUserPreferences().then((response) => response.data) });

  const profiles = profilesData?.data || [];
  const activeProfile = profiles.find((p) => p.languageCode === selectedLang) || profiles[0];
  const cards = cardsData?.data || [];
  const dueCards = cards.filter((c) => c.isDue);
  const allSessions = studySessionsData && "data" in studySessionsData ? studySessionsData.data : [];
  const timeZoneId = userPreferencesData?.timeZoneId ?? "Europe/Istanbul";
  const localDateKey = (value: Date | string) => {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone: timeZoneId, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(value));
    const date = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    return `${date.year}-${date.month}-${date.day}`;
  };
  const today = localDateKey(new Date());
  const languageSessions = allSessions.filter((session) => session.moduleType === "language" && session.subjectId === selectedLang);
  const todayMinutes = languageSessions.filter((session) => localDateKey(session.createdAt) === today).reduce((total, session) => total + session.durationMinutes, 0);
  const experiencePoints = languageSessions.reduce((total, session) => total + session.durationMinutes * 5, 0);
  const learnerLevel = Math.floor(experiencePoints / 250) + 1;
  const levelProgress = (experiencePoints % 250) / 2.5;
  const activeDays = new Set(languageSessions.map((session) => localDateKey(session.createdAt)));
  const streakStart = new Date(`${today}T12:00:00Z`);
  if (!activeDays.has(today)) streakStart.setUTCDate(streakStart.getUTCDate() - 1);
  let streak = 0;
  while (activeDays.has(streakStart.toISOString().slice(0, 10))) {
    streak += 1;
    streakStart.setUTCDate(streakStart.getUTCDate() - 1);
  }

  const filteredCards = cards.filter(
    (c) =>
      c.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.meaning.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const reviewMutation = useMutation({
    mutationFn: async ({ cardId, result }: { cardId: string; result: number }) => {
      return apiClient.reviewVocabularyCard(cardId, result);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["language-cards", selectedLang] });
      queryClient.invalidateQueries({ queryKey: ["language-profiles"] });
      toast.success("Kelime tekrarı kaydedildi!");
    },
    onError: () => toast.error("Tekrar kaydedilemedi."),
  });

  const createProfileMutation = useMutation({
    mutationFn: (profile: { languageCode: string; languageName: string; currentLevel: string; flag: string }) => apiClient.createLanguageProfile(profile),
    onSuccess: (response) => {
      setSelectedLang(response.data.languageCode);
      queryClient.setQueryData<{ data: typeof profiles }>(["language-profiles"], (current) => ({
        data: [...(current?.data ?? []), response.data],
      }));
      toast.success(`${response.data.languageName} öğrenme alanınıza eklendi.`);
    },
    onError: () => toast.error("Dil eklenemedi. Bilgileri kontrol edip yeniden deneyin."),
  });

  const recordStudySessionMutation = useMutation({
    mutationFn: ({ durationMinutes, activityType, notes }: { durationMinutes: number; activityType: string; notes?: string }) =>
      apiClient.recordLanguageSession(selectedLang, durationMinutes, activityType, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["study-sessions"] });
      queryClient.invalidateQueries({ queryKey: ["language-profiles"] });
      toast.success("Çalışma kaydedildi. XP ve günlük serin güncellendi.");
    },
    onError: () => toast.error("Çalışma kaydedilemedi."),
  });

  const saveWordMutation = useMutation({
    mutationFn: async (vars: {
      id?: string;
      languageCode: string;
      word: string;
      meaning: string;
      exampleSentence?: string;
      phonetic?: string;
    }) => {
      if (vars.id) {
        return apiClient.updateVocabularyCard(vars.id, {
          word: vars.word,
          meaning: vars.meaning,
          exampleSentence: vars.exampleSentence,
          phonetic: vars.phonetic,
        });
      } else {
        return apiClient.createVocabularyCard({
          languageCode: vars.languageCode,
          word: vars.word,
          meaning: vars.meaning,
          exampleSentence: vars.exampleSentence,
          phonetic: vars.phonetic,
        });
      }
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["language-cards", selectedLang] });
      queryClient.invalidateQueries({ queryKey: ["language-profiles"] });
      setWordModalState({ isOpen: false, editingCard: null });
      toast.success(vars.id ? "Kelime güncellendi." : "Yeni kelime eklendi.");
    },
    onError: () => toast.error("Kelime kaydedilemedi."),
  });

  const deleteCardMutation = useMutation({
    mutationFn: (cardId: string) => apiClient.deleteVocabularyCard(cardId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["language-cards", selectedLang] });
      queryClient.invalidateQueries({ queryKey: ["language-profiles"] });
      toast.success("Kelime silindi.");
    },
    onError: () => toast.error("Kelime silinemedi."),
  });

  useEffect(() => {
    const firstProfile = profiles[0];
    if (firstProfile && !profiles.some((profile) => profile.languageCode === selectedLang))
      setSelectedLang(firstProfile.languageCode);
  }, [profiles, selectedLang]);

  return (
    <div className="flex min-h-[calc(100dvh-7rem)] flex-col gap-3 xl:h-[calc(100dvh-7rem)] xl:min-h-0 xl:overflow-hidden">
      {/* Üst Başlık & Dil Seçimi */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <h2 className="text-xl font-semibold text-white tracking-tight flex items-center gap-2">
            <Languages className="w-5 h-5 text-purple-400" />
            Dil Öğrenme
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Farklı dillerde kelime kartları, aralıklı tekrar ve günlük küçük hedeflerle ilerleyin.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsLanguageModalOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
          >
            <Languages className="h-3.5 w-3.5" /><span>Dil ekle</span>
          </button>
          <button
            onClick={() => setWordModalState({ isOpen: true, editingCard: null })}
            disabled={!activeProfile}
            className="flex items-center gap-1.5 rounded-lg bg-purple-600 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Yeni Kelime</span>
          </button>
        </div>
      </div>

      <div className="grid min-h-0 min-w-0 flex-1 gap-3 xl:grid-rows-[minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3 xl:sticky xl:top-4">
          <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Öğrenme alanı</p>
          <nav aria-label="Dil seçimi" className="mt-2 space-y-1">
            {profiles.map((p) => (
              <button key={p.languageCode} onClick={() => { setShowGoals(false); setSelectedLang(p.languageCode); }} aria-current={!showGoals && selectedLang === p.languageCode ? "page" : undefined}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs transition-colors ${selectedLang === p.languageCode ? "border border-purple-500/20 bg-purple-500/10 font-semibold text-purple-200" : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"}`}>
                <span>{p.flag}</span><span>{p.languageName}</span><span className="ml-auto text-[10px] text-zinc-500">{p.totalWords}</span>
              </button>
            ))}
            {profiles.length === 0 && <p className="px-3 py-2 text-xs text-zinc-500">Dil profili bulunamadı.</p>}
          </nav>
          <ModuleGoalsSection moduleKey="language" selected={showGoals} onSelect={() => setShowGoals(open => !open)} />
          <div className="mt-4 space-y-2 border-t border-zinc-800 pt-4">
            <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Bu dilde ilerleme</p>
            <div className="rounded-xl bg-zinc-950/70 p-3"><div className="flex items-center justify-between"><p className="text-[10px] text-zinc-500">Günlük hedef</p><Target className="h-3.5 w-3.5 text-purple-300" /></div><p className="mt-1 text-lg font-semibold text-zinc-100">{todayMinutes}<span className="ml-1 text-xs font-normal text-zinc-500">/ 10 dk</span></p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-800"><div className="h-full rounded-full bg-purple-400" style={{ width: `${Math.min(100, todayMinutes * 10)}%` }} /></div></div>
            <div className="grid grid-cols-2 gap-2"><div className="rounded-xl bg-zinc-950/70 p-3"><p className="flex items-center gap-1 text-[10px] text-zinc-500"><Flame className="h-3 w-3 text-orange-300" />Günlük seri</p><p className="mt-1 text-lg font-semibold text-zinc-100">{streak} <span className="text-[10px] font-normal text-zinc-500">gün</span></p></div><div className="rounded-xl bg-zinc-950/70 p-3"><p className="flex items-center gap-1 text-[10px] text-zinc-500"><Trophy className="h-3 w-3 text-amber-300" />XP · Seviye {learnerLevel}</p><p className="mt-1 text-lg font-semibold text-zinc-100">{experiencePoints}</p><div className="mt-2 h-1 overflow-hidden rounded-full bg-zinc-800"><div className="h-full rounded-full bg-amber-400" style={{ width: `${levelProgress}%` }} /></div></div></div>
            <div className="rounded-xl bg-zinc-950/70 p-3"><div className="flex items-center justify-between"><p className="text-[10px] text-zinc-500">Kelime kartı</p><span className="text-[10px] text-purple-300">{dueCards.length} tekrar bekliyor</span></div><p className="mt-1 text-lg font-semibold text-zinc-100">{cards.length}</p></div>
            <button onClick={() => setIsReviewOpen(true)} disabled={cards.length === 0} className="w-full rounded-lg bg-purple-600 px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-purple-500 disabled:opacity-50">
              <span className="inline-flex items-center gap-1.5"><Play className="h-3.5 w-3.5 fill-current" />{dueCards.length > 0 ? `${dueCards.length} kelimeyi çalış` : "Kartlarla çalış"}</span>
            </button>
          </div>
        </aside>
        <section aria-label="Kelime havuzu" className="min-h-0 min-w-0 space-y-4 xl:overflow-y-auto">
      {showGoals ? <ModuleGoalsPanel moduleKey="language" /> : <>
      {isProfilesLoading ? <p role="status" className="py-12 text-center text-xs text-zinc-500">Dil alanları yükleniyor…</p> : !activeProfile ? <div className="rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/50 px-6 py-12 text-center"><Languages className="mx-auto h-8 w-8 text-purple-300" /><h3 className="mt-3 text-sm font-semibold text-zinc-100">Öğrenme alanınızı oluşturun</h3><p className="mx-auto mt-1 max-w-md text-xs leading-5 text-zinc-400">İngilizce, Japonca, Arapça veya öğrenmek istediğiniz başka bir dili ekleyin. Kelime kartları ve çalışma geçmişi her dil için ayrı tutulur.</p><button type="button" onClick={() => setIsLanguageModalOpen(true)} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-purple-600 px-4 text-xs font-semibold text-white hover:bg-purple-500"><Plus className="h-3.5 w-3.5" />İlk dili ekle</button></div> : <>
      <LanguageStudyTimer onComplete={async (activityType, durationMinutes) => {
        await recordStudySessionMutation.mutateAsync({ activityType, durationMinutes });
      }} />
      {/* Kelime arama */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
        <SharedInput
          type="text"
          placeholder="Kelime veya çevirisini ara..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-zinc-900/80 border border-zinc-800 rounded-lg pl-9 pr-3 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
        />
      </div>

      {/* Kelime Kartları Izgarası */}
      {isCardsLoading ? (
        <div className="text-center py-12 text-sm text-zinc-500">Kelimeler yükleniyor...</div>
      ) : filteredCards.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-zinc-800 rounded-xl text-zinc-500 text-sm">
          Kart bulunamadı. "Yeni Kelime" ile kart ekleyebilir veya aramanızı değiştirebilirsiniz.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-3">
          {filteredCards.map((card) => (
            <div
              key={card.id}
              className="group bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 rounded-xl p-3.5 flex flex-col justify-between transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-semibold text-sm text-white">{card.word}</h4>
                        <button
                          onClick={() => speakText(card.word, selectedLang)}
                          className="p-1 text-purple-400 hover:text-purple-300 hover:bg-purple-500/10 rounded transition-colors"
                          title="Telaffuz Et (Sesli Dinle)"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {card.phonetic && (
                        <span className="text-[11px] text-zinc-500 font-mono block">{card.phonetic}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => setWordModalState({ isOpen: true, editingCard: card })}
                      className="p-1 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded"
                      title="Düzenle"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={async () => {
                        if (await confirmWithToast(`"${card.word}" kartını silmek istiyor musunuz?`)) {
                          deleteCardMutation.mutate(card.id);
                        }
                      }}
                      className="p-1 hover:bg-red-500/10 text-zinc-500 hover:text-red-400 rounded"
                      title="Sil"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-purple-300 mt-2 font-medium">{card.meaning}</p>

                {card.exampleSentence && (
                  <p className="text-[11px] text-zinc-400 mt-2 italic bg-zinc-950/50 p-2 rounded border border-zinc-850">
                    "{card.exampleSentence}"
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2.5 mt-3 border-t border-zinc-800/60 text-[10px] text-zinc-500">
                <span>Tekrar: {card.repetitions} kez</span>
                <span className={card.isDue ? "text-purple-400 font-semibold" : ""}>
                  {card.isDue ? "Tekrar Zamanı Geldi" : `${card.intervalDays} gün aralık`}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
      </>}
      </>}
        </section>
      </div>

      {/* Kelime Ekleme / Düzenleme Modal */}
      {wordModalState.isOpen && (
        <WordModal
          languageCode={selectedLang}
          initialCard={wordModalState.editingCard}
          onSaveWord={async (data) => {
            await saveWordMutation.mutateAsync({
              id: wordModalState.editingCard?.id,
              ...data,
            });
          }}
          onClose={() => setWordModalState({ isOpen: false, editingCard: null })}
        />
      )}

      {isLanguageModalOpen && <LanguageProfileModal
        onSave={async (profile) => { await createProfileMutation.mutateAsync(profile); }}
        onClose={() => setIsLanguageModalOpen(false)}
      />}

      {/* SM-2 Kart Tekrar Modalı */}
      {isReviewOpen && cards.length > 0 && (
        <FlashcardReviewModal
          cards={dueCards.length > 0 ? dueCards : cards}
          languageCode={selectedLang}
          onReviewCard={async (cardId: string, score: number) => {
            await reviewMutation.mutateAsync({ cardId, result: score });
          }}
          onSessionComplete={async (reviewedCount, durationMinutes) => {
            await recordStudySessionMutation.mutateAsync({ activityType: "flashcards", durationMinutes, notes: `${reviewedCount} kelime kartı tekrar edildi.` });
          }}
          onClose={() => setIsReviewOpen(false)}
        />
      )}
    </div>
  );
};
