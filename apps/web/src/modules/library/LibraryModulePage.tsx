import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, BookDetailDto } from "@personalhub/api-client";
import {
  BookOpen,
  Plus,
  Search,
  Edit2,
  Trash2,
  FileText,
  X,
  CalendarDays,
  History,
} from "lucide-react";
import { ReadingSessionModal } from "./components/ReadingSessionModal";
import { ReadingCalendar } from "./components/ReadingCalendar";
import { BookModal } from "./components/BookModal";
import { toast } from "sonner";
import { confirmWithToast } from "../../shared/confirmWithToast";
import { parseBookCategories } from "./categoryUtils";
import { Input } from "@personalhub/ui";
import { BookReadingHistoryModal } from "./components/BookReadingHistoryModal";
import {
  ModuleGoalsPanel,
  ModuleGoalsSection,
} from "../../shared/goals/module-goals-section";

export const LibraryModulePage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<number | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [selectedBookForSession, setSelectedBookForSession] =
    useState<BookDetailDto | null>(null);
  const [selectedSessionDate, setSelectedSessionDate] = useState<
    string | undefined
  >();
  const [selectedReadingStartPage, setSelectedReadingStartPage] = useState<number | undefined>();
  const [activeView, setActiveView] = useState<"books" | "calendar" | "goals">(
    "books",
  );
  const [bookModalState, setBookModalState] = useState<{
    isOpen: boolean;
    editingBook: BookDetailDto | null;
  }>({ isOpen: false, editingBook: null });
  const [viewNotesBook, setViewNotesBook] = useState<BookDetailDto | null>(
    null,
  );
  const [viewHistoryBook, setViewHistoryBook] = useState<BookDetailDto | null>(
    null,
  );

  const queryClient = useQueryClient();

  const { data: libraryData, isLoading } = useQuery({
    queryKey: ["library-summary"],
    queryFn: () => apiClient.getLibrarySummary(),
  });

  const recordSessionMutation = useMutation({
    mutationFn: async (vars: {
      bookId: string;
      newPage: number;
      startPage: number;
      endPage: number;
      notes: string;
      sessionDate: string;
    }) =>
      apiClient.recordReadingSession(vars.bookId, {
        durationMinutes: 0,
        newCurrentPage: vars.newPage,
        startPage: vars.startPage,
        endPage: vars.endPage,
        notes: vars.notes,
        sessionDate: vars.sessionDate,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["library-summary"] });
      queryClient.invalidateQueries({ queryKey: ["study-sessions"] });
      setSelectedBookForSession(null);
      setSelectedSessionDate(undefined);
      setSelectedReadingStartPage(undefined);
      toast.success("Günlük okuma ilerlemesi kaydedildi.");
    },
    onError: (error) => {
      const message = error && typeof error === "object" && "message" in error
        ? String(error.message)
        : "Beklenmeyen bir hata oluştu.";
      toast.error(`Günlük okuma ilerlemesi kaydedilemedi: ${message}`);
    },
  });

  const startNewCycleMutation = useMutation({
    mutationFn: (bookId: string) => apiClient.startNewReadingCycle(bookId),
    onSuccess: (result) => {
      queryClient.setQueryData(
        ["library-summary"],
        (current: typeof libraryData) =>
          current
            ? {
                ...current,
                data: {
                  ...current.data,
                  books: current.data.books.map((book) =>
                    book.id === result.data.id ? result.data : book,
                  ),
                },
              }
            : current,
      );
      toast.success(
        `${result.data.currentReadingCycle}. okuma turu başladı. Önceki okuma geçmişi korundu.`,
      );
    },
    onError: () => toast.error("Yeni okuma turu başlatılamadı."),
  });

  const saveBookMutation = useMutation({
    mutationFn: async (vars: {
      id?: string;
      title: string;
      author: string;
      category?: string;
      totalPages: number;
      status: number;
    }) => {
      if (vars.id) {
        return apiClient.updateBook(vars.id, {
          title: vars.title,
          author: vars.author,
          category: vars.category,
          totalPages: vars.totalPages,
          currentPage:
            books.find((book) => book.id === vars.id)?.currentPage ?? 0,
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
    books.forEach((book) => {
      const categories = parseBookCategories(book.category);
      (categories.length ? categories : ["Genel"]).forEach((category) =>
        cats.add(category),
      );
    });
    return Array.from(cats).sort();
  }, [books]);

  const filteredBooks = books.filter((b) => {
    const matchesSearch =
      b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || b.status === statusFilter;
    const categories = parseBookCategories(b.category);
    const matchesCategory =
      categoryFilter === "all" ||
      (categories.length ? categories : ["Genel"]).includes(categoryFilter);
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
    <div className="flex min-h-[calc(100dvh-7rem)] flex-col gap-3 xl:h-[calc(100dvh-7rem)] xl:min-h-0 xl:overflow-hidden">
      {/* Başlık & Aksiyon */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <h2 className="text-xl font-semibold text-white tracking-tight flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            Kitap Rafı
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Günlük okuma ilerlemenizi kaydedin, alıntılarınızı toplayın ve kitaplığınızı
            yönetin.
          </p>
        </div>
        {activeView === "books" && (
          <button
            onClick={() =>
              setBookModalState({ isOpen: true, editingBook: null })
            }
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-lg transition-colors self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Yeni Kitap Ekle</span>
          </button>
        )}
      </div>

      <div className="grid min-h-0 min-w-0 flex-1 gap-3 xl:grid-rows-[minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3 xl:sticky xl:top-4">
          <nav aria-label="Kitap rafı görünümü" className="mb-4 space-y-1">
            <button
              type="button"
              onClick={() => setActiveView("books")}
              aria-current={activeView === "books" ? "page" : undefined}
              className={`flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-xs ${activeView === "books" ? "bg-indigo-500/10 font-semibold text-indigo-200" : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"}`}
            >
              <BookOpen className="h-4 w-4" />
              Kitaplığım
            </button>
            <button
              type="button"
              onClick={() => setActiveView("calendar")}
              aria-current={activeView === "calendar" ? "page" : undefined}
              className={`flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-xs ${activeView === "calendar" ? "bg-indigo-500/10 font-semibold text-indigo-200" : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"}`}
            >
              <CalendarDays className="h-4 w-4" />
              Takvim
            </button>
            <ModuleGoalsSection
              moduleKey="library"
              selected={activeView === "goals"}
              onSelect={() => setActiveView("goals")}
            />
          </nav>
          {activeView === "books" && (
            <>
              {existingCategories.length > 0 && (
                <div className="mt-1 border-t border-zinc-800 pt-4">
                  <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    Kategoriler
                  </p>
                  <div className="mt-2 space-y-1">
                    <button
                      onClick={() => setCategoryFilter("all")}
                      aria-pressed={categoryFilter === "all"}
                      className={`w-full rounded-lg px-3 py-2 text-left text-xs ${categoryFilter === "all" ? "bg-zinc-800 font-semibold text-white" : "text-zinc-400 hover:bg-zinc-800/60"}`}
                    >
                      Tüm kategoriler
                    </button>
                    {existingCategories.map((category) => (
                      <button
                        key={category}
                        onClick={() =>
                          setCategoryFilter(
                            categoryFilter === category ? "all" : category,
                          )
                        }
                        aria-pressed={categoryFilter === category}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs ${categoryFilter === category ? "bg-zinc-800 font-semibold text-white" : "text-zinc-400 hover:bg-zinc-800/60"}`}
                      >
                        <span className="truncate">{category}</span>
                        <span className="text-[10px] text-zinc-500">
                          {
                            books.filter((book) => {
                              const categories = parseBookCategories(
                                book.category,
                              );
                              return (
                                categories.length ? categories : ["Genel"]
                              ).includes(category);
                            }).length
                          }
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-zinc-800 pt-4">
                <div className="rounded-xl bg-zinc-950/70 p-3">
                  <p className="text-[10px] text-zinc-500">Toplam</p>
                  <p className="mt-1 text-lg font-semibold text-zinc-100">
                    {summary?.totalBooks || 0}
                  </p>
                </div>
                <div className="rounded-xl bg-zinc-950/70 p-3">
                  <p className="text-[10px] text-zinc-500">Biten</p>
                  <p className="mt-1 text-lg font-semibold text-emerald-400">
                    {summary?.completedBooks || 0}
                  </p>
                </div>
                <div className="col-span-2 rounded-xl bg-zinc-950/70 p-3">
                  <p className="text-[10px] text-zinc-500">Okuma süresi</p>
                  <p className="mt-1 text-lg font-semibold text-zinc-100">
                    {summary
                      ? Math.round((summary.totalMinutesRead / 60) * 10) / 10
                      : 0}{" "}
                    <span className="text-xs font-normal text-zinc-500">
                      saat
                    </span>
                  </p>
                </div>
              </div>
            </>
          )}
        </aside>
        <section
          aria-label="Kitap listesi"
          className="min-h-0 min-w-0 space-y-4 xl:overflow-y-auto"
        >
          {activeView === "goals" ? (
            <ModuleGoalsPanel moduleKey="library" />
          ) : activeView === "calendar" ? (
            <ReadingCalendar books={books} />
          ) : (
            <>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative min-w-0 flex-1 sm:max-w-sm">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                  <Input
                    type="text"
                    placeholder="Kitap veya yazar ara..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    accent="indigo"
                    controlSize="sm"
                    className="rounded-lg bg-zinc-900/80 pl-9 pr-3"
                  />
                </div>
                <div
                  role="group"
                  aria-label="Kitap durumuna göre filtrele"
                  className="flex max-w-full shrink-0 items-center gap-1 overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/70 p-1 sm:ml-auto"
                >
                  {STATUS_TABS.map((tab) => {
                    const count =
                      tab.id === "all"
                        ? books.length
                        : books.filter((book) => book.status === tab.id).length;

                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setStatusFilter(tab.id as number | "all")}
                        aria-pressed={statusFilter === tab.id}
                        className={`flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs transition-colors ${statusFilter === tab.id ? "bg-indigo-500/15 font-semibold text-indigo-200" : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"}`}
                      >
                        <span>{tab.label}</span>
                        <span className="text-[10px] text-zinc-500">{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              {/* Kitap Listesi */}
              {isLoading ? (
                <div className="text-center py-12 text-sm text-zinc-500">
                  Kitaplık yükleniyor...
                </div>
              ) : filteredBooks.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-zinc-800 rounded-xl text-zinc-500 text-sm">
                  {books.length === 0
                    ? 'Kitaplık boş. "Yeni Kitap Ekle" ile başlayabilirsiniz.'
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
                    const currentCycle = book.readingCycles?.find(
                      (cycle) => cycle.cycleNumber === book.currentReadingCycle,
                    );

                    const statusBadge = isCompleted
                      ? {
                          label: "Bitti",
                          color:
                            "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
                        }
                      : isPaused
                        ? {
                            label: "Askıda",
                            color:
                              "text-amber-400 bg-amber-500/10 border-amber-500/30",
                          }
                        : book.status === 2
                          ? {
                              label: "Okunuyor",
                              color:
                                "text-indigo-400 bg-indigo-500/10 border-indigo-500/30",
                            }
                          : {
                              label: "Planlandı",
                              color:
                                "text-zinc-400 bg-zinc-800 border-zinc-700",
                            };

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
                                {(parseBookCategories(book.category).length
                                  ? parseBookCategories(book.category)
                                  : ["Genel"]
                                ).map((category) => (
                                  <button
                                    key={category}
                                    onClick={() => setCategoryFilter(category)}
                                    className="text-[10px] uppercase font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
                                    title="Bu kategoriye göre filtrele"
                                  >
                                    {category}
                                  </button>
                                ))}
                                <span
                                  className={`text-[10px] px-1.5 py-0.5 rounded-full border font-medium ${statusBadge.color}`}
                                >
                                  {statusBadge.label}
                                </span>
                              </div>
                              <h4 className="font-semibold text-sm text-white truncate">
                                {book.title}
                              </h4>
                              <p className="text-xs text-zinc-400 truncate">
                                {book.author}
                              </p>
                            </div>

                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                              <button
                                onClick={() =>
                                  setBookModalState({
                                    isOpen: true,
                                    editingBook: book,
                                  })
                                }
                                className="p-1 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded"
                                title="Düzenle"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={async () => {
                                  if (
                                    await confirmWithToast(
                                      `"${book.title}" kitabını silmek istiyor musunuz?`,
                                    )
                                  ) {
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
                              <span className="font-mono text-zinc-300">
                                %{progress}
                              </span>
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

                          <div className="mb-3 rounded-lg border border-zinc-800/80 bg-zinc-950/50 px-3 py-2">
                            <p className="text-[10px] font-medium text-zinc-300">
                              {book.currentReadingCycle ?? 1}. okuma turu
                            </p>
                            <p className="mt-1 text-[10px] text-zinc-500">
                              {currentCycle?.activeReadingDays ?? 0} aktif gün
                              {currentCycle?.pagesRead
                                ? ` · ${currentCycle.pagesRead} sayfa`
                                : " · Günlük ilerleme kaydı bekleniyor"}
                              {currentCycle?.daysToComplete
                                ? ` · ${currentCycle.daysToComplete} günde tamamlandı`
                                : ""}
                            </p>
                            {book.readingCycles?.length > 1 && (
                              <p className="mt-1 text-[10px] text-zinc-600">
                                Önceki turlar:{" "}
                                {book.readingCycles
                                  .filter(
                                    (cycle) =>
                                      cycle.cycleNumber !==
                                      book.currentReadingCycle,
                                  )
                                  .map(
                                    (cycle) =>
                                      `${cycle.cycleNumber}. tur (${cycle.pagesRead} sayfa)`,
                                  )
                                  .join(" · ")}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Alt bar */}
                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-zinc-800/60 text-xs">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => setViewNotesBook(book)}
                              className="flex items-center gap-1 text-zinc-400 hover:text-white transition-colors"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>{book.notes?.length || 0} Not</span>
                            </button>
                            <button
                              onClick={() => setViewHistoryBook(book)}
                              className="flex items-center gap-1 text-zinc-400 hover:text-indigo-300 transition-colors"
                            >
                              <History className="w-3.5 h-3.5" />
                              <span>Geçmiş</span>
                            </button>
                          </div>

                          {!isCompleted && !isPaused && (
                            <button
                              onClick={() => { setSelectedSessionDate(undefined); setSelectedReadingStartPage(book.currentPage); setSelectedBookForSession(book); }}
                              className="flex items-center gap-1.5 px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg transition-colors"
                            >
                              <BookOpen className="w-3 h-3" />
                              <span>İlerleme ekle</span>
                            </button>
                          )}
                          {isCompleted && (
                            <button
                              type="button"
                              disabled={startNewCycleMutation.isPending}
                              onClick={() =>
                                startNewCycleMutation.mutate(book.id)
                              }
                              className="flex items-center gap-1.5 rounded-lg border border-indigo-500/30 px-3 py-1.5 text-[11px] font-medium text-indigo-300 transition-colors hover:bg-indigo-500/10 disabled:opacity-50"
                            >
                              <BookOpen className="h-3 w-3" />
                              <span>
                                {startNewCycleMutation.isPending
                                  ? "Başlatılıyor..."
                                  : "Tekrar oku"}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </section>
      </div>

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
          onClose={() =>
            setBookModalState({ isOpen: false, editingBook: null })
          }
        />
      )}

      {selectedBookForSession && (
        <ReadingSessionModal
          bookId={selectedBookForSession.id}
          bookTitle={selectedBookForSession.title}
          currentPage={selectedBookForSession.currentPage}
          initialPage={selectedReadingStartPage}
          totalPages={selectedBookForSession.totalPages}
          initialDate={selectedSessionDate}
          onSaveSession={async (data) => {
            await recordSessionMutation.mutateAsync({
              bookId: selectedBookForSession.id,
              ...data,
            });
          }}
          onCancel={() => {
            setSelectedBookForSession(null);
            setSelectedSessionDate(undefined);
            setSelectedReadingStartPage(undefined);
          }}
        />
      )}

      {viewHistoryBook && (
        <BookReadingHistoryModal
          book={viewHistoryBook}
          onClose={() => setViewHistoryBook(null)}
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
                <span className="text-xs text-zinc-400">
                  Kitap Notları & Alıntılar
                </span>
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
