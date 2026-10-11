import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, VocabularyCardDto } from "@personalhub/api-client";
import {
  Languages,
  Plus,
  Play,
  RotateCw,
  Clock,
  Sparkles,
  BookMarked,
  Volume2,
  Edit2,
  Trash2,
  Search
} from "lucide-react";
import { FlashcardReviewModal } from "./components/FlashcardReviewModal";
import { WordModal } from "./components/WordModal";
import { toast } from "sonner";
import { confirmWithToast } from "../../shared/confirmWithToast";

export const LanguageModulePage: React.FC = () => {
  const [selectedLang, setSelectedLang] = useState<string>("en");
  const [searchTerm, setSearchTerm] = useState("");
  const [isReviewOpen, setIsReviewOpen] = useState(false);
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
    const langMap: Record<string, string> = {
      en: "en-US",
      de: "de-DE",
      es: "es-ES",
      fr: "fr-FR",
      ar: "ar-SA",
      tr: "tr-TR",
    };
    utterance.lang = langMap[langCode] || "en-US";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  const queryClient = useQueryClient();

  const { data: profilesData } = useQuery({
    queryKey: ["language-profiles"],
    queryFn: () => apiClient.getLanguageProfiles(),
  });

  const { data: cardsData, isLoading: isCardsLoading } = useQuery({
    queryKey: ["language-cards", selectedLang],
    queryFn: () => apiClient.getLanguageCards(selectedLang),
  });

  const profiles = profilesData?.data || [];
  const activeProfile = profiles.find((p) => p.languageCode === selectedLang) || profiles[0];
  const cards = cardsData?.data || [];
  const dueCards = cards.filter((c) => c.isDue);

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

  return (
    <div className="space-y-6">
      {/* Üst Başlık & Dil Seçimi */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <h2 className="text-xl font-semibold text-white tracking-tight flex items-center gap-2">
            <Languages className="w-5 h-5 text-purple-400" />
            Dil Öğrenme & Kelime Havuzu
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            SuperMemo-2 aralıklı tekrar algoritmasıyla kelimeleri kalıcı hafızanıza aktarın.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-zinc-900 border border-zinc-800 p-1 rounded-lg">
            {profiles.map((p) => (
              <button
                key={p.languageCode}
                onClick={() => setSelectedLang(p.languageCode)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  selectedLang === p.languageCode
                    ? "bg-purple-600 text-white shadow-sm"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <span>{p.flag}</span>
                <span>{p.languageName}</span>
              </button>
            ))}
          </div>

          <button
            onClick={() => setWordModalState({ isOpen: true, editingCard: null })}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-medium text-xs rounded-lg transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Yeni Kelime</span>
          </button>
        </div>
      </div>

      {/* Sade Metrikler & Tekrar Başlatma */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5">
            <BookMarked className="w-3.5 h-3.5 text-zinc-400" />
            Toplam Kelime
          </div>
          <div className="text-2xl font-bold text-white mt-1">
            {cards.length}
          </div>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5">
            <RotateCw className="w-3.5 h-3.5 text-purple-400" />
            Tekrar Bekleyen
          </div>
          <div className="text-2xl font-bold text-purple-400 mt-1">
            {dueCards.length}
          </div>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-zinc-400" />
            Çalışma Süresi
          </div>
          <div className="text-2xl font-bold text-white mt-1">
            {activeProfile?.totalStudyMinutes || 0} <span className="text-xs font-normal text-zinc-500">dk</span>
          </div>
        </div>

        <div className="bg-purple-950/20 border border-purple-500/30 rounded-xl p-4 flex flex-col justify-between">
          <div className="text-xs text-purple-300 font-medium">Flashcard Tekrarı</div>
          <button
            onClick={() => setIsReviewOpen(true)}
            disabled={cards.length === 0}
            className="mt-2 w-full py-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{dueCards.length > 0 ? `${dueCards.length} Kelimeyi Tekrar Et` : "Tümünü Çalış"}</span>
          </button>
        </div>
      </div>

      {/* Arama Çubuğu */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
        <input
          type="text"
          placeholder="Kelime veya Türkçe anlam ara..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-zinc-900/80 border border-zinc-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
        />
      </div>

      {/* Kelime Kartları Izgarası */}
      {isCardsLoading ? (
        <div className="text-center py-12 text-sm text-zinc-500">Kelimeler yükleniyor...</div>
      ) : filteredCards.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-zinc-800 rounded-xl text-zinc-500 text-sm">
          Kelime bulunamadı. "Yeni Kelime" butonuna tıklayarak ilk kartınızı ekleyebilirsiniz.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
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

      {/* SM-2 Kart Tekrar Modalı */}
      {isReviewOpen && cards.length > 0 && (
        <FlashcardReviewModal
          cards={dueCards.length > 0 ? dueCards : cards}
          onReviewCard={async (cardId: string, score: number) => {
            await reviewMutation.mutateAsync({ cardId, result: score });
          }}
          onClose={() => setIsReviewOpen(false)}
        />
      )}
    </div>
  );
};
