import React, { useState } from "react";
import { X, BookPlus, Edit3 } from "lucide-react";
import { BookDetailDto } from "@personalhub/api-client";

interface BookModalProps {
  initialBook?: BookDetailDto | null;
  onSaveBook: (data: {
    title: string;
    author: string;
    category?: string;
    totalPages: number;
    currentPage?: number;
    status: number;
  }) => Promise<void>;
  onClose: () => void;
}

export const BookModal: React.FC<BookModalProps> = ({
  initialBook,
  onSaveBook,
  onClose,
}) => {
  const [title, setTitle] = useState(initialBook?.title || "");
  const [author, setAuthor] = useState(initialBook?.author || "");
  const [category, setCategory] = useState(initialBook?.category || "Genel");
  const [totalPages, setTotalPages] = useState<number>(initialBook?.totalPages || 300);
  const [currentPage, setCurrentPage] = useState<number>(initialBook?.currentPage || 0);
  const [status, setStatus] = useState<number>(initialBook?.status || 1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim() || totalPages <= 0) return;

    setIsSubmitting(true);
    try {
      await onSaveBook({
        title,
        author,
        category,
        totalPages,
        currentPage,
        status,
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
          <div className="flex items-center gap-2 text-indigo-400 font-semibold text-sm">
            {initialBook ? <Edit3 className="w-4 h-4" /> : <BookPlus className="w-4 h-4" />}
            <span>{initialBook ? "Kitabı Düzenle" : "Yeni Kitap Ekle"}</span>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="text-xs text-zinc-400 block mb-1">Kitap Adı *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Örn: Atomik Alışkanlıklar"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs text-zinc-400 block mb-1">Yazar *</label>
            <input
              type="text"
              required
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Örn: James Clear"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Kategori</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Örn: Felsefe, Roman"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs text-zinc-400 block mb-1">Toplam Sayfa *</label>
              <input
                type="number"
                min="1"
                required
                value={totalPages}
                onChange={(e) => setTotalPages(parseInt(e.target.value, 10) || 1)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          {initialBook && (
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Mevcut Sayfa</label>
              <input
                type="number"
                min="0"
                max={totalPages}
                value={currentPage}
                onChange={(e) => setCurrentPage(parseInt(e.target.value, 10) || 0)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          )}

          <div>
            <label className="text-xs text-zinc-400 block mb-1">Durum</label>
            <select
              value={status}
              onChange={(e) => setStatus(parseInt(e.target.value, 10))}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
            >
              <option value={1}>Planlandı (Okunacak)</option>
              <option value={2}>Şu Anda Okunuyor</option>
              <option value={3}>Tamamlandı</option>
            </select>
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
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-lg transition-colors"
            >
              {isSubmitting ? "Kaydediliyor..." : "Kaydet"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
