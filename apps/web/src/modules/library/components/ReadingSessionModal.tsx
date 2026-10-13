import { DateInput as SharedDateInput, Input as SharedInput, RangeInput as SharedRangeInput, TextArea as SharedTextArea } from "../../../shared/ui";
import React, { useState } from "react";
import { X, BookOpen, Calendar, CheckCircle2 } from "lucide-react";

interface ReadingSessionModalProps {
  bookId: string;
  bookTitle: string;
  currentPage: number;
  totalPages: number;
  initialDate?: string;
  onSaveSession: (data: {
    durationMinutes: number;
    newPage: number;
    startPage: number;
    endPage: number;
    notes: string;
    sessionDate: string;
  }) => Promise<void>;
  onCancel: () => void;
}

export const ReadingSessionModal: React.FC<ReadingSessionModalProps> = ({
  bookTitle,
  currentPage,
  totalPages,
  initialDate,
  onSaveSession,
  onCancel,
}) => {
  const [durationMinutes, setDurationMinutes] = useState<number>(30);
  const [newPage, setNewPage] = useState<number>(currentPage);
  const [notes, setNotes] = useState("");
  const [sessionDate, setSessionDate] = useState(() => initialDate ?? (() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  })());
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pagesRead = Math.max(0, newPage - currentPage);
  const progress = totalPages > 0 ? Math.round((newPage / totalPages) * 100) : 0;
  const readProgress = totalPages > 0 ? Math.min(100, (currentPage / totalPages) * 100) : 0;
  const selectedProgress = totalPages > 0 ? Math.min(100, (newPage / totalPages) * 100) : 0;
  const readingTrackStyle = {
    "--reading-track": `linear-gradient(to right, var(--range-read) 0%, var(--range-read) ${readProgress}%, var(--range-session) ${readProgress}%, var(--range-session) ${selectedProgress}%, var(--range-unread) ${selectedProgress}%, var(--range-unread) 100%)`,
  } as React.CSSProperties;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (durationMinutes <= 0) return;
    setIsSubmitting(true);
    try {
      await onSaveSession({
        durationMinutes,
        newPage,
        startPage: currentPage,
        endPage: newPage,
        notes,
        sessionDate: new Date(`${sessionDate}T12:00:00`).toISOString(),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const QUICK_DURATIONS = [15, 30, 45, 60, 90];

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-md shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
          <div className="flex items-center gap-2 text-indigo-400 font-semibold text-sm">
            <BookOpen className="w-4 h-4" />
            <span>Okuma Seansı Kaydet</span>
          </div>
          <button onClick={onCancel} className="text-zinc-500 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Kitap adı */}
          <p className="text-xs text-zinc-400">
            <span className="text-white font-medium">{bookTitle}</span>
            <span className="ml-1.5 text-zinc-500">
              · Sayfa {currentPage} / {totalPages}
            </span>
          </p>

          <label className="block text-xs text-zinc-400">
            <span className="mb-1 flex items-center gap-1"><Calendar className="h-3 w-3 text-zinc-500" />Okuma tarihi</span>
            <SharedDateInput required value={sessionDate} onChange={(event) => setSessionDate(event.target.value)} className="min-h-10 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500" />
          </label>

          {/* Süre */}
          <div>
            <label className="text-xs text-zinc-400 block mb-2">
              Okuma Süresi (dakika) *
            </label>
            {/* Hızlı seçim chip'leri */}
            <div className="flex gap-1.5 mb-2 flex-wrap">
              {QUICK_DURATIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDurationMinutes(d)}
                  className={`px-2.5 py-1 text-xs rounded-lg border transition-colors ${
                    durationMinutes === d
                      ? "bg-indigo-600 border-indigo-500 text-white"
                      : "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white"
                  }`}
                >
                  {d} dk
                </button>
              ))}
            </div>
            <SharedInput
              type="number"
              min="1"
              max="600"
              required
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(parseInt(e.target.value, 10) || 1)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>

          {/* Başlangıç sayfası kitap ilerlemesinden gelir; seans sonu kaydırıcıyla seçilir. */}
          <section aria-labelledby="reading-page-range-title" className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-950/50 p-3.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 id="reading-page-range-title" className="text-xs font-semibold text-zinc-200">Okuma aralığı</h3>
                <p className="mt-1 text-[10px] text-zinc-500">Kitabın başından seçtiğiniz son sayfaya kadar olan ilerleme.</p>
              </div>
              <span className="shrink-0 rounded-md bg-indigo-500/10 px-2 py-1 text-[10px] font-medium tabular-nums text-indigo-300">{pagesRead} sayfa</span>
            </div>

            <div className="flex items-center justify-between gap-3 text-[10px] text-zinc-500">
              <span>0 <span className="ml-1 text-emerald-300">· Okunmuş {currentPage}</span></span>
              <span>Kitap sonu <strong className="ml-1 font-mono text-zinc-200">{totalPages}</strong></span>
            </div>
            <SharedRangeInput
              aria-label="Ulaşılan son sayfa"
              aria-valuetext={`Sayfa ${newPage}, ${totalPages} sayfanın ${progress} yüzde tamamı`}
              min={0}
              max={totalPages}
              step={1}
              value={newPage}
              disabled={currentPage >= totalPages}
              onChange={(event) => setNewPage(Math.min(totalPages, Math.max(currentPage, Number(event.target.value))))}
              accent="indigo"
              className="reading-progress-range"
              style={readingTrackStyle}
            />

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-2">
                <span className="block text-[10px] text-zinc-500">Mevcut sayfa</span>
                <span className="mt-1 block font-mono text-sm font-semibold tabular-nums text-zinc-100">{currentPage}</span>
              </div>
              <label className="rounded-lg border border-indigo-500/30 bg-indigo-500/5 px-3 py-2 text-[10px] text-indigo-200">
                <span className="block">Son sayfa</span>
                <SharedInput
                  aria-label="Seans sonunda ulaşılan sayfa"
                  type="number"
                  min={currentPage}
                  max={totalPages}
                  value={newPage}
                  disabled={currentPage >= totalPages}
                  onChange={(event) => setNewPage(Math.min(totalPages, Math.max(currentPage, Number(event.target.value) || currentPage)))}
                  accent="indigo"
                  controlSize="sm"
                  className="mt-1 h-8 min-h-0 border-indigo-500/20 bg-zinc-950/80 font-mono text-sm font-semibold tabular-nums"
                />
              </label>
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-zinc-500">
                <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-emerald-400" />Önceden okunan {currentPage} sayfa</span>
                <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-indigo-400" />Bu seans {pagesRead} sayfa</span>
                <span className="ml-auto">Toplam %{progress}</span>
              </div>
            </div>
          </section>

          {/* Not/Alıntı */}
          <div>
            <label className="text-xs text-zinc-400 block mb-1">
              Alıntı veya Not <span className="text-zinc-600">(isteğe bağlı)</span>
            </label>
            <SharedTextArea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Bu bölümde altını çizdiğin bir cümle, fikir veya soru..."
              rows={3}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>

          {/* Butonlar */}
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-3 py-2 text-xs text-zinc-400 hover:text-white rounded-lg border border-zinc-800 hover:border-zinc-700 transition-colors"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={isSubmitting || durationMinutes <= 0}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium text-xs rounded-lg transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {isSubmitting ? "Kaydediliyor..." : "Seansı Kaydet"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
