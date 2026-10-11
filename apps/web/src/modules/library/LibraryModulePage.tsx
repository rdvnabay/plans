import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, BookDetailDto } from "@personalhub/api-client";
import {
  BookOpen,
  Plus,
  Clock,
  CheckCircle,
  Search,
  Edit2,
  Trash2,
  FileText,
  X,
  Tag,
} from "lucide-react";
import { ReadingSessionModal } from "./components/ReadingSessionModal";
import { BookModal } from "./components/BookModal";
import { toast } from "sonner";
import { confirmWithToast } from "../../shared/confirmWithToast";

// Önerilen sabit kategoriler — mevcut kitaplardan türetilen kategorilerle birleştirilir
const SUGGESTED_CATEGORIES = [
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

export const LibraryModulePage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<number | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [selectedBookForSession, setSelectedBookForSession] = useState<BookDetailDto | null>(null);
  const [bookModalState, setBookModalState] = useState<{
    isOpen: boolean;
    editingBook: BookDetailDto | null;
  }>({ isOpen: false, editingBook: null });
  const [viewNotesBook, setViewNotesBook] = useState<BookDetailDto | null>(null);

  const queryClient = useQueryClient();

  const { data: libraryData, isLoading } = useQuery({
    queryKey: ["library-summary"],
    queryFn: () => apiClient.getLibrarySummary(),
  });

  const recordSessionMutation = useMutation({
    mutationFn: async (vars: {
      bookId: string;
      durationMinutes: number;
      newPage: number;
      notes: string;
    }) =>
      apiClient.recordReadingSession(vars.bookId, {
        durationMinutes: vars.durationMinutes,
        newCurrentPage: vars.newPage,
        notes: vars.notes,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["library-summary"] });
      setSelectedBookForSession(null);
      toast.success("Okuma seansı kaydedildi!");
    },
    onError: () => toast.error("Seans kaydedilemedi."),
  });

  const saveBookMutation = useMutation({
    mutationFn: async (vars: {
      id?: string;
      title: string;
      author: string;
      category?: string;
      totalPages: number;
      currentPage?: number;
      status: number;
    }) => {
      if (vars.id) {
        return apiClient.updateBook(vars.id, {
          title: vars.title,
          author: vars.author,
          category: vars.category,
          totalPages: vars.totalPages,
          currentPage: vars.currentPage || 0,
          status: vars.status,
        });
      } else {
        return apiClient.createBook({
          title: vars.title,
          author: vars.author,
          category: vars.category,
          totalPages: vars.totalPages,
          status: vars.status,
        });
      }
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["library-summary"] });
      setBookModalState({ isOpen: false, editingBook: null });
      toast.success(vars.id ? "Kitap güncellendi." : "Yeni kitap eklendi.");
    },
    onError: () => toast.error("Kitap kaydedilemedi."),
  });

  const deleteBookMutation = useMutation({
    mutationFn: (id: string) => apiClient.deleteBook(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["library-summary"] });
      toast.success("Kitap silindi.");
    },
    onError: () => toast.error("Kitap silinemedi."),
  });

  const summary = libraryData?.data;
  const books = summary?.books || [];

  // Kitaplarda var olan benzersiz kategoriler
  const existingCategories = useMemo(() => {
    const cats = new Set<string>();
    books.forEach((b) => {
      if (b.category?.trim()) cats.add(b.category.trim());
    });
    return Array.from(cats).sort();
  }, [books]);

  const filteredBooks = books.filter((b) => {
    const matchesSearch =
      b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || b.status === statusFilter;
    const matchesCategory =
      categoryFilter === "all" ||
      (b.category?.trim() || "Genel") === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const STATUS_TABS = [
    { id: "all", label: "Tümü" },
    { id: 2, label: "Okunuyor" },
    { id: 1, label: "Planlandı" },
    { id: 3, label: "Bitti" },
    { id: 4, label: "Askıda" },
  ];

  return (
    <div className="space-y-6">
      {/* Başlık & Aksiyon */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <h2 className="text-xl font-semibold text-white tracking-tight flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            Kitap Rafı
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Okuma seanslarını kaydedin, alıntılarınızı toplayın ve kitaplığınızı yönetin.
          </p>
        </div>
        <button
          onClick={() => setBookModalState({ isOpen: true, editingBook: null })}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-lg transition-colors self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Yeni Kitap Ekle</span>
        </button>
      </div>

      {/* İstatistik Kartları */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            Toplam Kitap
          </div>
          <div className="text-2xl font-bold text-white mt-1">{summary?.totalBooks || 0}</div>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
            Okuma Süresi
          </div>
          <div className="text-2xl font-bold text-white mt-1">
            {summary ? Math.round((summary.totalMinutesRead / 60) * 10) / 10 : 0}{" "}
            <span className="text-xs font-normal text-zinc-500">saat</span>
          </div>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
            Biten Kitap
          </div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">
            {summary?.completedBooks || 0}
          </div>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" />
            Okunan Sayfa
          </div>
          <div className="text-2xl font-bold text-white mt-1">
            {summary?.totalPagesRead || 0}
          </div>
        </div>
      </div>

      {/* Arama + Durum Filtresi */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Kitap veya yazar ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-zinc-900/80 border border-zinc-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex bg-zinc-900/80 border border-zinc-800 p-1 rounded-lg shrink-0 overflow-x-auto">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id as number | "all")}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                statusFilter === tab.id
                  ? "bg-indigo-600 text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Kategori Filtreleri */}
      {existingCategories.length > 0 && (
        <div className="flex flex-wrap gap-1.5 items-center">
          <span className="flex items-center gap-1 text-[11px] text-zinc-500 mr-1">
            <Tag className="w-3 h-3" />
            Kategori:
          </span>
          <button
            onClick={() => setCategoryFilter("all")}
            className={`px-2.5 py-0.5 text-xs rounded-full border transition-colors ${
              categoryFilter === "all"
                ? "bg-indigo-600 border-indigo-500 text-white"
                : "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white"
            }`}
          >
            Tümü
          </button>
          {existingCategories.map((cat) => {
            const count = books.filter(
              (b) => (b.category?.trim() || "Genel") === cat &&
                (statusFilter === "all" || b.status === statusFilter)
            ).length;
            return (
              <button
                key={cat}
                onClick={() =>
                  setCategoryFilter(categoryFilter === cat ? "all" : cat)
                }
                className={`px-2.5 py-0.5 text-xs rounded-full border transition-colors ${
                  categoryFilter === cat
                    ? "bg-indigo-600 border-indigo-500 text-white"
                    : "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white"
                }`}
              >
                {cat}
                <span className="ml-1 opacity-60">{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Kitap Listesi */}
      {isLoading ? (
        <div className="text-center py-12 text-sm text-zinc-500">
          Kitaplık yükleniyor...
        </div>
      ) : filteredBooks.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-zinc-800 rounded-xl text-zinc-500 text-sm">
          {books.length === 0
            ? "Kitaplık boş. \"Yeni Kitap Ekle\" ile başlayabilirsiniz."
            : "Bu filtreye uyan kitap bulunamadı."}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBooks.map((book) => {
            const isCompleted = book.status === 3;
            const isPaused = book.status === 4;
            const progress =
              book.totalPages > 0
                ? Math.round((book.currentPage / book.totalPages) * 100)
                : 0;

            const statusBadge = isCompleted
              ? { label: "Bitti", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" }
              : isPaused
              ? { label: "Askıda", color: "text-amber-400 bg-amber-500/10 border-amber-500/30" }
              : book.status === 2
              ? { label: "Okunuyor", color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/30" }
              : { label: "Planlandı", color: "text-zinc-400 bg-zinc-800 border-zinc-700" };

            return (
              <div
                key={book.id}
                className="group bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 rounded-xl p-4 flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0 flex-1">
                      {/* Kategori & Durum satırı */}
                      <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                        <button
                          onClick={() =>
                            setCategoryFilter(
                              book.category?.trim() || "Genel"
                            )
                          }
                          className="text-[10px] uppercase font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
                          title="Bu kategoriye göre filtrele"
                        >
                          {book.category || "Genel"}
                        </button>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded-full border font-medium ${statusBadge.color}`}
                        >
                          {statusBadge.label}
                        </span>
                      </div>
                      <h4 className="font-semibold text-sm text-white truncate">
                        {book.title}
                      </h4>
                      <p className="text-xs text-zinc-400 truncate">{book.author}</p>
                    </div>

                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <button
                        onClick={() =>
                          setBookModalState({ isOpen: true, editingBook: book })
                        }
                        className="p-1 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded"
                        title="Düzenle"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={async () => {
                          if (await confirmWithToast(`"${book.title}" kitabını silmek istiyor musunuz?`)) {
                            deleteBookMutation.mutate(book.id);
                          }
                        }}
                        className="p-1 hover:bg-red-500/10 text-zinc-500 hover:text-red-400 rounded"
                        title="Sil"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* İlerleme */}
                  <div className="space-y-1.5 my-3">
                    <div className="flex items-center justify-between text-[11px] text-zinc-400">
                      <span>
                        {book.currentPage} / {book.totalPages} sayfa
                      </span>
                      <span className="font-mono text-zinc-300">%{progress}</span>
                    </div>
                    <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isCompleted
                            ? "bg-emerald-500"
                            : isPaused
                            ? "bg-amber-500"
                            : "bg-indigo-500"
                        }`}
                        style={{ width: `${Math.min(100, progress)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Alt bar */}
                <div className="flex items-center justify-between pt-3 border-t border-zinc-800/60 text-xs">
                  <button
                    onClick={() => setViewNotesBook(book)}
                    className="flex items-center gap-1 text-zinc-400 hover:text-white transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>{book.notes?.length || 0} Not</span>
                  </button>

                  {!isCompleted && !isPaused && (
                    <button
                      onClick={() => setSelectedBookForSession(book)}
                      className="flex items-center gap-1.5 px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg transition-colors"
                    >
                      <BookOpen className="w-3 h-3" />
                      <span>Seans Ekle</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Kitap Ekleme / Düzenleme Modalı */}
      {bookModalState.isOpen && (
        <BookModal
          initialBook={bookModalState.editingBook}
          onSaveBook={async (data) => {
            await saveBookMutation.mutateAsync({
              id: bookModalState.editingBook?.id,
              ...data,
            });
          }}
          onClose={() => setBookModalState({ isOpen: false, editingBook: null })}
        />
      )}

      {/* Okuma Seansı Modalı (sayaçsız) */}
      {selectedBookForSession && (
        <ReadingSessionModal
          bookId={selectedBookForSession.id}
          bookTitle={selectedBookForSession.title}
          currentPage={selectedBookForSession.currentPage}
          totalPages={selectedBookForSession.totalPages}
          onSaveSession={async (data) => {
            await recordSessionMutation.mutateAsync({
              bookId: selectedBookForSession.id,
              ...data,
            });
          }}
          onCancel={() => setSelectedBookForSession(null)}
        />
      )}

      {/* Notlar Görüntüleme */}
      {viewNotesBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
              <div>
                <h3 className="font-semibold text-sm text-white">
                  {viewNotesBook.title}
                </h3>
                <span className="text-xs text-zinc-400">Kitap Notları & Alıntılar</span>
              </div>
              <button
                onClick={() => setViewNotesBook(null)}
                className="text-zinc-500 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
              {!viewNotesBook.notes || viewNotesBook.notes.length === 0 ? (
                <div className="text-center py-8 text-xs text-zinc-500">
                  Bu kitaba ait henüz not yok.
                </div>
              ) : (
                viewNotesBook.notes.map((note) => (
                  <div
                    key={note.id}
                    className="p-3 bg-zinc-950/60 border border-zinc-800 rounded-lg space-y-1"
                  >
                    <p className="text-xs text-zinc-200 leading-relaxed">
                      {note.content}
                    </p>
                    {note.pageNumber && (
                      <span className="text-[10px] text-zinc-500 block">
                        Sayfa: {note.pageNumber}
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
