import React, { useState, useEffect } from "react";
import { Play, Pause, Square, CheckCircle2, Dumbbell, Flame, Navigation } from "lucide-react";

interface SportSessionModalProps {
  onSaveSession: (data: {
    branch: string;
    durationMinutes: number;
    distanceKm?: number;
    caloriesBurned?: number;
    notes?: string;
  }) => Promise<void>;
  onClose: () => void;
}

export const SportSessionModal: React.FC<SportSessionModalProps> = ({
  onSaveSession,
  onClose,
}) => {
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [isFinishing, setIsFinishing] = useState(false);
  const [branch, setBranch] = useState("Koşu");
  const [distanceKm, setDistanceKm] = useState<string>("");
  const [caloriesBurned, setCaloriesBurned] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive) {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else if (!isActive && interval) {
      clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive]);

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleFinishClick = () => {
    setIsActive(false);
    setIsFinishing(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const durationMinutes = Math.max(1, Math.round(seconds / 60));
    try {
      await onSaveSession({
        branch,
        durationMinutes,
        distanceKm: distanceKm ? parseFloat(distanceKm) : undefined,
        caloriesBurned: caloriesBurned ? parseInt(caloriesBurned, 10) : undefined,
        notes: notes.trim() || undefined,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#18181b] border border-[#2a2a30] rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-6">
        <div>
          <span className="text-xs uppercase font-semibold text-emerald-400 tracking-wider">
            Antrenman Seansı
          </span>
          <h3 className="text-xl font-bold text-white mt-1">Canlı Spor Takibi</h3>
          <p className="text-xs text-[#71717a]">
            Süre, mesafe, yakılan kalori ve kişisel rekor takibi.
          </p>
        </div>

        {!isFinishing ? (
          <div className="text-center py-6 space-y-6">
            <div className="mb-4">
              <label className="text-xs text-[#a1a1aa] block mb-1">Branş Seçimi</label>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="bg-[#0f0f10] border border-[#2a2a30] rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="Koşu">🏃 Koşu</option>
                <option value="Fitness">💪 Fitness / Ağırlık</option>
                <option value="Yüzme">🏊 Yüzme</option>
                <option value="Bisiklet">🚴 Bisiklet</option>
                <option value="Yoga">🧘 Yoga / Esneme</option>
                <option value="Dövüş Sanatları">🥋 Dövüş Sanatları</option>
                <option value="Basketbol">🏀 Basketbol</option>
                <option value="Futbol">⚽ Futbol</option>
              </select>
            </div>

            <div className="text-6xl font-mono font-bold tracking-tight text-white bg-[#0f0f10] border border-[#2a2a30] rounded-2xl py-8">
              {formatTime(seconds)}
            </div>

            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setIsActive(!isActive)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#1f1f23] border border-[#2a2a30] hover:bg-[#27272a] transition-all text-[#e4e4e7]"
              >
                {isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isActive ? "Duraklat" : "Devam Et"}
              </button>

              <button
                type="button"
                onClick={handleFinishClick}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-lg shadow-emerald-900/30 font-bold"
              >
                <Square className="w-4 h-4" />
                Bitir & Kaydet
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="text-xs text-[#71717a] hover:text-[#a1a1aa] transition-colors"
            >
              Seansı İptal Et
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="p-3 bg-[#0f0f10] border border-[#2a2a30] rounded-xl text-center">
              <span className="text-xs text-[#71717a]">Toplam Antrenman Süresi</span>
              <div className="text-xl font-bold text-white font-mono">
                {Math.max(1, Math.round(seconds / 60))} Dakika ({branch})
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[#a1a1aa] block mb-1">
                  Mesafe (km) (İsteğe bağlı)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={distanceKm}
                  onChange={(e) => setDistanceKm(e.target.value)}
                  placeholder="Örn: 5.4"
                  className="w-full bg-[#0f0f10] border border-[#2a2a30] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#a1a1aa] block mb-1">
                  Kalori (kcal) (İsteğe bağlı)
                </label>
                <input
                  type="number"
                  min="0"
                  value={caloriesBurned}
                  onChange={(e) => setCaloriesBurned(e.target.value)}
                  placeholder="Örn: 350"
                  className="w-full bg-[#0f0f10] border border-[#2a2a30] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#a1a1aa] block mb-1">
                Antrenman Notu (İsteğe bağlı)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Nasıl hissettin? Zorlandığın kısımlar veya başarıların..."
                rows={3}
                className="w-full bg-[#0f0f10] border border-[#2a2a30] rounded-lg p-3 text-xs text-white focus:outline-none focus:border-emerald-500 resize-none"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsFinishing(false)}
                className="flex-1 px-4 py-2 rounded-xl text-xs font-semibold bg-[#1f1f23] text-[#a1a1aa] hover:bg-[#27272a]"
              >
                Geri Dön
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-all font-bold"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isSubmitting ? "Kaydediliyor..." : "Antrenmanı Kaydet"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
