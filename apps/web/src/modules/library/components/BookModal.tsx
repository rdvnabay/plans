import { Input as SharedInput } from "../../../shared/ui";
import React, { useState } from "react";
import { X, BookPlus, Edit3, Check, Bookmark, BookOpen, CheckCircle2, PauseCircle } from "lucide-react";
import { BookDetailDto } from "@personalhub/api-client";
import { parseBookCategories, serializeBookCategories } from "../categoryUtils";

interface BookModalProps {
  initialBook?: BookDetailDto | null;
  onSaveBook: (data: {
    title: string;
    author: string;
    category?: string;
    totalPages: number;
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
  const [categories, setCategories] = useState<string[]>(parseBookCategories(initialBook?.category));
  const [totalPages, setTotalPages] = useState<number>(
    initialBook?.totalPages || 300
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
        category: serializeBookCategories(categories),
        totalPages,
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
            <SharedInput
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
            <SharedInput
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
            <div className="mb-2 flex items-center justify-between gap-2">
              <label className="text-xs text-zinc-400">Kategoriler</label>
              <span className="text-[10px] text-zinc-500">Birden fazla seçebilirsiniz</span>
            </div>
            {categories.some((category) => !PRESET_CATEGORIES.includes(category)) && (
              <div className="mb-2 flex flex-wrap gap-2">
                {categories.filter((category) => !PRESET_CATEGORIES.includes(category)).map((category) => (
                  <button
                    key={category}
                    type="button"
                    aria-label={`${category} özel kategorisini kaldır`}
                    onClick={() => setCategories((selected) => selected.filter((item) => item !== category))}
                    className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/40 bg-indigo-600/20 px-2.5 py-1.5 text-xs text-indigo-200"
                  >
                    <Check className="h-3 w-3" />{category}<X className="h-3 w-3" />
                  </button>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {PRESET_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={categories.includes(cat)}
                  onClick={() => setCategories((selected) =>
                    selected.includes(cat) ? selected.filter((item) => item !== cat) : [...selected, cat]
                  )}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-full border transition-colors ${
                    categories.includes(cat)
                      ? "bg-indigo-600 border-indigo-500 text-white"
                      : "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white"
                  }`}
                >
                  {categories.includes(cat) && <Check className="h-3 w-3" />}
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Sayfa sayısı */}
          <div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Toplam Sayfa *</label>
              <SharedInput
                type="number"
                min="1"
                required
                value={totalPages}
                onChange={(e) => setTotalPages(parseInt(e.target.value, 10) || 1)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
              {initialBook && (
                <p className="mt-1.5 text-[10px] leading-relaxed text-zinc-500">
                  Günlük okuma ilerlemesini ve tarihçeyi kitap kartındaki “İlerleme ekle” seçeneğinden kaydedin.
                </p>
              )}
            </div>

          </div>

          {/* Durum */}
          <div>
            <div className="mb-2">
              <label className="text-xs text-zinc-300 font-medium">Okuma durumu</label>
              <p className="mt-0.5 text-[10px] text-zinc-500">Kitabın şu anki aşamasını seçin.</p>
            </div>
            <div role="group" aria-label="Kitabın okuma durumu" className="grid grid-cols-2 gap-2">
              {[
                { value: 1, label: "Okunacak", description: "Daha başlamadım", Icon: Bookmark, active: "border-zinc-500 bg-zinc-800/80 text-zinc-100", icon: "text-zinc-300" },
                { value: 2, label: "Okunuyor", description: "Şu an okuyorum", Icon: BookOpen, active: "border-indigo-400/60 bg-indigo-500/10 text-indigo-100", icon: "text-indigo-300" },
                { value: 3, label: "Tamamlandı", description: "Bitirdim", Icon: CheckCircle2, active: "border-emerald-400/60 bg-emerald-500/10 text-emerald-100", icon: "text-emerald-300" },
                { value: 4, label: "Ara verildi", description: "Şimdilik duraklattım", Icon: PauseCircle, active: "border-amber-400/60 bg-amber-500/10 text-amber-100", icon: "text-amber-300" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setStatus(opt.value)}
                  aria-pressed={status === opt.value}
                  className={`flex min-h-[68px] items-start gap-2.5 rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                    status === opt.value
                      ? opt.active
                      : "border-zinc-800 bg-zinc-950/50 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-800/50 hover:text-zinc-200"
                  }`}
                >
                  <opt.Icon className={`mt-0.5 h-4 w-4 shrink-0 ${status === opt.value ? opt.icon : "text-zinc-500"}`} />
                  <span className="min-w-0">
                    <span className="block text-xs font-medium">{opt.label}</span>
                    <span className="mt-1 block text-[10px] leading-tight text-zinc-500">{opt.description}</span>
                  </span>
                  {status === opt.value && <Check className="ml-auto mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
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
