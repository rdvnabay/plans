import { useCallback, useDeferredValue, useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { FlatList, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { Screen } from "@/components/Screen";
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
 * Bütünleşik raf dağılımı ve durum filtreleme konsolu, minimal arama ve kart tabanlı liste.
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

  const total = allBooks.length;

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

        {/* Bütünleşik Raf Dağılım Çubuğu ve Entegre Filtre Segmentleri */}
        {summary.data && total > 0 ? (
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

        {/* Minimal Arama Alanı */}
        <View style={styles.search}>
          <Ionicons name="search" size={18} color={mobileTheme.colors.textMuted} />
          <TextInput
            accessibilityLabel="Kitap ara"
            placeholder="Kitap veya yazar ara…"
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
              <Ionicons name="close-circle" size={18} color={mobileTheme.colors.textMuted} />
            </Pressable>
          ) : null}
        </View>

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
            <Ionicons name="swap-vertical" size={15} color={mobileTheme.colors.primaryDeep} />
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
  integratedShelvesBar: {
    gap: 10,
    marginVertical: 4,
  },
  multiBar: {
    height: 4,
    borderRadius: 2,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    flexDirection: "row",
    overflow: "hidden",
    gap: 2,
  },
  barSegment: {
    height: "100%",
    borderRadius: 2,
  },
  shelvesScrollRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  shelfPill: {
    minHeight: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  shelfPillActive: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderColor: mobileTheme.colors.primary,
  },
  shelfPillText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  shelfPillTextActive: {
    color: mobileTheme.colors.primaryDeep,
    fontWeight: "700",
  },
  shelfDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  search: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: mobileTheme.radius.xl,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    marginVertical: 2,
  },
  searchInput: {
    flex: 1,
    minHeight: 42,
    ...mobileTheme.type.body,
    fontSize: 14,
    color: mobileTheme.colors.text,
  },
  resultBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginVertical: 2,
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
  pressed: {
    opacity: 0.75,
  },
}));
