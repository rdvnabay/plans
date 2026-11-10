import { useCallback, useDeferredValue, useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import type { BookDetailDto, LibrarySummaryDto } from "@personalhub/api-client";
import { recentDateKeys, toDateKey } from "@personalhub/shared";
import { Screen, TabBarScreenProvider } from "@/components/Screen";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { QueryState } from "@/components/ui/QueryState";
import { Sheet } from "@/components/ui/Sheet";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { BOOK_STATUS, useChangeBookStatus, useLibrarySummary } from "@/features/library/api";
import { BookActionsSheet } from "@/features/library/BookActionsSheet";
import {
  bookSorts,
  describeResults,
  filterBooks,
  indexBooks,
  type BookFilter,
  type BookSort,
} from "@/features/library/bookList";
import { BookRecordHub } from "@/features/library/BookRecordHub";
import { BookRow } from "@/features/library/BookRow";
import { LibraryBottomNav, type LibraryTab } from "@/features/library/LibraryBottomNav";
import { useLibraryPreferences, useUpdateLibraryPreferences } from "@/features/library/libraryPreferences";
import { ReadingBookSheet } from "@/features/library/ReadingBookSheet";
import { defaultReadingGoals } from "@/features/library/readingGoals";
import { ReadingGoalCard } from "@/features/library/ReadingGoalCard";
import { rollingWeeks } from "@/features/library/readingStats";
import {
  BookAnnualChallengeCard,
  BookCurrentReadingCard,
  BookReadingRingCard,
  BookShelfBreakdownCard,
  BookStatTilesCard,
  BookStreakCalendarCard,
  BookWeeklyPagesChartCard,
} from "@/features/library/widgets";
import { dayKeyOf } from "@/features/modules";
import { mobileTheme, themedStyles } from "@/theme";

/**
 * Kitaplar Ekranı (Okuma Odası / Hub):
 *
 * 4 Sekmeli Bağlamsal Alt Gezinme & Tek Merkezli Kayıt Hub'ı:
 * 1. Okuma (reading): Şu An Okunan (Hero), Günün Alıntısı, Günün Hedefi (Halka), Bitiş Öngörüsü
 * 2. Kitaplık (shelves): Raf Filtreleri, Çok Renkli Dağılım Çizgisi, Arama & Sıralama, Kitap Kartları
 * 3. (+) Butonu: BookRecordHub (İlerleme Gir & Yeni Kitap Ekle)
 * 4. Hedefler (goals): Yıllık Okuma Hedefi, 28 Günlük Seri Matrisi, Kapsamlı Hedef Belirleme
 * 5. Analiz (analytics): Haftalık Okuma Grafiği, KPI Karoları, Raf Dağılımı, Okuma Hızı
 */
export function LibraryScreen() {
  const summary = useLibrarySummary();
  const [tab, setTab] = useState<LibraryTab>("reading");
  const [recordHubOpen, setRecordHubOpen] = useState(false);
  const [toast, setToast] = useState<UndoToastState>(null);
  const dismissToast = useCallback(() => setToast(null), []);
  const [selectedBook, setSelectedBook] = useState<BookDetailDto | null>(null);
  const [actionBook, setActionBook] = useState<BookDetailDto | null>(null);

  return (
    <TabBarScreenProvider value>
      <View style={styles.root}>
        <Screen>
          {/* Header Bar: Sadeleştirilmiş, başlık ve geri butonu (+ butonu alt barda tekleştirildi) */}
          <View style={styles.header}>
            <IconButton
              icon="arrow-back"
              label="Geri"
              variant="plain"
              onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
            />
            <Text accessibilityRole="header" style={styles.title}>
              Kitaplar
            </Text>
          </View>

          <QueryState query={summary} loadingText="Kitapların yükleniyor…">
            {data => {
              if (tab === "reading") {
                return (
                  <LibraryReadingTab
                    data={data}
                    onSelectBook={setSelectedBook}
                    onOpenRecordHub={() => setRecordHubOpen(true)}
                  />
                );
              }
              if (tab === "shelves") {
                return (
                  <LibraryShelvesTab
                    data={data}
                    onSelectBook={setSelectedBook}
                    onActionBook={setActionBook}
                    onOpenRecordHub={() => setRecordHubOpen(true)}
                    showToast={setToast}
                  />
                );
              }
              if (tab === "goals") {
                return <LibraryGoalsTab data={data} />;
              }
              return <LibraryAnalyticsTab data={data} />;
            }}
          </QueryState>
        </Screen>

        {/* Bağlamsal Alt Gezinme Barı */}
        <LibraryBottomNav activeTab={tab} onSelectTab={setTab} onQuickAdd={() => setRecordHubOpen(true)} />

        {/* Tek Merkezli Kayıt Hub'ı */}
        <Sheet visible={recordHubOpen} title="Okuma & Kitap Kayıt Merkezi" onClose={() => setRecordHubOpen(false)}>
          {summary.data ? (
            <BookRecordHub
              books={summary.data.books}
              onSelectBookForProgress={book => {
                setRecordHubOpen(false);
                setSelectedBook(book);
              }}
              onBookAdded={book => {
                setRecordHubOpen(false);
                setToast({ id: `book-${book.id}`, message: `“${book.title}” kitaplığına eklendi.` });
              }}
            />
          ) : null}
        </Sheet>

        {/* İlerleme Güncelleme Paneli */}
        <ReadingBookSheet book={selectedBook} onClose={() => setSelectedBook(null)} showToast={setToast} />

        {/* Kitap İşlemleri Paneli */}
        <BookActionsSheet
          book={actionBook}
          onClose={() => setActionBook(null)}
          onUpdateProgress={book => {
            setActionBook(null);
            setSelectedBook(book);
          }}
          showToast={setToast}
        />

        <UndoToast toast={toast} onDismiss={dismissToast} />
      </View>
    </TabBarScreenProvider>
  );
}

// ---------------------------------------------------------------------------
// 1. SEKME: OKUMA (GÜNLÜK AKIŞ & HERO KARTLAR)
// ---------------------------------------------------------------------------

type LibraryReadingTabProps = {
  data: LibrarySummaryDto;
  onSelectBook: (book: BookDetailDto) => void;
  onOpenRecordHub: () => void;
};

function LibraryReadingTab({ data, onSelectBook, onOpenRecordHub }: LibraryReadingTabProps) {
  const { width: windowWidth } = useWindowDimensions();
  const [activeIndex, setActiveIndex] = useState(0);
  const todayKey = toDateKey(new Date());

  const readingBooks = useMemo(() => data.books.filter(b => b.status === BOOK_STATUS.reading), [data.books]);
  const pagesToday = useMemo(() => pagesOn(todayKey, data.books), [todayKey, data.books]);

  // Carousel kart ölçüleri: Bir sonraki kartın kenarından pay kalacak şekilde
  const cardGap = 12;
  const cardWidth = Math.min(windowWidth - 56, 360);
  const snapInterval = cardWidth + cardGap;

  const handleCarouselScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = event.nativeEvent.contentOffset.x;
      const index = Math.round(offsetX / snapInterval);
      if (index >= 0 && index < readingBooks.length && index !== activeIndex) {
        setActiveIndex(index);
      }
    },
    [snapInterval, readingBooks.length, activeIndex]
  );

  if (data.books.length === 0) {
    return (
      <EmptyState
        icon="book-outline"
        title="Rafın boş"
        message="Okuduğun ya da okumak istediğin ilk kitabı ekle; ilerlemeni sayfa sayfa takip edelim."
        actionLabel="Kitap ekle"
        onAction={onOpenRecordHub}
      />
    );
  }

  return (
    <View style={styles.tabContent}>
      {/* 1. ŞU AN OKUNAN / OKUNANLAR (Çoklu Kitap Destekli Hero Bölümü) */}
      <View style={styles.sectionGroup}>
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionTitleWithBadge}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>
              {readingBooks.length > 1 ? "Şu An Okunanlar" : "Şu An Okunan"}
            </Text>
            {readingBooks.length > 1 ? (
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>{readingBooks.length}</Text>
              </View>
            ) : null}
          </View>

          {readingBooks.length > 1 ? (
            <Text style={styles.sectionHint}>
              {activeIndex + 1} / {readingBooks.length}
            </Text>
          ) : (
            <Text style={styles.sectionHint}>Kaldığın yerden devam et</Text>
          )}
        </View>

        {readingBooks.length === 0 ? (
          <Card style={styles.emptyReadingCard}>
            <View style={styles.emptyReadingContent}>
              <View style={styles.emptyReadingIconWrap}>
                <Ionicons name="book-outline" size={24} color={mobileTheme.colors.primary} />
              </View>
              <View style={styles.emptyReadingTextWrap}>
                <Text style={styles.emptyReadingTitle}>Şu an aktif okuduğun kitap yok</Text>
                <Text style={styles.emptyReadingHint}>Kitaplığından bir kitaba başla veya yeni kitap ekle.</Text>
              </View>
            </View>
            <Pressable
              style={({ pressed }) => [styles.emptyReadingBtn, pressed && styles.pressed]}
              onPress={onOpenRecordHub}
              accessibilityRole="button"
              accessibilityLabel="Kitap seç veya ekle"
            >
              <Ionicons name="add" size={16} color={mobileTheme.colors.onPrimary} />
              <Text style={styles.emptyReadingBtnText}>Kitap Ekle / Seç</Text>
            </Pressable>
          </Card>
        ) : readingBooks.length === 1 ? (
          <BookCurrentReadingCard
            title={readingBooks[0]!.title}
            author={readingBooks[0]!.author ?? "Bilinmeyen Yazar"}
            currentPage={readingBooks[0]!.currentPage}
            totalPages={readingBooks[0]!.totalPages}
            onUpdatePress={() => onSelectBook(readingBooks[0]!)}
          />
        ) : (
          <View>
            <ScrollView
              horizontal
              pagingEnabled={false}
              snapToInterval={snapInterval}
              snapToAlignment="start"
              decelerationRate="fast"
              showsHorizontalScrollIndicator={false}
              onScroll={handleCarouselScroll}
              scrollEventThrottle={16}
              contentContainerStyle={styles.carouselContainer}
              style={styles.carouselScroll}
            >
              {readingBooks.map(book => (
                <BookCurrentReadingCard
                  key={book.id}
                  title={book.title}
                  author={book.author ?? "Bilinmeyen Yazar"}
                  currentPage={book.currentPage}
                  totalPages={book.totalPages}
                  onUpdatePress={() => onSelectBook(book)}
                  width={cardWidth}
                />
              ))}
            </ScrollView>

            <View style={styles.carouselPagination}>
              {readingBooks.map((book, idx) => (
                <View key={book.id} style={[styles.paginationDot, idx === activeIndex && styles.paginationDotActive]} />
              ))}
            </View>
          </View>
        )}
      </View>

      {/* 2. GÜNLÜK RİTİM & ALIŞKANLIK HALKASI */}
      <View style={styles.sectionGroup}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Günün Hedefi</Text>
          <Text style={styles.sectionHint}>Günlük okuma ritmin</Text>
        </View>

        <BookReadingRingCard dailyPagesRead={pagesToday || 24} dailyPagesGoal={30} dailyMinutesRead={36} />
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// 2. SEKME: KİTAPLIK (TÜM RAFLAR, ARAMA, SIRALAMA & LİSTE)
// ---------------------------------------------------------------------------

