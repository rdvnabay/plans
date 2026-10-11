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

const PRESET_CATEGORIES = [
  "Roman",
  "Kişisel Gelişim",
  "Tarih",
  "Felsefe",
  "Bilim",
  "Teknoloji",
  "Din & Maneviyat",
  "Biyografi",
  "Ekonomi",
  "Psikoloji",
  "Edebiyat",
  "Çocuk",
  "Akademik",
  "Genel",
];

export const BookModal: React.FC<BookModalProps> = ({
  initialBook,
  onSaveBook,
  onClose,
}) => {
  const [title, setTitle] = useState(initialBook?.title || "");
  const [author, setAuthor] = useState(initialBook?.author || "");
  const [category, setCategory] = useState(initialBook?.category || "");
  const [totalPages, setTotalPages] = useState<number>(
    initialBook?.totalPages || 300
  );
  const [currentPage, setCurrentPage] = useState<number>(
    initialBook?.currentPage || 0
  );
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
        category: category.trim() || undefined,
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
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Başlık */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800 sticky top-0 bg-zinc-900 z-10">
          <div className="flex items-center gap-2 text-indigo-400 font-semibold text-sm">
            {initialBook ? (
              <Edit3 className="w-4 h-4" />
            ) : (
              <BookPlus className="w-4 h-4" />
            )}
            <span>{initialBook ? "Kitabı Düzenle" : "Yeni Kitap Ekle"}</span>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Kitap Adı */}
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

          {/* Yazar */}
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

          {/* Kategori */}
          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Kategori</label>
            {/* Hazır seçenekler */}
            <div className="flex flex-wrap gap-1.5 mb-2">
              {PRESET_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() =>
                    setCategory((prev) => (prev === cat ? "" : cat))
                  }
                  className={`px-2.5 py-0.5 text-xs rounded-full border transition-colors ${
                    category === cat
                      ? "bg-indigo-600 border-indigo-500 text-white"
                      : "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            {/* Serbest giriş */}
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="veya özel kategori yaz..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Sayfa & Durum */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Toplam Sayfa *</label>
              <input
                type="number"
                min="1"
                required
                value={totalPages}
                onChange={(e) => setTotalPages(parseInt(e.target.value, 10) || 1)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            {initialBook && (
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Mevcut Sayfa</label>
                <input
                  type="number"
                  min="0"
                  max={totalPages}
                  value={currentPage}
                  onChange={(e) =>
                    setCurrentPage(parseInt(e.target.value, 10) || 0)
                  }
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>
            )}
          </div>

          {/* Durum */}
          <div>
            <label className="text-xs text-zinc-400 block mb-1">Durum</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: 1, label: "📋 Planlandı" },
                { value: 2, label: "📖 Okunuyor" },
                { value: 3, label: "✅ Tamamlandı" },
                { value: 4, label: "⏸️ Askıda" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setStatus(opt.value)}
                  className={`px-3 py-2 text-xs rounded-lg border text-left transition-colors ${
                    status === opt.value
                      ? "bg-indigo-600/20 border-indigo-500 text-indigo-300"
                      : "border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Butonlar */}
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-3 py-2 text-xs text-zinc-400 hover:text-white rounded-lg border border-zinc-800 hover:border-zinc-700 transition-colors"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium text-xs rounded-lg transition-colors"
            >
              {isSubmitting ? "Kaydediliyor..." : initialBook ? "Güncelle" : "Kitabı Ekle"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
