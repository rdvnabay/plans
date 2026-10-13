import React, { useRef, useState } from "react";
import { VocabularyCardDto } from "@personalhub/api-client";
import { X, RotateCw, Check, Brain, ArrowRight, Volume2 } from "lucide-react";

interface FlashcardReviewModalProps {
  cards: VocabularyCardDto[];
  onReviewCard: (cardId: string, result: number) => Promise<void>;
  onSessionComplete: (reviewedCount: number, durationMinutes: number) => Promise<void>;
  languageCode: string;
  onClose: () => void;
}

export const FlashcardReviewModal: React.FC<FlashcardReviewModalProps> = ({
  cards,
  onReviewCard,
  onSessionComplete,
  languageCode,
  onClose,
}) => {
  const [reviewCards] = useState(cards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);
  const sessionStartedAt = useRef(Date.now());
  const sessionSaved = useRef(false);

  const currentCard = reviewCards[currentIndex];
  const isFinished = currentIndex >= reviewCards.length;
  const isReversePrompt = currentIndex % 2 === 1;

  const handleRating = async (rating: number) => {
    if (!currentCard || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onReviewCard(currentCard.id, rating);
      setReviewedCount((count) => count + 1);
      setIsFlipped(false);
      setCurrentIndex((prev) => prev + 1);
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeSession = async () => {
    if (sessionSaved.current) return;
    sessionSaved.current = true;
    try {
      if (reviewedCount > 0) {
        const durationMinutes = Math.max(1, Math.ceil((Date.now() - sessionStartedAt.current) / 60_000));
        await onSessionComplete(reviewedCount, durationMinutes);
      }
    } catch {
      sessionSaved.current = false;
      return;
    }
    onClose();
  };

  if (isFinished || !currentCard) {
    return (
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-[#18181b] border border-[#2a2a30] rounded-2xl w-full max-w-md p-8 text-center space-y-5 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto text-2xl font-bold">
            🎉
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Harika İş Çıkardın!</h3>
            <p className="text-xs text-[#71717a] mt-1">
              Bu çalışma turundaki kelime kartlarını tamamladın. Tekrar aralığı verdiğin yanıtlara göre güncellendi.
            </p>
          </div>
          <button
            onClick={() => void closeSession()}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-900/30"
          >
            Modüle Dön
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#18181b] border border-[#2a2a30] rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-6 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-purple-400 font-bold text-sm">
            <Brain className="w-4 h-4" />
            <span>Spaced Repetition (SuperMemo-2)</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-[#71717a]">
              {currentIndex + 1} / {reviewCards.length}
            </span>
            <button onClick={() => void closeSession()} className="text-[#71717a] hover:text-white p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Kart Alanı (3D Flip Effect) */}
        <div
          onClick={() => setIsFlipped(!isFlipped)}
          className={`h-64 rounded-2xl border transition-all cursor-pointer p-8 flex flex-col justify-between select-none relative ${
            isFlipped
              ? "bg-gradient-to-br from-indigo-950/40 via-[#18181b] to-[#18181b] border-indigo-500/40"
              : "bg-[#0f0f10] border-[#2a2a30] hover:border-[#3f3f46]"
          }`}
        >
          <div className="flex items-center justify-between text-[11px] text-[#71717a]">
            <span>{isFlipped ? "Yanıt" : isReversePrompt ? "Çeviriden kelimeyi hatırla" : "Kelimeyi hatırla"}</span>
            <span className="flex items-center gap-1 text-purple-400 text-[10px]">
              <RotateCw className="w-3 h-3" />
              Çevirmek için dokun
            </span>
          </div>

          <div className="text-center space-y-2">
            {!isFlipped ? (
              <>
                <div className="flex items-center justify-center gap-2">
                    <div className="text-3xl font-extrabold text-white tracking-tight">
                    {isReversePrompt ? currentCard.meaning : currentCard.word}
                  </div>
                  {!isReversePrompt && <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if ("speechSynthesis" in window) {
                        window.speechSynthesis.cancel();
                        const utterance = new SpeechSynthesisUtterance(currentCard.word);
                        utterance.lang = languageCode;
                        utterance.rate = 0.9;
                        window.speechSynthesis.speak(utterance);
                      }
                    }}
                    className="p-1.5 text-purple-400 hover:text-purple-300 hover:bg-purple-500/10 rounded-lg transition-colors"
                    title="Sesli Dinle"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>}
                </div>
                {!isReversePrompt && currentCard.phonetic && (
                  <div className="text-xs font-mono text-indigo-400">
                    {currentCard.phonetic}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="text-2xl font-bold text-emerald-400">
                  {isReversePrompt ? currentCard.word : currentCard.meaning}
                </div>
                {currentCard.exampleSentence && (
                  <p className="text-xs text-[#a1a1aa] italic max-w-sm mx-auto mt-2">
                    "{currentCard.exampleSentence}"
                  </p>
                )}
              </>
            )}
          </div>

          <div className="text-[10px] text-[#71717a] text-center">
            {currentCard.repetitions > 0
              ? `Tekrar serisi: ${currentCard.repetitions} · Aralık: ${currentCard.intervalDays} gün`
              : "Yeni Kelime"}
          </div>
        </div>

        {/* Değerlendirme Butonları (SM-2 Puanlama) */}
        {isFlipped ? (
          <div className="grid grid-cols-4 gap-2 pt-2">
            <button
              onClick={() => handleRating(0)}
              disabled={isSubmitting}
              className="p-3 rounded-xl bg-red-950/30 border border-red-500/30 hover:bg-red-900/40 text-red-400 text-xs font-bold flex flex-col items-center gap-1 transition-all"
            >
              <span>Tekrar</span>
              <span className="text-[10px] font-normal text-[#71717a]">1 gün</span>
            </button>

            <button
              onClick={() => handleRating(2)}
              disabled={isSubmitting}
              className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 hover:bg-amber-900/40 text-amber-400 text-xs font-bold flex flex-col items-center gap-1 transition-all"
            >
              <span>Zor</span>
              <span className="text-[10px] font-normal text-[#71717a]">Kısa</span>
            </button>

            <button
              onClick={() => handleRating(4)}
              disabled={isSubmitting}
              className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-500/30 hover:bg-indigo-900/40 text-indigo-400 text-xs font-bold flex flex-col items-center gap-1 transition-all"
            >
              <span>İyi</span>
              <span className="text-[10px] font-normal text-[#71717a]">Normal</span>
            </button>

            <button
              onClick={() => handleRating(5)}
              disabled={isSubmitting}
              className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 hover:bg-emerald-900/40 text-emerald-400 text-xs font-bold flex flex-col items-center gap-1 transition-all"
            >
              <span>Kolay</span>
              <span className="text-[10px] font-normal text-[#71717a]">Uzun</span>
            </button>
          </div>
        ) : (
          <button
            onClick={() => setIsFlipped(true)}
            className="w-full py-3 rounded-xl bg-[#1f1f23] hover:bg-[#27272a] text-[#e4e4e7] text-xs font-bold transition-all border border-[#2a2a30] flex items-center justify-center gap-2"
          >
            <span>Cevabı Göster</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