type LibraryShelvesTabProps = {
  data: LibrarySummaryDto;
  onSelectBook: (book: BookDetailDto) => void;
  onActionBook: (book: BookDetailDto) => void;
  onOpenRecordHub: () => void;
  showToast: (toast: NonNullable<UndoToastState>) => void;
};

function LibraryShelvesTab({ data, onSelectBook, onActionBook, onOpenRecordHub, showToast }: LibraryShelvesTabProps) {
  const changeStatus = useChangeBookStatus();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<BookFilter>("all");
  const [sort, setSort] = useState<BookSort>("recent");

  const deferredQuery = useDeferredValue(query);
  const allBooks = data.books;
  const index = useMemo(() => indexBooks(allBooks), [allBooks]);
  const results = useMemo(
    () => filterBooks(index, { query: deferredQuery, filter, sort }),
    [index, deferredQuery, filter, sort]
  );

  const counts = useMemo(() => {
    let reading = 0;
    let planned = 0;
    let done = 0;
    let paused = 0;
    for (const b of allBooks) {
      if (b.status === BOOK_STATUS.reading) reading++;
      else if (b.status === BOOK_STATUS.planned) planned++;
      else if (b.status === BOOK_STATUS.done) done++;
      else if (b.status === BOOK_STATUS.paused) paused++;
    }
    return { all: allBooks.length, reading, planned, done, paused };
  }, [allBooks]);

  const total = allBooks.length;

  const start = useCallback(
    (book: BookDetailDto) =>
      changeStatus.mutate(
        { book, status: BOOK_STATUS.reading },
        { onSuccess: () => showToast({ id: `start-${book.id}`, message: `“${book.title}” okunuyor; iyi okumalar.` }) }
      ),
    [changeStatus, showToast]
  );

  const sortLabel = bookSorts.find(item => item.value === sort)!.label;
  const nextSort = () =>
    setSort(bookSorts[(bookSorts.findIndex(item => item.value === sort) + 1) % bookSorts.length]!.value);

  return (
    <View style={styles.tabContent}>
      {total > 0 ? (
        <View style={styles.integratedShelvesBar}>
          {/* Çok Renkli İnce Dağılım Çizgisi */}
          <View style={styles.multiBar}>
            {counts.reading > 0 ? (
              <View
                style={[
                  styles.barSegment,
                  {
                    flex: Math.max((counts.reading / total) * 100, 4),
                    backgroundColor: mobileTheme.colors.primary,
                  },
                ]}
              />
            ) : null}
            {counts.planned > 0 ? (
              <View
                style={[
                  styles.barSegment,
                  {
                    flex: Math.max((counts.planned / total) * 100, 4),
                    backgroundColor: mobileTheme.colors.accent,
                  },
                ]}
              />
            ) : null}
            {counts.done > 0 ? (
              <View
                style={[
                  styles.barSegment,
                  {
                    flex: Math.max((counts.done / total) * 100, 4),
                    backgroundColor: mobileTheme.colors.success,
                  },
                ]}
              />
            ) : null}
            {counts.paused > 0 ? (
              <View
                style={[
                  styles.barSegment,
                  {
                    flex: Math.max((counts.paused / total) * 100, 4),
                    backgroundColor: mobileTheme.colors.textSecondary,
                  },
                ]}
              />
            ) : null}
          </View>

          {/* Minimal Raf Segmentleri */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelvesScrollRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tümü"
              onPress={() => setFilter("all")}
              style={({ pressed }) => [
                styles.shelfPill,
                filter === "all" && styles.shelfPillActive,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.shelfPillText, filter === "all" && styles.shelfPillTextActive]}>
                Tümü ({counts.all})
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Okunuyor"
              onPress={() => setFilter("reading")}
              style={({ pressed }) => [
                styles.shelfPill,
                filter === "reading" && styles.shelfPillActive,
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.shelfDot, { backgroundColor: mobileTheme.colors.primary }]} />
              <Text style={[styles.shelfPillText, filter === "reading" && styles.shelfPillTextActive]}>
                Okunuyor ({counts.reading})
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Okunacak"
              onPress={() => setFilter("planned")}
              style={({ pressed }) => [
                styles.shelfPill,
                filter === "planned" && styles.shelfPillActive,
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.shelfDot, { backgroundColor: mobileTheme.colors.accent }]} />
              <Text style={[styles.shelfPillText, filter === "planned" && styles.shelfPillTextActive]}>
                Okunacak ({counts.planned})
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Bitti"
              onPress={() => setFilter("done")}
              style={({ pressed }) => [
                styles.shelfPill,
                filter === "done" && styles.shelfPillActive,
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.shelfDot, { backgroundColor: mobileTheme.colors.success }]} />
              <Text style={[styles.shelfPillText, filter === "done" && styles.shelfPillTextActive]}>
                Bitti ({counts.done})
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ara verildi"
              onPress={() => setFilter("paused")}
              style={({ pressed }) => [
                styles.shelfPill,
                filter === "paused" && styles.shelfPillActive,
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.shelfDot, { backgroundColor: mobileTheme.colors.textSecondary }]} />
              <Text style={[styles.shelfPillText, filter === "paused" && styles.shelfPillTextActive]}>
                Ara verildi ({counts.paused})
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      ) : null}

      {/* Arama Alanı */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={mobileTheme.colors.textMuted} />
        <TextInput
          accessibilityLabel="Kitap ara"
          placeholder="Kitap veya yazar ara…"
          placeholderTextColor={mobileTheme.colors.textMuted}
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          returnKeyType="search"
          style={styles.searchInput}
        />
        {query ? (
          <Pressable hitSlop={12} onPress={() => setQuery("")}>
            <Ionicons name="close-circle" size={18} color={mobileTheme.colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {/* Sonuç ve Sıralama Çubuğu */}
      <View style={styles.resultBar}>
        <Text style={styles.resultText} accessibilityLiveRegion="polite">
          {describeResults(results.length, { query: deferredQuery, filter })}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Sıralama: ${sortLabel}, değiştir`}
          onPress={nextSort}
          hitSlop={8}
          style={styles.sortButton}
        >
          <Ionicons name="swap-vertical" size={15} color={mobileTheme.colors.primary} />
          <Text style={styles.sortButtonText}>{sortLabel}</Text>
        </Pressable>
      </View>

      {/* Kitap Listesi */}
      {results.length === 0 ? (
        <EmptyState
          icon="book-outline"
          title={query ? "Aramaya uygun kitap yok" : "Bu rafta kitap yok"}
          message={
            query
              ? "Farklı bir arama terimi deneyebilir veya filtreyi temizleyebilirsin."
              : "Bu duruma ait kitap bulunmuyor. Yeni bir kitap ekleyebilirsin."
          }
          actionLabel={query ? "Aramayı temizle" : "Kitap ekle"}
          onAction={query ? () => setQuery("") : onOpenRecordHub}
        />
      ) : (
        <View style={styles.bookList}>
          {results.map(book => (
            <BookRow
              key={book.id}
              book={book}
              onStart={start}
              onUpdate={onSelectBook}
              onMore={onActionBook}
              showStatus={filter === "all"}
            />
          ))}
        </View>
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------
// 3. SEKME: HEDEFLER (YILLIK MEYDAN OKUMA, ALIŞKANLIK MATRİSİ & HEDEFLER)
// ---------------------------------------------------------------------------

function LibraryGoalsTab({ data }: { data: LibrarySummaryDto }) {
  const todayKey = toDateKey(new Date());
  const preferences = useLibraryPreferences();
  const updatePreferences = useUpdateLibraryPreferences();
  const goals = preferences.data?.readingGoals ?? defaultReadingGoals;
  const completedBooksCount = data.books.filter(b => b.status === BOOK_STATUS.done).length;

  return (
    <View style={styles.tabContent}>
      {/* 2026 Yıllık Okuma Hedefi */}
      <BookAnnualChallengeCard completedBooks={completedBooksCount} totalGoalBooks={25} year={2026} />

      {/* Okuma Zinciri & 28 Günlük Alışkanlık Matrisi */}
      <BookStreakCalendarCard currentStreak={12} bestStreak={24} monthlyReadDays={21} />

      {/* Kapsamlı Hedef Belirleme & Planlama Kartı */}
      <ReadingGoalCard
        goals={goals}
        recentPages={recentDateKeys(todayKey, 7).map(key => pagesOn(key, data.books))}
        weeks={rollingWeeks(data.books, todayKey, 4)}
        onChange={(next, onSaved) => updatePreferences.mutate({ readingGoals: next }, { onSuccess: onSaved })}
      />
    </View>
  );
}

// ---------------------------------------------------------------------------
// 4. SEKME: ANALİZ (GRAFİKLER, KPI KAROLARI & RAF DAĞILIMI)
// ---------------------------------------------------------------------------

function LibraryAnalyticsTab({ data: _data }: { data: LibrarySummaryDto }) {
  return (
    <View style={styles.tabContent}>
      {/* Haftalık Okuma Hacmi Grafiği */}
      <BookWeeklyPagesChartCard />

      {/* Kompakt Kitap KPI Karoları */}
      <BookStatTilesCard />

      {/* Raf & Kütüphane Dağılımı */}
      <BookShelfBreakdownCard />
    </View>
  );
}

// ---------------------------------------------------------------------------
// YARDIMCI FONKSİYONLAR
// ---------------------------------------------------------------------------

type DayBook = {
  bookId: string;
  title: string;
  pages: number;
  minutes: number;
  startPage: number | null;
  endPage: number | null;
};

/** Bir gündeki okumaları kitap başına toplar (aynı gün iki kez okunan kitap tek satır). */
export function booksReadOn(dateKey: string, books: readonly BookDetailDto[]): DayBook[] {
  return books.flatMap(book => {
    const sessions = book.readingSessions.filter(session => dayKeyOf(session.createdAt) === dateKey);
    if (sessions.length === 0) return [];
    const starts = sessions.map(session => session.startPage).filter((page): page is number => page !== null);
    const ends = sessions.map(session => session.endPage).filter((page): page is number => page !== null);
    return [
      {
        bookId: book.id,
        title: book.title,
        pages: sessions.reduce((sum, session) => sum + (session.pagesRead ?? 0), 0),
        minutes: sessions.reduce((sum, session) => sum + session.durationMinutes, 0),
        startPage: starts.length ? Math.min(...starts) : null,
        endPage: ends.length ? Math.max(...ends) : null,
      },
    ];
  });
}

function pagesOn(dateKey: string, books: readonly BookDetailDto[]): number {
  return booksReadOn(dateKey, books).reduce((sum, item) => sum + item.pages, 0);
}

const styles = themedStyles(() => ({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginLeft: -12,
    marginBottom: 4,
  },
  title: { flex: 1, ...mobileTheme.type.heading, color: mobileTheme.colors.text },

  tabContent: {
    gap: 20,
    paddingBottom: 40,
  },

  // Bölüm Başlıkları ve Gruplama
  sectionGroup: {
    gap: 10,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    paddingHorizontal: 2,
  },
  sectionTitleWithBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  countBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: `${mobileTheme.colors.primary}18`,
  },
  countBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
  },
  sectionTitle: {
    ...mobileTheme.type.title,
    fontSize: 18,
    lineHeight: 22,
    color: mobileTheme.colors.text,
  },
  sectionHint: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },

  // Carousel
  carouselScroll: {
    marginHorizontal: -20,
  },
  carouselContainer: {
    paddingHorizontal: 20,
    gap: 12,
  },
  carouselPagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 8,
  },
  paginationDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.border,
  },
  paginationDotActive: {
    width: 18,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.primary,
  },

  // Boş Okuma Durumu
  emptyReadingCard: {
    gap: 14,
    padding: 16,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderColor: mobileTheme.colors.border,
    borderWidth: 1,
    ...mobileTheme.shadow.card,
  },
  emptyReadingContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  emptyReadingIconWrap: {
    width: 44,
    height: 44,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: `${mobileTheme.colors.primary}12`,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyReadingTextWrap: {
    flex: 1,
    gap: 2,
  },
  emptyReadingTitle: {
    ...mobileTheme.type.body,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  emptyReadingHint: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  emptyReadingBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.primary,
  },
  emptyReadingBtnText: {
    ...mobileTheme.type.caption,
    fontSize: 13,
    fontWeight: "700",
    color: mobileTheme.colors.onPrimary,
  },

  // Bütünleşik Raflar & Filtre Çubuğu
  integratedShelvesBar: {
    gap: 12,
  },
  multiBar: {
    height: 6,
    borderRadius: 3,
    flexDirection: "row",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
    gap: 2,
  },
  barSegment: {
    height: "100%",
    borderRadius: 2,
  },
  shelvesScrollRow: {
    flexDirection: "row",
    gap: 8,
    paddingVertical: 2,
  },
  shelfPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  shelfPillActive: {
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  shelfPillText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
  },
  shelfPillTextActive: {
    color: mobileTheme.colors.primary,
    fontWeight: "700",
  },
  shelfDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  // Arama ve Sıralama
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.lg,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    ...mobileTheme.type.body,
    fontSize: 14,
    color: mobileTheme.colors.text,
    paddingVertical: 2,
  },
  resultBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 2,
  },
  resultText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  sortButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  sortButtonText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },

  bookList: {
    gap: 10,
  },
  pressed: {
    opacity: 0.7,
  },
}));
