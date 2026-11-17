import { useCallback, useDeferredValue, useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { FlatList, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import type { BookDetailDto, LibrarySummaryDto } from "@personalhub/api-client";
import { toDateKey } from "@personalhub/shared";
import { TabBarScreenProvider } from "@/components/Screen";
import { TabPager } from "@/components/TabPager";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { FloatingActionButton } from "@/components/ui/FloatingActionButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { QueryState } from "@/components/ui/QueryState";
import { Sheet } from "@/components/ui/Sheet";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { AddBookForm } from "@/features/library/AddBookForm";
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
import { BOOK_ROW_HEIGHT, BookRow } from "@/features/library/BookRow";
import { LibraryBottomNav, type LibraryTab } from "@/features/library/LibraryBottomNav";
import { TodayAreaPlanWidget } from "@/features/plan";
import { useLibraryPreferences, useUpdateLibraryPreferences } from "@/features/library/libraryPreferences";
import { ReadingBookSheet } from "@/features/library/ReadingBookSheet";
import { defaultReadingGoals } from "@/features/library/readingGoals";
import { ReadingGoalForm } from "@/features/library/ReadingGoalCard";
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
 * 4 Sekmeli Bağlamsal Alt Gezinme & Bağlamsal Hızlı Ekleme (FAB):
 * 1. Okuma (reading): Şu An Okunan (Hero), Günün Alıntısı, Günün Hedefi (Halka), Bitiş Öngörüsü -> FAB: Mevcut kitaplardan ilerleme ekle
 * 2. Kitaplık (shelves): Raf Filtreleri, Çok Renkli Dağılım Çizgisi, Arama & Sıralama, Kitap Kartları -> FAB: Yeni kitap ekle
 * 3. Hedefler (goals): Yıllık Okuma Hedefi, 28 Günlük Seri Matrisi -> FAB: Okuma hedefi belirle
 * 4. Analiz (analytics): Haftalık Okuma Grafiği, KPI Karoları, Raf Dağılımı, Okuma Hızı -> FAB: Gizli
 */
const LIBRARY_TABS: readonly LibraryTab[] = ["reading", "shelves", "goals", "analytics"];
const CARD_GAP = 10;

function CardGapSeparator() {
  return <View style={{ height: CARD_GAP }} />;
}

export function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const summary = useLibrarySummary();
  const preferences = useLibraryPreferences();
  const updatePreferences = useUpdateLibraryPreferences();
  const goals = preferences.data?.readingGoals ?? defaultReadingGoals;

  const [tab, setTab] = useState<LibraryTab>("reading");
  const [shelvesFilter, setShelvesFilter] = useState<BookFilter>("all");
  const [progressPickerOpen, setProgressPickerOpen] = useState(false);
  const [addBookOpen, setAddBookOpen] = useState(false);
  const [goalFormOpen, setGoalFormOpen] = useState(false);
  const [toast, setToast] = useState<UndoToastState>(null);
  const dismissToast = useCallback(() => setToast(null), []);
  const [selectedBook, setSelectedBook] = useState<BookDetailDto | null>(null);
  const [actionBook, setActionBook] = useState<BookDetailDto | null>(null);

  const handleFabPress = () => {
    if (tab === "goals") {
      setGoalFormOpen(true);
      return;
    }
    if (tab === "shelves") {
      setAddBookOpen(true);
      return;
    }
    if (tab === "reading") {
      setProgressPickerOpen(true);
      return;
    }
  };

  const fabConfig =
    tab === "goals"
      ? { label: "Hedef Ekle", hint: "Okuma hedefi belirleme formunu açar" }
      : tab === "shelves"
        ? { label: "Yeni Kitap Ekle", hint: "Kitaplığa yeni kitap ekleme formunu açar" }
        : { label: "İlerleme Ekle", hint: "Mevcut kitaplardan okuma ilerlemesi ekler" };

  return (
    <TabBarScreenProvider value>
      <View style={styles.root}>
        <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
          <View style={styles.headerWrapper}>
            <ScreenHeader showBack title="Kitaplar" />
          </View>

          <QueryState query={summary} loadingText="Kitapların yükleniyor…">
            {data => (
              <View style={styles.workspace}>
                <TabPager tabs={LIBRARY_TABS} activeTab={tab} onSelectTab={setTab}>
                  {currentTab =>
                    currentTab === "shelves" ? (
                      <LibraryShelvesTab
                        data={data}
                        filter={shelvesFilter}
                        onFilterChange={setShelvesFilter}
                        onSelectBook={setSelectedBook}
                        onActionBook={setActionBook}
                        onOpenAddBook={() => setAddBookOpen(true)}
                        showToast={setToast}
                      />
                    ) : (
                      <ScrollView
                        contentContainerStyle={[styles.tabScrollContent, { paddingBottom: 88 }]}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                      >
                        {currentTab === "reading" && (
                          <LibraryReadingTab
                            data={data}
                            onSelectBook={setSelectedBook}
                            onOpenProgressPicker={() => setProgressPickerOpen(true)}
                            onOpenAddBook={() => setAddBookOpen(true)}
                            onNavigateToShelves={targetFilter => {
                              setShelvesFilter(targetFilter);
                              setTab("shelves");
                            }}
                          />
                        )}
                        {currentTab === "goals" && <LibraryGoalsTab data={data} />}
                        {currentTab === "analytics" && <LibraryAnalyticsTab data={data} />}
                      </ScrollView>
                    )
                  }
                </TabPager>
              </View>
            )}
          </QueryState>
        </SafeAreaView>

        {/* Sağ altta yüzen dairesel Hızlı Ekle (FAB) butonu - Analiz sekmesinde gösterilmez */}
        {tab !== "analytics" && (
          <FloatingActionButton
            label={fabConfig.label}
            hint={fabConfig.hint}
            onPress={handleFabPress}
            bottomOffset={68 + insets.bottom + 16}
          />
        )}

        {/* Bağlamsal Alt Gezinme Barı */}
        <LibraryBottomNav activeTab={tab} onSelectTab={setTab} />

        {/* Mevcut Kitaplardan İlerleme Ekleme Paneli */}
        <Sheet visible={progressPickerOpen} title="Okuma İlerlemesi Ekle" onClose={() => setProgressPickerOpen(false)}>
          {summary.data ? (
            <BookRecordHub
              books={summary.data.books}
              initialMode="progress"
              hideModeTabs
              onSelectBookForProgress={book => {
                setProgressPickerOpen(false);
                setSelectedBook(book);
              }}
              onBookAdded={book => {
                setProgressPickerOpen(false);
                setToast({ id: `book-${book.id}`, message: `“${book.title}” kitaplığına eklendi.` });
              }}
            />
          ) : null}
        </Sheet>

        {/* Yeni Kitap Ekleme Paneli */}
        <Sheet visible={addBookOpen} title="Yeni Kitap Ekle" onClose={() => setAddBookOpen(false)}>
          <AddBookForm
            onSaved={book => {
              setAddBookOpen(false);
              setToast({ id: `book-${book.id}`, message: `“${book.title}” kitaplığına eklendi.` });
            }}
          />
        </Sheet>

        {/* Okuma Hedefi Belirleme Paneli */}
        <Sheet visible={goalFormOpen} title="Okuma Hedefi" onClose={() => setGoalFormOpen(false)}>
          <ReadingGoalForm
            goals={goals}
            initialApproach={goals.approach ?? "tiered"}
            onSave={next => {
              updatePreferences.mutate(
                { readingGoals: next },
                {
                  onSuccess: () => {
                    setGoalFormOpen(false);
                    setToast({ id: `goal-${Date.now()}`, message: "Okuma hedefin kaydedildi." });
                  },
                }
              );
            }}
          />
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
  onOpenProgressPicker: () => void;
  onOpenAddBook: () => void;
  onNavigateToShelves: (filter: BookFilter) => void;
};

function LibraryReadingTab({
  data,
  onSelectBook,
  onOpenProgressPicker,
  onOpenAddBook,
  onNavigateToShelves,
}: LibraryReadingTabProps) {
  const todayKey = toDateKey(new Date());

  const readingBooks = useMemo(() => data.books.filter(b => b.status === BOOK_STATUS.reading), [data.books]);
  const displayedReadingBooks = useMemo(() => readingBooks.slice(0, 5), [readingBooks]);
  const pagesToday = useMemo(() => pagesOn(todayKey, data.books), [todayKey, data.books]);
  const minutesToday = useMemo(() => {
    return data.books.reduce((acc, book) => {
      const todaySessions = book.readingSessions.filter(s => dayKeyOf(s.createdAt) === todayKey);
      return acc + todaySessions.reduce((sum, s) => sum + s.durationMinutes, 0);
    }, 0);
  }, [data.books, todayKey]);

  const handleSelectReadingBook = useCallback(
    (selected: { id: string }) => {
      const found = readingBooks.find(book => book.id === selected.id);
      if (found) {
        onSelectBook(found);
      }
    },
    [readingBooks, onSelectBook]
  );

  if (data.books.length === 0) {
    return (
      <EmptyState
        icon="book-outline"
        title="Rafın boş"
        message="Okuduğun ya da okumak istediğin ilk kitabı ekle; ilerlemeni sayfa sayfa takip edelim."
        actionLabel="Kitap ekle"
        onAction={onOpenAddBook}
      />
    );
  }

  return (
    <View style={styles.tabContent}>
      {/* Günün Planı Odak Kartı (Kitaplar) */}
      <TodayAreaPlanWidget module="library" />

      {/* 1. ŞU AN OKUNAN (Tek Kart İçinde Çoklu Kitap Geçişli Hero Bölümü) */}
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

          <Text style={styles.sectionHint}>
            {readingBooks.length > 1 ? "Sağa sola kaydırarak geçiş yap" : "Kaldığın yerden devam et"}
          </Text>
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
              onPress={onOpenProgressPicker}
              accessibilityRole="button"
              accessibilityLabel="Kitap seç veya ekle"
            >
              <Ionicons name="add" size={16} color={mobileTheme.colors.onPrimary} />
              <Text style={styles.emptyReadingBtnText}>Kitap Ekle / Seç</Text>
            </Pressable>
          </Card>
        ) : (
          <>
            <BookCurrentReadingCard books={displayedReadingBooks} onSelectBook={handleSelectReadingBook} />
            {readingBooks.length > 5 ? (
              <Pressable
                style={({ pressed }) => [styles.moreReadingBtn, pressed && styles.pressed]}
                onPress={() => onNavigateToShelves("reading")}
                accessibilityRole="button"
                accessibilityLabel={`Okunuyor rafındaki tüm ${readingBooks.length} kitabı gör`}
              >
                <View style={styles.moreReadingLeft}>
                  <Ionicons name="albums-outline" size={18} color={mobileTheme.colors.primary} />
                  <Text style={styles.moreReadingText}>
                    Okunuyor rafındaki diğer {readingBooks.length - 5} kitabı gör
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textMuted} />
              </Pressable>
            ) : null}
          </>
        )}
      </View>

      {/* 2. GÜNLÜK RİTİM & ALIŞKANLIK HALKASI */}
      <View style={styles.sectionGroup}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Günün Hedefi</Text>
          <Text style={styles.sectionHint}>Günlük okuma ritmin</Text>
        </View>

        <BookReadingRingCard dailyPagesRead={pagesToday} dailyPagesGoal={30} dailyMinutesRead={minutesToday} />
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// 2. SEKME: KİTAPLIK (TÜM RAFLAR, ARAMA, SIRALAMA & SANALLAŞTIRILMIŞ LİSTE)
// ---------------------------------------------------------------------------

type LibraryShelvesTabProps = {
  data: LibrarySummaryDto;
  filter: BookFilter;
  onFilterChange: (filter: BookFilter) => void;
  onSelectBook: (book: BookDetailDto) => void;
  onActionBook: (book: BookDetailDto) => void;
  onOpenAddBook: () => void;
  showToast: (toast: NonNullable<UndoToastState>) => void;
};

function LibraryShelvesTab({
  data,
  filter,
  onFilterChange,
  onSelectBook,
  onActionBook,
  onOpenAddBook,
  showToast,
}: LibraryShelvesTabProps) {
  const changeStatus = useChangeBookStatus();
  const [query, setQuery] = useState("");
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
  const nextSort = useCallback(
    () => setSort(prev => bookSorts[(bookSorts.findIndex(item => item.value === prev) + 1) % bookSorts.length]!.value),
    []
  );

  const renderItem = useCallback(
    ({ item }: { item: BookDetailDto }) => (
      <BookRow
        book={item}
        onStart={start}
        onUpdate={onSelectBook}
        onMore={onActionBook}
        showStatus={filter === "all"}
      />
    ),
    [start, onSelectBook, onActionBook, filter]
  );

  const keyExtractor = useCallback((item: BookDetailDto) => item.id, []);

  const getItemLayout = useCallback(
    (_: unknown, indexNumber: number) => ({
      length: BOOK_ROW_HEIGHT + CARD_GAP,
      offset: (BOOK_ROW_HEIGHT + CARD_GAP) * indexNumber,
      index: indexNumber,
    }),
    []
  );

  const renderHeader = useMemo(
    () => (
      <View style={styles.shelvesHeaderContent}>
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
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.shelvesScrollRow}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tümü"
                onPress={() => onFilterChange("all")}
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
                onPress={() => onFilterChange("reading")}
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
                onPress={() => onFilterChange("planned")}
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
                onPress={() => onFilterChange("done")}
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
                onPress={() => onFilterChange("paused")}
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
            <Ionicons name="swap-vertical" size={15} color={mobileTheme.colors.primaryDeep} />
            <Text style={styles.sortButtonText}>{sortLabel}</Text>
          </Pressable>
        </View>
      </View>
    ),
    [total, counts, filter, onFilterChange, query, deferredQuery, results.length, sortLabel, nextSort]
  );

  const renderEmpty = useMemo(
    () => (
      <EmptyState
        icon="book-outline"
        title={query ? "Aramaya uygun kitap yok" : "Bu rafta kitap yok"}
        message={
          query
            ? "Farklı bir arama terimi deneyebilir veya filtreyi temizleyebilirsin."
            : "Bu duruma ait kitap bulunmuyor. Yeni bir kitap ekleyebilirsin."
        }
        actionLabel={query ? "Aramayı temizle" : "Kitap ekle"}
        onAction={query ? () => setQuery("") : onOpenAddBook}
      />
    ),
    [query, onOpenAddBook]
  );

  return (
    <FlatList
      data={results}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      getItemLayout={getItemLayout}
      ItemSeparatorComponent={CardGapSeparator}
      ListHeaderComponent={renderHeader}
      ListEmptyComponent={renderEmpty}
      initialNumToRender={12}
      maxToRenderPerBatch={16}
      windowSize={9}
      removeClippedSubviews
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.tabScrollContent, { paddingBottom: 88 }]}
      style={styles.workspace}
    />
  );
}

