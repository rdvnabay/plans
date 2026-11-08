import { useCallback, useDeferredValue, useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { FlatList, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { Screen } from "@/components/Screen";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { QueryState } from "@/components/ui/QueryState";
import { Sheet } from "@/components/ui/Sheet";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { AddBookForm } from "@/features/library/AddBookForm";
import { BOOK_STATUS, useChangeBookStatus, useLibrarySummary } from "@/features/library/api";
import { BookActionsSheet } from "@/features/library/BookActionsSheet";
import { BOOK_ROW_HEIGHT, BookRow } from "@/features/library/BookRow";
import { ReadingBookSheet } from "@/features/library/ReadingBookSheet";
import {
  bookFilters,
  bookSorts,
  describeResults,
  filterBooks,
  indexBooks,
  type BookFilter,
  type BookSort,
} from "@/features/library/bookList";
import { mobileTheme, themedStyles } from "@/theme";

const CARD_GAP = 10;

/**
 * Tüm kitaplar ekranı:
 * Kütüphane raf istatistikleri, modern arama çubuğu, raf filtreleri,
 * sıralama eylemi ve kart tabanlı liste.
 */
export function AllBooksScreen() {
  const params = useLocalSearchParams<{ focus?: string; filter?: string }>();
  const summary = useLibrarySummary();
  const changeStatus = useChangeBookStatus();
  const initialFilter = bookFilters.some(item => item.value === params.filter) ? (params.filter as BookFilter) : "all";
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<BookFilter>(initialFilter);
  const [sort, setSort] = useState<BookSort>("recent");
  const [selectedBook, setSelectedBook] = useState<BookDetailDto | null>(null);
  const [actionBook, setActionBook] = useState<BookDetailDto | null>(null);
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState<UndoToastState>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  const deferredQuery = useDeferredValue(query);

  const allBooks = useMemo(() => summary.data?.books ?? [], [summary.data]);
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

  const start = useCallback(
    (book: BookDetailDto) =>
      changeStatus.mutate(
        { book, status: BOOK_STATUS.reading },
        { onSuccess: () => setToast({ id: `start-${book.id}`, message: `“${book.title}” okunuyor; iyi okumalar.` }) }
      ),
    [changeStatus]
  );

  const sortLabel = bookSorts.find(item => item.value === sort)!.label;
  const nextSort = () =>
    setSort(bookSorts[(bookSorts.findIndex(item => item.value === sort) + 1) % bookSorts.length]!.value);

  return (
    <View style={styles.root}>
      <Screen scrollable={false}>
        {/* Üst Bar */}
        <View style={styles.header}>
          <IconButton
            icon="arrow-back"
            label="Geri"
            variant="plain"
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/library"))}
          />
          <Text accessibilityRole="header" style={styles.title}>
            Tüm kitaplar
          </Text>
          <IconButton icon="add" label="Kitap ekle" variant="filled" onPress={() => setAdding(true)} />
        </View>

        {/* Kütüphane Raf Özet Sayaçları */}
        {summary.data && allBooks.length > 0 ? (
          <View style={styles.statsStrip}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Tüm kitaplar: ${counts.all}`}
              onPress={() => setFilter("all")}
              style={[styles.statItem, filter === "all" && styles.statItemSelected]}
            >
              <Text style={[styles.statValue, filter === "all" && styles.statValueActive]}>{counts.all}</Text>
              <Text style={styles.statLabel}>Toplam</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Okunuyor: ${counts.reading}`}
              onPress={() => setFilter("reading")}
              style={[styles.statItem, filter === "reading" && styles.statItemSelected]}
            >
              <Text style={[styles.statValue, styles.readingValue]}>{counts.reading}</Text>
              <Text style={styles.statLabel}>Okunuyor</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Okunacak: ${counts.planned}`}
              onPress={() => setFilter("planned")}
              style={[styles.statItem, filter === "planned" && styles.statItemSelected]}
            >
              <Text style={[styles.statValue, filter === "planned" && styles.statValueActive]}>{counts.planned}</Text>
              <Text style={styles.statLabel}>Okunacak</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Bitti: ${counts.done}`}
              onPress={() => setFilter("done")}
              style={[styles.statItem, filter === "done" && styles.statItemSelected]}
            >
              <Text style={[styles.statValue, styles.doneValue]}>{counts.done}</Text>
              <Text style={styles.statLabel}>Bitti</Text>
            </Pressable>
          </View>
        ) : null}

        {/* Arama Alanı */}
        <View style={styles.search}>
          <Ionicons name="search" size={20} color={mobileTheme.colors.textMuted} />
          <TextInput
            accessibilityLabel="Kitap ara"
            placeholder="Kitap adı veya yazar ara…"
            placeholderTextColor={mobileTheme.colors.textMuted}
            value={query}
            onChangeText={setQuery}
            autoFocus={params.focus === "search"}
            autoCorrect={false}
            returnKeyType="search"
            style={styles.searchInput}
          />
          {query ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Aramayı temizle"
              hitSlop={12}
              onPress={() => setQuery("")}
            >
              <Ionicons name="close-circle" size={20} color={mobileTheme.colors.textMuted} />
            </Pressable>
          ) : null}
        </View>

        {/* Raf Filtreleri */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          style={styles.filterScroll}
          contentContainerStyle={styles.filterRow}
        >
          {bookFilters.map(item => (
            <Chip
              key={item.value}
              label={item.label}
              selected={item.value === filter}
              onPress={() => setFilter(item.value)}
            />
          ))}
        </ScrollView>

        {/* Sonuç ve Sıralama Çubuğu */}
        <View style={styles.resultBar}>
          <Text style={styles.muted} accessibilityLiveRegion="polite">
            {summary.data ? describeResults(results.length, { query: deferredQuery, filter }) : ""}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Sıralama: ${sortLabel}, değiştir`}
            onPress={nextSort}
            hitSlop={8}
            style={styles.sort}
          >
            <Ionicons name="swap-vertical" size={16} color={mobileTheme.colors.primaryDeep} />
            <Text style={styles.sortText}>{sortLabel}</Text>
          </Pressable>
        </View>

        {/* Kitap Listesi */}
        <QueryState query={summary} loadingText="Kitapların yükleniyor…">
          {() =>
            results.length === 0 ? (
              <EmptyState
                icon="book-outline"
                title={query ? "Aramaya uygun kitap yok" : "Bu rafta kitap yok"}
                message={
                  query
                    ? "Farklı bir arama terimi deneyebilir veya filtreyi temizleyebilirsin."
                    : "Bu duruma ait kitap bulunmuyor. Yeni bir kitap ekleyebilirsin."
                }
                actionLabel={query ? "Aramayı temizle" : "Kitap ekle"}
                onAction={query ? () => setQuery("") : () => setAdding(true)}
              />
            ) : (
              <FlatList
                data={results}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                  <BookRow
                    book={item}
                    onStart={start}
                    onUpdate={setSelectedBook}
                    onMore={setActionBook}
                    busy={changeStatus.isPending}
                    showStatus={filter === "all"}
                  />
                )}
                getItemLayout={(_, position) => ({
                  length: BOOK_ROW_HEIGHT + CARD_GAP,
                  offset: (BOOK_ROW_HEIGHT + CARD_GAP) * position,
                  index: position,
                })}
                ItemSeparatorComponent={CardGapSeparator}
                initialNumToRender={12}
                maxToRenderPerBatch={16}
                windowSize={9}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                showsVerticalScrollIndicator={false}
                style={styles.list}
                contentContainerStyle={styles.listContent}
              />
            )
          }
        </QueryState>
      </Screen>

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

      {/* Kitap Ekle Paneli */}
      <Sheet visible={adding} title="Kitap ekle" onClose={() => setAdding(false)}>
        {adding ? (
          <AddBookForm
            onSaved={book => {
              setAdding(false);
              setToast({ id: `book-${book.id}`, message: `“${book.title}” rafına eklendi.` });
            }}
          />
        ) : null}
      </Sheet>

      <UndoToast toast={toast} onDismiss={dismissToast} />
    </View>
  );
}

function CardGapSeparator() {
  return <View style={styles.cardGap} />;
}

const styles = themedStyles(() => ({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginLeft: -12,
    marginBottom: -4,
  },
  title: {
    flex: 1,
    ...mobileTheme.type.heading,
    fontSize: 20,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  statsStrip: {
    flexDirection: "row",
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.xl,
    padding: 6,
    gap: 6,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    ...mobileTheme.shadow.card,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.lg,
  },
  statItemSelected: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  statValue: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  statValueActive: {
    color: mobileTheme.colors.text,
  },
  readingValue: {
    color: mobileTheme.colors.primary,
  },
  doneValue: {
    color: mobileTheme.colors.success,
  },
  statLabel: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    marginTop: 2,
  },
  search: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: mobileTheme.radius.xl,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  searchInput: {
    flex: 1,
    minHeight: 44,
    ...mobileTheme.type.body,
    fontSize: 14,
    color: mobileTheme.colors.text,
  },
  filterScroll: {
    flexGrow: 0,
    marginHorizontal: -20,
    marginTop: -4,
  },
  filterRow: {
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
  },
  resultBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginVertical: -4,
  },
  sort: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  sortText: {
    ...mobileTheme.type.label,
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.primaryDeep,
  },
  list: {
    flex: 1,
    marginHorizontal: -20,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  cardGap: {
    height: CARD_GAP,
  },
  muted: {
    flex: 1,
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
}));
