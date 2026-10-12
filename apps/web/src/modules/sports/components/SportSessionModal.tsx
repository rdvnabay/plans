import React, { useState } from "react";
import { CreateSportSessionPayload, SportSessionDto } from "@personalhub/api-client";
import { X, Dumbbell, Calendar, Clock, Flame, Navigation, FileText } from "lucide-react";
import { SportBranchIcon } from "./SportBranchIcon";

interface SportSessionModalProps {
  onSaveSession: (data: CreateSportSessionPayload) => Promise<void>;
  onClose: () => void;
  session?: SportSessionDto | null;
  initialDate?: string;
}

function toLocalDateInput(value?: string): string {
  const date = value ? new Date(value) : new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const BRANCHES = [
  { name: "Koşu" },
  { name: "Yürüyüş" },
  { name: "Fitness / Ağırlık" },
  { name: "İp Atlama" },
  { name: "Yüzme" },
  { name: "Bisiklet" },
  { name: "Yoga / Esneme" },
  { name: "Dövüş Sanatları" },
  { name: "Basketbol" },
  { name: "Futbol" },
];

export const SportSessionModal: React.FC<SportSessionModalProps> = ({
  onSaveSession,
  onClose,
  session,
  initialDate,
}) => {
  const [branch, setBranch] = useState(session?.branch ?? "Koşu");
  const [durationMinutes, setDurationMinutes] = useState<number>(session?.durationMinutes ?? 45);
  const [distanceKm, setDistanceKm] = useState<string>(session?.distanceKm?.toString() ?? "");
  const [caloriesBurned, setCaloriesBurned] = useState<string>(session?.caloriesBurned?.toString() ?? "");
  const [sessionDate, setSessionDate] = useState<string>(initialDate ?? toLocalDateInput(session?.sessionDate));
  const [notes, setNotes] = useState(session?.notes ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (durationMinutes <= 0) return;
    setIsSubmitting(true);
    try {
      await onSaveSession({
        branch,
        durationMinutes,
        distanceKm: distanceKm ? parseFloat(distanceKm) : undefined,
        caloriesBurned: caloriesBurned ? parseInt(caloriesBurned, 10) : undefined,
        notes: notes.trim() || undefined,
        // Use local noon so date-only input remains on the selected day across UTC conversion.
        sessionDate: sessionDate ? new Date(`${sessionDate}T12:00:00`).toISOString() : undefined,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative space-y-5">
        <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
          <div>
            <span className="text-[11px] uppercase font-semibold text-emerald-400 tracking-wider">
              {session ? "Antrenmanı Düzenle" : "Yeni Antrenman"}
            </span>
            <h3 className="text-lg font-bold text-white mt-0.5">{session ? "Antrenman bilgilerini güncelle" : "Antrenman bilgilerini gir"}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Branş Seçimi */}
          <div>
            <label className="text-[11px] font-medium text-zinc-400 block mb-1.5">
              Spor Branşı
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {BRANCHES.map((b) => {
                const isSelected = branch === b.name;
                return (
                  <button
                    type="button"
                    key={b.name}
                    onClick={() => setBranch(b.name)}
                    className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left transition-colors border ${
                      isSelected
                        ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400 font-semibold"
                        : "bg-zinc-800/40 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                    }`}
                  >
                    <span className="shrink-0"><SportBranchIcon branch={b.name} className="h-4 w-4" /></span>
                    <span className="truncate">{b.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tarih ve Süre (Doğrudan Dakika Girişi) */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-medium text-zinc-400 block mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-zinc-500" />
                Tarih
              </label>
              <input
                type="date"
                required
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
                className="w-full bg-zinc-800/80 border border-zinc-700/80 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-medium text-zinc-400 block mb-1 flex items-center gap-1">
                <Clock className="w-3 h-3 text-emerald-400" />
                Süre (Dakika)
              </label>
              <input
                type="number"
                min="1"
                max="600"
                required
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(parseInt(e.target.value, 10) || 0)}
                placeholder="Örn: 45"
                className="w-full bg-zinc-800/80 border border-zinc-700/80 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-semibold"
              />
            </div>
          </div>

          {/* Mesafe ve Kalori */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-medium text-zinc-400 block mb-1 flex items-center gap-1">
                <Navigation className="w-3 h-3 text-zinc-500" />
                Mesafe (km) <span className="text-zinc-600 font-normal">(İsteğe bağlı)</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={distanceKm}
                onChange={(e) => setDistanceKm(e.target.value)}
                placeholder="Örn: 5.2"
                className="w-full bg-zinc-800/80 border border-zinc-700/80 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-medium text-zinc-400 block mb-1 flex items-center gap-1">
                <Flame className="w-3 h-3 text-amber-500" />
                Yakılan Kalori (kcal) <span className="text-zinc-600 font-normal">(İsteğe bağlı)</span>
              </label>
              <input
                type="number"
                min="0"
                value={caloriesBurned}
                onChange={(e) => setCaloriesBurned(e.target.value)}
                placeholder="Örn: 350"
                className="w-full bg-zinc-800/80 border border-zinc-700/80 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Notlar */}
          <div>
            <label className="text-[11px] font-medium text-zinc-400 block mb-1 flex items-center gap-1">
              <FileText className="w-3 h-3 text-zinc-500" />
              Antrenman Notu <span className="text-zinc-600 font-normal">(İsteğe bağlı)</span>
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Antrenman yoğunluğu, setler veya parkur bilgisi..."
              rows={2}
              className="w-full bg-zinc-800/80 border border-zinc-700/80 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 resize-none"
            />
          </div>

          <div className="flex gap-2 pt-2 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 rounded-lg text-xs font-medium bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 transition-colors disabled:opacity-50"
            >
              {isSubmitting ? "Kaydediliyor..." : session ? "Değişiklikleri Kaydet" : "Antrenmanı Kaydet"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