// ---------------------------------------------------------------------------
// 3. SEKME: HEDEFLER (YILLIK MEYDAN OKUMA, ALIŞKANLIK MATRİSİ & HEDEFLER)
// ---------------------------------------------------------------------------

type LibraryGoalsTabProps = {
  data: LibrarySummaryDto;
};

function LibraryGoalsTab({ data }: LibraryGoalsTabProps) {
  const completedBooksCount = data.books.filter(b => b.status === BOOK_STATUS.done).length;

  return (
    <View style={styles.tabContent}>
      {/* Yıllık Okuma Hedefi */}
      <BookAnnualChallengeCard completedBooks={completedBooksCount} year={new Date().getFullYear()} />

      {/* Okuma Zinciri & Alışkanlık Matrisi (API Uyarısı) */}
      <BookStreakCalendarCard />
    </View>
  );
}

// ---------------------------------------------------------------------------
// 4. SEKME: ANALİZ (GRAFİKLER, KPI KAROLARI & RAF DAĞILIMI)
// ---------------------------------------------------------------------------

function LibraryAnalyticsTab({ data }: { data: LibrarySummaryDto }) {
  return (
    <View style={styles.tabContent}>
      {/* Haftalık Okuma Hacmi Grafiği */}
      <BookWeeklyPagesChartCard books={data.books} />

      {/* Kompakt Kitap KPI Karoları */}
      <BookStatTilesCard books={data.books} />

      {/* Raf & Kütüphane Dağılımı */}
      <BookShelfBreakdownCard books={data.books} />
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
  root: { flex: 1, backgroundColor: mobileTheme.colors.background },
  safeArea: { flex: 1, backgroundColor: mobileTheme.colors.background },
  headerWrapper: { paddingHorizontal: 20, paddingTop: 16 },
  workspace: { flex: 1, backgroundColor: mobileTheme.colors.background },
  tabScrollContent: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 8, gap: 20 },
  tabContent: {
    gap: 20,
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
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  countBadgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
  },
  sectionTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  sectionHint: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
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
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyReadingTextWrap: {
    flex: 1,
    gap: 2,
  },
  emptyReadingTitle: {
    ...mobileTheme.type.bodyStrong,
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
    ...mobileTheme.type.label,
    color: mobileTheme.colors.onPrimary,
  },

  // Okunuyor Rafı Yönlendirme Düğmesi
  moreReadingBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderColor: mobileTheme.colors.border,
    borderWidth: 1,
    marginTop: -2,
  },
  moreReadingLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  moreReadingText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
  },

  // Bütünleşik Raflar & Filtre Çubuğu
  shelvesHeaderContent: {
    gap: 16,
    marginBottom: 12,
  },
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
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textMuted,
  },
  shelfPillTextActive: {
    color: mobileTheme.colors.primaryDeep,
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
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
  },

  bookList: {
    gap: 10,
  },
  pressed: {
    opacity: 0.7,
  },
}));
