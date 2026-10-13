import { Input as SharedInput, TextArea as SharedTextArea } from "../../../shared/ui";
import React, { useState, useEffect } from "react";
import { Play, Pause, Square, CheckCircle2, Calculator, Timer, X } from "lucide-react";
import { toast } from "sonner";

interface StudyTimerProps {
  topicId: string;
  topicName: string;
  subjectName: string;
  examType?: string;
  onSaveSession: (data: {
    durationMinutes: number;
    correctCount: number;
    incorrectCount: number;
    emptyCount: number;
    totalCount: number;
    notes: string;
  }) => Promise<void>;
  onCancel: () => void;
}

export const StudyTimerModal: React.FC<StudyTimerProps> = ({
  topicId: _topicId,
  topicName,
  subjectName,
  examType = "tyt",
  onSaveSession,
  onCancel,
}) => {
  // Mode: "timer" (canlı sayaç) veya "manual" (doğrudan net ve soru girişi)
  const [entryMode, setEntryMode] = useState<"timer" | "manual">("manual");
  const [seconds, setSeconds] = useState(0);
  const [manualMinutes, setManualMinutes] = useState<number>(0);
  const [manualDurationMode, setManualDurationMode] = useState<"untimed" | "timed">("untimed");
  const [isActive, setIsActive] = useState(false);
  const [isFinishing, setIsFinishing] = useState(true); // Default direct form view for quick input
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [incorrectCount, setIncorrectCount] = useState<number>(0);
  const [emptyCount, setEmptyCount] = useState<number>(0);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && entryMode === "timer") {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else if (!isActive && interval) {
      clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, entryMode]);

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const totalQuestions = correctCount + incorrectCount + emptyCount;
  // Net = Doğru - (Yanlış / wrongRatio) (LGS için 3, TYT/AYT/KPSS için 4)
  const wrongRatio = examType === "lgs" ? 3.0 : 4.0;
  const netScore = Math.round((correctCount - (incorrectCount / wrongRatio)) * 100) / 100;
  const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const durationMinutes = entryMode === "timer"
      ? Math.max(1, Math.round(seconds / 60))
      : manualDurationMode === "timed" ? manualMinutes : 0;

    if (entryMode === "manual" && manualDurationMode === "timed" && durationMinutes <= 0) {
      toast.error("Çalışma süresini dakika olarak girin.");
      setIsSubmitting(false);
      return;
    }

    try {
      await onSaveSession({
        durationMinutes,
        correctCount,
        incorrectCount,
        emptyCount,
        totalCount: totalQuestions,
        notes,
      });
    } catch (err) {
      console.error("Failed to save study session:", err);
      toast.error("Çalışma kaydedilirken bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6">
      <div role="dialog" aria-modal="true" aria-labelledby="study-session-title" className="flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-zinc-700 bg-zinc-950 shadow-2xl">
        {/* Başlık ve Mod Geçişi */}
        <div className="shrink-0 border-b border-zinc-800 px-5 py-4 sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-400">
                {examType.toUpperCase()} · ÇALIŞMA KAYDI
              </span>
              <h3 id="study-session-title" className="mt-1 text-base font-semibold text-zinc-100">Çalışma oturumu</h3>
              <p className="mt-0.5 truncate text-xs text-zinc-400">{subjectName} <span className="text-zinc-600">·</span> {topicName}</p>
            </div>
            <button type="button" onClick={onCancel} aria-label="Çalışma kaydını kapat" className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>

        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
        <div role="group" aria-label="Çalışma türünü seçin" className="mb-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            aria-pressed={entryMode === "manual"}
            onClick={() => {
              setEntryMode("manual");
              setIsFinishing(true);
              setIsActive(false);
            }}
            className={`rounded-xl border p-3 text-left transition-colors ${entryMode === "manual" ? "border-amber-400/50 bg-amber-400/10" : "border-zinc-800 bg-zinc-900/40 hover:border-zinc-700 hover:bg-zinc-900"}`}
          >
            <span className={`flex items-center gap-2 text-xs font-semibold ${entryMode === "manual" ? "text-amber-200" : "text-zinc-200"}`}><Calculator className="h-4 w-4" />Konu çalışması</span>
            <span className="mt-1.5 block pl-6 text-[11px] leading-relaxed text-zinc-500">Süre tutmadan ilerle; doğru, yanlış ve boş sayılarını gir.</span>
          </button>
          <button
            type="button"
            aria-pressed={entryMode === "timer"}
            onClick={() => {
              setEntryMode("timer");
              setSeconds(0);
              setIsFinishing(false);
              setIsActive(false);
            }}
            className={`rounded-xl border p-3 text-left transition-colors ${entryMode === "timer" ? "border-amber-400/50 bg-amber-400/10" : "border-zinc-800 bg-zinc-900/40 hover:border-zinc-700 hover:bg-zinc-900"}`}
          >
            <span className={`flex items-center gap-2 text-xs font-semibold ${entryMode === "timer" ? "text-amber-200" : "text-zinc-200"}`}><Timer className="h-4 w-4" />Süreli test</span>
            <span className="mt-1.5 block pl-6 text-[11px] leading-relaxed text-zinc-500">Kronometreyi başlat; test bitince sonuçları kaydet.</span>
          </button>
        </div>
        {/* Canlı Sayaç Görünümü */}
        {entryMode === "timer" && !isFinishing ? (
          <div className="space-y-5 py-2 text-center">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 py-8 font-mono text-5xl font-semibold tracking-tight text-zinc-100">
              {formatTime(seconds)}
            </div>

            <p className="text-xs text-zinc-500">
              {seconds === 0 && !isActive ? "Sayaç hazır. Başlat düğmesine bastığınızda süre başlayacak." : "İhtiyaç duyduğunuzda sayacı duraklatıp devam ettirebilirsiniz."}
            </p>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsActive(!isActive)}
                className="flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-xs font-semibold text-zinc-100 transition-colors hover:bg-zinc-700"
              >
                {isActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isActive ? "Duraklat" : seconds === 0 ? "Başlat" : "Devam Et"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsActive(false);
                  setIsFinishing(true);
                }}
                disabled={seconds === 0}
                className="flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-semibold text-zinc-950 shadow-sm transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Square className="w-3.5 h-3.5" />
                <span>Bitir & Net Hesapla</span>
              </button>
            </div>
          </div>
        ) : (
          /* Net Hesaplama & Sonuç Kayıt Formu */
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Konu çalışmasında süre isteğe bağlıdır. */}
            {entryMode === "manual" ? (
              <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
                <div>
                  <label className="text-xs font-medium text-zinc-300">Çalışma süresi</label>
              <p className="mt-1 text-[11px] text-zinc-500">Süre bilgisi eklemek isteğe bağlıdır.</p>
                </div>
                <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-300">
                  <input
                    type="checkbox"
                    checked={manualDurationMode === "timed"}
                    onChange={(event) => setManualDurationMode(event.target.checked ? "timed" : "untimed")}
                    className="h-4 w-4 accent-amber-400"
                  />
                  Süreyi de kaydet
                </label>
                {manualDurationMode === "timed" && (
                  <div>
                    <SharedInput
                      type="number"
                      min="1"
                      max="720"
                      aria-label="Çalışma süresi dakika"
                      value={manualMinutes === 0 ? "" : manualMinutes}
                      placeholder="Dakika cinsinden süre"
                      onChange={(e) => setManualMinutes(e.target.value === "" ? 0 : parseInt(e.target.value, 10) || 0)}
                      className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 font-mono text-sm text-zinc-100 placeholder-zinc-600 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/10"
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 text-xs">
                <span className="text-zinc-400">Tamamlanan sayaç süresi</span>
                <span className="font-mono font-bold text-white text-sm">
                  {Math.max(1, Math.round(seconds / 60))} Dakika
                </span>
              </div>
            )}

            {/* Doğru - Yanlış - Boş Soru Girişleri */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-emerald-300">
                  Doğru (D)
                </label>
                <SharedInput
                  type="number"
                  min="0"
                  value={correctCount === 0 ? "" : correctCount}
                  placeholder="0"
                  onChange={(e) => setCorrectCount(e.target.value === "" ? 0 : parseInt(e.target.value, 10) || 0)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 font-mono text-sm text-zinc-100 placeholder-zinc-600 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/10"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-rose-300">
                  Yanlış (Y)
                </label>
                <SharedInput
                  type="number"
                  min="0"
                  value={incorrectCount === 0 ? "" : incorrectCount}
                  placeholder="0"
                  onChange={(e) => setIncorrectCount(e.target.value === "" ? 0 : parseInt(e.target.value, 10) || 0)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 font-mono text-sm text-zinc-100 placeholder-zinc-600 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/10"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-300">
                  Boş (B)
                </label>
                <SharedInput
                  type="number"
                  min="0"
                  value={emptyCount === 0 ? "" : emptyCount}
                  placeholder="0"
                  onChange={(e) => setEmptyCount(e.target.value === "" ? 0 : parseInt(e.target.value, 10) || 0)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 font-mono text-sm text-zinc-100 placeholder-zinc-600 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/10"
                />
              </div>
            </div>

            {/* Canlı Net Hesaplama Göstergesi */}
            <div className="flex items-center justify-between gap-4 rounded-xl border border-amber-400/20 bg-amber-400/[0.04] p-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-500 block">Hesaplanan Net</span>
                <div className="mt-0.5 font-mono text-2xl font-semibold text-amber-200">
                  {netScore} <span className="text-xs font-normal text-zinc-500">net</span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-zinc-500 block">Toplam Soru: {totalQuestions}</span>
                  <span className="mt-0.5 block text-xs font-medium text-zinc-300">
                  %{accuracy} Başarı
                </span>
                <span className="text-[9px] text-zinc-500 block">
                  Formül: {examType === "lgs" ? "D - (Y / 3)" : "D - (Y / 4)"}
                </span>
              </div>
            </div>

            {/* Seans Notu */}
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Çalışma / Test Notu (İsteğe bağlı)</label>
              <SharedTextArea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Yanlış yapılan soruların nedenleri, dikkat edilecek püf noktalar..."
                rows={2}
                className="w-full resize-none rounded-lg border border-zinc-700 bg-zinc-950 p-3 text-sm text-zinc-100 placeholder-zinc-600 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/10"
              />
            </div>

            {/* Butonlar */}
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 rounded-xl border border-zinc-700 px-4 py-2.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
              >
                İptal
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-semibold text-zinc-950 shadow-sm transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSubmitting ? "Kaydediliyor..." : "Çalışmayı Kaydet"}</span>
              </button>
            </div>
          </form>
        )}
        </div>
      </div>
    </div>
  );
};
