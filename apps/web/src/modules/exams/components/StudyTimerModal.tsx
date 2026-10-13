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
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-5">
        {/* Başlık ve Mod Geçişi */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
          <div>
            <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">
              {subjectName}
            </span>
            <h3 className="text-base font-bold text-white mt-0.5">{topicName}</h3>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex bg-zinc-950 border border-zinc-800 p-0.5 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setEntryMode("manual");
                  setIsFinishing(true);
                  setIsActive(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  entryMode === "manual"
                    ? "bg-amber-500 text-zinc-950 font-semibold"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>Konu Çalışması</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEntryMode("timer");
                  setSeconds(0);
                  setIsFinishing(false);
                  setIsActive(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  entryMode === "timer"
                    ? "bg-amber-500 text-zinc-950 font-semibold"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <Timer className="w-3.5 h-3.5" />
                <span>Süreli Test</span>
              </button>
            </div>

            <button onClick={onCancel} className="p-1 text-zinc-400 hover:text-white rounded-lg">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Canlı Sayaç Görünümü */}
        {entryMode === "timer" && !isFinishing ? (
          <div className="text-center py-6 space-y-6">
            <div className="text-5xl font-mono font-bold tracking-tight text-white bg-zinc-950 border border-zinc-800 rounded-xl py-8">
              {formatTime(seconds)}
            </div>

            <p className="text-xs text-zinc-500">
              {seconds === 0 && !isActive ? "Sayaç hazır. Başlat düğmesine bastığınızda süre başlayacak." : "İhtiyaç duyduğunuzda sayacı duraklatıp devam ettirebilirsiniz."}
            </p>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsActive(!isActive)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 transition-all text-white"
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
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40 text-white transition-all shadow-md"
              >
                <Square className="w-3.5 h-3.5" />
                <span>Bitir & Net Hesapla</span>
              </button>
            </div>
          </div>
        ) : (
          /* Net Hesaplama & Sonuç Kayıt Formu */
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Konu çalışmasında süre isteğe bağlıdır. */}
            {entryMode === "manual" ? (
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3 space-y-3">
                <div>
                  <label className="text-xs font-medium text-zinc-300">Çalışma süresi</label>
                  <p className="mt-1 text-[11px] text-zinc-500">Konu anlatımı veya süresiz soru çözümü için süre tutmayı kapalı bırakabilirsiniz.</p>
                </div>
                <div className="flex gap-2">
                  {([
                    { id: "untimed", label: "Süre tutmadım" },
                    { id: "timed", label: "Süre gireceğim" },
                  ] as const).map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setManualDurationMode(option.id)}
                      className={`rounded-lg border px-3 py-2 text-xs transition-colors ${manualDurationMode === option.id ? "border-amber-500/40 bg-amber-500/10 text-amber-300" : "border-zinc-800 text-zinc-400 hover:text-zinc-200"}`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                {manualDurationMode === "timed" && (
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                      {[15, 30, 45, 60].map((mins) => (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => setManualMinutes(mins)}
                          className={`rounded border px-2 py-1 text-[10px] transition-colors ${manualMinutes === mins ? "border-amber-500/50 bg-amber-500/20 font-bold text-amber-300" : "border-zinc-800 text-zinc-400 hover:text-white"}`}
                        >
                          {mins} dk
                        </button>
                      ))}
                    </div>
                    <SharedInput
                      type="number"
                      min="1"
                      max="720"
                      value={manualMinutes === 0 ? "" : manualMinutes}
                      placeholder="Dakika"
                      onChange={(e) => setManualMinutes(e.target.value === "" ? 0 : parseInt(e.target.value, 10) || 0)}
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-white placeholder-zinc-600 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl flex items-center justify-between text-xs">
                <span className="text-zinc-400">Tamamlanan sayaç süresi</span>
                <span className="font-mono font-bold text-white text-sm">
                  {Math.max(1, Math.round(seconds / 60))} Dakika
                </span>
              </div>
            )}

            {/* Doğru - Yanlış - Boş Soru Girişleri */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-medium text-emerald-400 block mb-1">
                  Doğru (D)
                </label>
                <SharedInput
                  type="number"
                  min="0"
                  value={correctCount === 0 ? "" : correctCount}
                  placeholder="0"
                  onChange={(e) => setCorrectCount(e.target.value === "" ? 0 : parseInt(e.target.value, 10) || 0)}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-lg px-3 py-2 text-sm text-white font-mono placeholder-zinc-600"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-red-400 block mb-1">
                  Yanlış (Y)
                </label>
                <SharedInput
                  type="number"
                  min="0"
                  value={incorrectCount === 0 ? "" : incorrectCount}
                  placeholder="0"
                  onChange={(e) => setIncorrectCount(e.target.value === "" ? 0 : parseInt(e.target.value, 10) || 0)}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-500 rounded-lg px-3 py-2 text-sm text-white font-mono placeholder-zinc-600"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-zinc-400 block mb-1">
                  Boş (B)
                </label>
                <SharedInput
                  type="number"
                  min="0"
                  value={emptyCount === 0 ? "" : emptyCount}
                  placeholder="0"
                  onChange={(e) => setEmptyCount(e.target.value === "" ? 0 : parseInt(e.target.value, 10) || 0)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white font-mono placeholder-zinc-600"
                />
              </div>
            </div>

            {/* Canlı Net Hesaplama Göstergesi */}
            <div className="bg-zinc-950 border border-zinc-800/80 rounded-xl p-3.5 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-500 block">Hesaplanan Net</span>
                <div className="text-2xl font-bold font-mono text-amber-400 mt-0.5">
                  {netScore > 0 ? netScore : 0} <span className="text-xs font-normal text-zinc-500">Net</span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-zinc-500 block">Toplam Soru: {totalQuestions}</span>
                <span className="text-xs font-medium text-emerald-400 block mt-0.5">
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
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 resize-none"
              />
            </div>

            {/* Butonlar */}
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 px-4 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-white bg-zinc-800/60 hover:bg-zinc-800 transition-colors"
              >
                İptal
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 transition-colors shadow-md disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSubmitting ? "Kaydediliyor..." : "Çalışmayı Kaydet"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
