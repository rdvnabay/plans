import { Input as SharedInput, Select as SharedSelect } from "../../../shared/ui";
﻿import React, { useState } from "react";
import { X, BookPlus } from "lucide-react";

interface AddBookModalProps {
  onAddBook: (data: {
    title: string;
    author: string;
    category?: string;
    totalPages: number;
    status: number;
  }) => Promise<void>;
  onClose: () => void;
}

export const AddBookModal: React.FC<AddBookModalProps> = ({ onAddBook, onClose }) => {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("Kişisel Gelişim");
  const [totalPages, setTotalPages] = useState<number>(300);
  const [status, setStatus] = useState<number>(1); // 1: Planned, 2: Reading
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim() || totalPages <= 0) return;

    setIsSubmitting(true);
    try {
      await onAddBook({
        title,
        author,
        category,
        totalPages,
        status,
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
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-base">
            <BookPlus className="w-5 h-5" />
            <span>Yeni Kitap Ekle</span>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-zinc-400 block mb-1">
              Kitap Adı *
            </label>
            <SharedInput
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Örn: Atomik Alışkanlıklar"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-400 block mb-1">
              Yazar *
            </label>
            <SharedInput
              type="text"
              required
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Örn: James Clear"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-zinc-400 block mb-1">
                Kategori
              </label>
              <SharedInput
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Örn: Felsefe, Tarih"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-zinc-400 block mb-1">
                Sayfa Sayısı *
              </label>
              <SharedInput
                type="number"
                min="1"
                required
                value={totalPages}
                onChange={(e) => setTotalPages(parseInt(e.target.value, 10) || 1)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-400 block mb-1">
              Başlangıç Durumu
            </label>
            <SharedSelect
              value={status}
              onChange={(e) => setStatus(parseInt(e.target.value, 10))}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              <option value={1}>Planlandı (Okunacak)</option>
              <option value={2}>Şu Anda Okunuyor</option>
            </SharedSelect>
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
              className="flex-1 px-4 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all shadow-lg shadow-indigo-900/30"
            >
              {isSubmitting ? "Ekleniyor..." : "Kitabı Ekle"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
