import { Input as SharedInput, TextArea as SharedTextArea } from "../../../shared/ui";
﻿import React, { useState, useEffect } from "react";
import { Play, Pause, Square, CheckCircle2, BookOpen, Quote } from "lucide-react";

interface IslamStudyModalProps {
  topicId: string;
  topicTitle: string;
  categoryName: string;
  onSaveSession: (data: {
    durationMinutes: number;
    notes?: string;
    referenceSource?: string;
  }) => Promise<void>;
  onClose: () => void;
}

export const IslamStudyModal: React.FC<IslamStudyModalProps> = ({
  topicTitle,
  categoryName,
  onSaveSession,
  onClose,
}) => {
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [isFinishing, setIsFinishing] = useState(false);
  const [referenceSource, setReferenceSource] = useState("");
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
        durationMinutes,
        referenceSource: referenceSource.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-6">
        <div>
          <span className="text-xs uppercase font-semibold text-pink-400 tracking-wider">
            {categoryName}
          </span>
          <h3 className="text-xl font-bold text-white mt-1">{topicTitle}</h3>
          <p className="text-xs text-zinc-500">
            İslami İlimler Çalışma & Mütalaa Seansı
          </p>
        </div>

        {!isFinishing ? (
          <div className="text-center py-6 space-y-6">
            <div className="text-6xl font-mono font-bold tracking-tight text-white bg-zinc-950 border border-zinc-800 rounded-2xl py-8">
              {formatTime(seconds)}
            </div>

            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setIsActive(!isActive)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-zinc-850 border border-zinc-800 hover:bg-zinc-800 transition-all text-zinc-200"
              >
                {isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isActive ? "Duraklat" : "Devam Et"}
              </button>

              <button
                type="button"
                onClick={handleFinishClick}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-pink-600 hover:bg-pink-500 text-white transition-all shadow-lg shadow-pink-900/30 font-bold"
              >
                <Square className="w-4 h-4" />
                Bitir & Not Al
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="text-xs text-zinc-500 hover:text-zinc-400 transition-colors"
            >
              Seansı İptal Et
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-center">
              <span className="text-xs text-zinc-500">Mütalaa Süresi</span>
              <div className="text-xl font-bold text-white font-mono">
                {Math.max(1, Math.round(seconds / 60))} Dakika
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-zinc-400 block mb-1">
                Kaynak / Ayet / Hadis / Eser Referansı (İsteğe bağlı)
              </label>
              <SharedInput
                type="text"
                value={referenceSource}
                onChange={(e) => setReferenceSource(e.target.value)}
                placeholder="Örn: Bakara 286, Riyâzu's-Salihîn Hadis No: 154"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-zinc-400 block mb-1">
                Çalışma Notu & Özet (İsteğe bağlı)
              </label>
              <SharedTextArea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Bu konuda ne öğrendin, amel edilecek hangi düsturlar öne çıktı?"
                rows={3}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-pink-500 resize-none"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsFinishing(false)}
                className="flex-1 px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-850 text-zinc-400 hover:bg-zinc-800"
              >
                Geri Dön
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-pink-600 hover:bg-pink-500 text-white transition-all font-bold"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isSubmitting ? "Kaydediliyor..." : "Seansı Kaydet"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
