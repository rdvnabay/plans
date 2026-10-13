import { Input as SharedInput, TextArea as SharedTextArea } from "../../../shared/ui";
import React, { useState } from "react";
import { X, PlusCircle, Edit3 } from "lucide-react";
import { VocabularyCardDto } from "@personalhub/api-client";

interface WordModalProps {
  languageCode: string;
  initialCard?: VocabularyCardDto | null;
  onSaveWord: (data: {
    languageCode: string;
    word: string;
    meaning: string;
    exampleSentence?: string;
    phonetic?: string;
  }) => Promise<void>;
  onClose: () => void;
}

export const WordModal: React.FC<WordModalProps> = ({
  languageCode,
  initialCard,
  onSaveWord,
  onClose,
}) => {
  const [word, setWord] = useState(initialCard?.word || "");
  const [meaning, setMeaning] = useState(initialCard?.meaning || "");
  const [exampleSentence, setExampleSentence] = useState(initialCard?.exampleSentence || "");
  const [phonetic, setPhonetic] = useState(initialCard?.phonetic || "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!word.trim() || !meaning.trim()) return;

    setIsSubmitting(true);
    try {
      await onSaveWord({
        languageCode,
        word: word.trim(),
        meaning: meaning.trim(),
        exampleSentence: exampleSentence.trim() || undefined,
        phonetic: phonetic.trim() || undefined,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-md p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-purple-400 font-semibold text-sm">
            {initialCard ? <Edit3 className="w-4 h-4" /> : <PlusCircle className="w-4 h-4" />}
            <span>{initialCard ? "Kelimeyi Düzenle" : "Yeni Kelime Kartı Ekle"}</span>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="text-xs text-zinc-400 block mb-1">Kelime / Deyim *</label>
            <SharedInput
              type="text"
              required
              value={word}
              onChange={(e) => setWord(e.target.value)}
              placeholder="Örn: Ubiquitous"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
              autoFocus
            />
          </div>

          <div>
            <label className="text-xs text-zinc-400 block mb-1">Anlamı / çevirisi *</label>
            <SharedInput
              type="text"
              required
              value={meaning}
              onChange={(e) => setMeaning(e.target.value)}
              placeholder="Kelimenin Türkçe karşılığı"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="text-xs text-zinc-400 block mb-1">Okunuş / Fonetik (İsteğe bağlı)</label>
            <SharedInput
              type="text"
              value={phonetic}
              onChange={(e) => setPhonetic(e.target.value)}
              placeholder="Örn: /juːˈbɪk.wə.təs/"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500 font-mono"
            />
          </div>

          <div>
            <label className="text-xs text-zinc-400 block mb-1">Örnek cümle (öğrenilen dilde)</label>
            <SharedTextArea
              value={exampleSentence}
              onChange={(e) => setExampleSentence(e.target.value)}
              placeholder="Örn: The phrase is ubiquitous in literature."
              rows={2}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500 resize-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs text-zinc-400 hover:text-white rounded-lg"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-medium text-xs rounded-lg transition-colors"
            >
              {isSubmitting ? "Kaydediliyor..." : "Kaydet"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
