import { Input as SharedInput, TextArea as SharedTextArea } from "../../../shared/ui";
﻿import React, { useState } from "react";
import { X, PlusCircle } from "lucide-react";

interface AddWordModalProps {
  languageCode: string;
  onAddWord: (data: {
    languageCode: string;
    word: string;
    meaning: string;
    exampleSentence?: string;
    phonetic?: string;
  }) => Promise<void>;
  onClose: () => void;
}

export const AddWordModal: React.FC<AddWordModalProps> = ({
  languageCode,
  onAddWord,
  onClose,
}) => {
  const [word, setWord] = useState("");
  const [meaning, setMeaning] = useState("");
  const [exampleSentence, setExampleSentence] = useState("");
  const [phonetic, setPhonetic] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!word.trim() || !meaning.trim()) return;

    setIsSubmitting(true);
    try {
      await onAddWord({
        languageCode,
        word,
        meaning,
        exampleSentence: exampleSentence.trim() || undefined,
        phonetic: phonetic.trim() || undefined,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-purple-400 font-bold text-base">
            <PlusCircle className="w-5 h-5" />
            <span>Yeni Kelime Kartı Ekle</span>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-white p-1">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-zinc-400 block mb-1">
              Kelime / Deyim *
            </label>
            <SharedInput
              type="text"
              required
              value={word}
              onChange={(e) => setWord(e.target.value)}
              placeholder="Örn: Ubiquitous"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-400 block mb-1">
              Anlamı / çevirisi *
            </label>
            <SharedInput
              type="text"
              required
              value={meaning}
              onChange={(e) => setMeaning(e.target.value)}
              placeholder="Örn: Her yerde bulunan, yaygın"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-400 block mb-1">
              Okunuş / Fonetik (İsteğe bağlı)
            </label>
            <SharedInput
              type="text"
              value={phonetic}
              onChange={(e) => setPhonetic(e.target.value)}
              placeholder="Örn: /juːˈbɪk.wə.təs/"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-400 block mb-1">
              Örnek Cümle (İsteğe bağlı)
            </label>
            <SharedTextArea
              value={exampleSentence}
              onChange={(e) => setExampleSentence(e.target.value)}
              placeholder="Örn: Smartphones have become ubiquitous in daily life."
              rows={2}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-purple-500 resize-none"
            />
          </div>

          <div className="flex gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl text-xs font-semibold bg-zinc-850 text-zinc-400 hover:bg-zinc-800"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-4 py-2.5 rounded-xl text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white font-bold transition-all shadow-lg shadow-purple-900/30"
            >
              {isSubmitting ? "Kaydediliyor..." : "Kelimeyi Ekle"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
