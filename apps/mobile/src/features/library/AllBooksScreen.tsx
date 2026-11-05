import { useCallback, useDeferredValue, useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { FlatList, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { Screen } from "@/components/Screen";
import { Chip } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { QueryState } from "@/components/ui/QueryState";
import { Sheet } from "@/components/ui/Sheet";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { AddBookForm } from "@/features/library/AddBookForm";
import { EditBookForm } from "@/features/library/EditBookForm";
import { BOOK_STATUS, useChangeBookStatus, useDeleteBook, useLibrarySummary } from "@/features/library/api";
import { BOOK_ROW_HEIGHT, BookRow } from "@/features/library/BookRow";
import {
  bookFilters,
  bookSorts,
  describeResults,
  filterBooks,
  indexBooks,
  type BookFilter,
  type BookSort,
} from "@/features/library/bookList";
import { ProgressForm } from "@/features/library/ProgressForm";
import { mobileTheme, themedStyles } from "@/theme";

const ROW_GAP = 1;

/**
 * Tüm kitaplar: Türkçe karakterden bağımsız ad ve yazar araması, raf filtresi ve sıralama.
 * Liste sanallaştırılmıştır; binlerce kitapta da yalnız görünen satırlar çizilir.
 */
export function AllBooksScreen() {
  const params = useLocalSearchParams<{ focus?: string; filter?: string }>();
  const summary = useLibrarySummary();
  const changeStatus = useChangeBookStatus();
  const deleteBook = useDeleteBook();
  const initialFilter = bookFilters.some(item => item.value === params.filter) ? (params.filter as BookFilter) : "all";
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<BookFilter>(initialFilter);
  const [sort, setSort] = useState<BookSort>("recent");
  const [progressBook, setProgressBook] = useState<BookDetailDto | null>(null);
  const [editBook, setEditBook] = useState<BookDetailDto | null>(null);
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState<UndoToastState>(null);
  const dismissToast = useCallback(() => setToast(null), []);
  // Yazarken klavye takılmasın: süzme bir sonraki karede, düşük öncelikle yapılır.
  const deferredQuery = useDeferredValue(query);

  const index = useMemo(() => indexBooks(summary.data?.books ?? []), [summary.data]);
  const results = useMemo(
    () => filterBooks(index, { query: deferredQuery, filter, sort }),
    [index, deferredQuery, filter, sort]
  );

  const start = useCallback(
    (book: BookDetailDto) =>
      changeStatus.mutate(
        { book, status: BOOK_STATUS.reading },
        { onSuccess: () => setToast({ id: `start-${book.id}`, message: `“${book.title}” okunuyor; iyi okumalar.` }) }
      ),
    [changeStatus]
  );
  const finish = useCallback(
    (book: BookDetailDto) =>
      changeStatus.mutate(
        { book, status: BOOK_STATUS.done },
        {
          onSuccess: () =>
            setToast({
              id: `finish-${book.id}`,
              message: `“${book.title}” tamamlandı olarak işaretlendi.`,
              onUndo: () => changeStatus.mutate({ book, status: book.status, currentPage: book.currentPage }),
            }),
        }
      ),
    [changeStatus]
  );
  const abandon = useCallback(
    (book: BookDetailDto) =>
      changeStatus.mutate(
        { book, status: BOOK_STATUS.paused },
        {
          onSuccess: () =>
            setToast({
              id: `abandon-${book.id}`,
              message: `“${book.title}” ara verildi; istediğinde devam edebilirsin.`,
              onUndo: () => changeStatus.mutate({ book, status: book.status }),
            }),
        }
      ),
    [changeStatus]
  );
  const sortLabel = bookSorts.find(item => item.value === sort)!.label;
  const nextSort = () =>
    setSort(bookSorts[(bookSorts.findIndex(item => item.value === sort) + 1) % bookSorts.length]!.value);

  return (
    <View style={styles.root}>
      <Screen scrollable={false}>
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

        <View style={styles.search}>
          <Ionicons name="search" size={20} color={mobileTheme.colors.textMuted} />
          <TextInput
            accessibilityLabel="Kitap ara"
            placeholder="Kitap adı veya yazar"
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

        <QueryState query={summary} loadingText="Kitapların yükleniyor…">
          {() => (
            <FlatList
              data={results}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <BookRow
                  book={item}
                  onStart={start}
                  onUpdate={setProgressBook}
                  onEdit={setEditBook}
                  onFinish={finish}
                  onAbandon={abandon}
                  onDelete={book =>
                    deleteBook.mutate(book.id, {
                      onSuccess: () => setToast({ id: `delete-${book.id}`, message: `“${book.title}” silindi.` }),
                    })
                  }
                  busy={changeStatus.isPending || deleteBook.isPending}
                  showStatus={filter === "all"}
                />
              )}
              getItemLayout={(_, position) => ({
                length: BOOK_ROW_HEIGHT + ROW_GAP,
                offset: (BOOK_ROW_HEIGHT + ROW_GAP) * position,
                index: position,
              })}
              ItemSeparatorComponent={Separator}
              initialNumToRender={12}
              maxToRenderPerBatch={16}
              windowSize={9}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
              style={styles.list}
              contentContainerStyle={styles.listContent}
            />
          )}
        </QueryState>
      </Screen>

      <Sheet visible={progressBook !== null} title={progressBook?.title ?? ""} onClose={() => setProgressBook(null)}>
        {progressBook ? (
          <ProgressForm
            key={`${progressBook.id}-${progressBook.currentPage}`}
            book={progressBook}
            onSaved={message => {
              setProgressBook(null);
              setToast({ id: `read-${Date.now()}`, message });
            }}
          />
        ) : null}
      </Sheet>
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
      <Sheet visible={editBook !== null} title="Kitabı düzenle" onClose={() => setEditBook(null)}>
        {editBook ? (
          <EditBookForm
            key={editBook.id}
            book={editBook}
            onSaved={book => {
              setEditBook(null);
              setToast({ id: `edit-${book.id}`, message: `“${book.title}” bilgileri güncellendi.` });
            }}
          />
        ) : null}
      </Sheet>
      <UndoToast toast={toast} onDismiss={dismissToast} />
    </View>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = themedStyles(() => ({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: 4, marginLeft: -12, marginBottom: -8 },
  title: { flex: 1, ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  search: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  searchInput: { flex: 1, minHeight: 48, ...mobileTheme.type.body, color: mobileTheme.colors.text },
  filterScroll: { flexGrow: 0, marginHorizontal: -20, marginTop: -8 },
  filterRow: { alignItems: "center", gap: 8, paddingHorizontal: 20 },
  resultBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginVertical: -8,
  },
  sort: { minHeight: mobileTheme.touchTarget.min, flexDirection: "row", alignItems: "center", gap: 4 },
  sortText: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep },
  list: { flex: 1, marginHorizontal: -20 },
  listContent: { paddingHorizontal: 20, paddingBottom: 24 },
  separator: { height: ROW_GAP, backgroundColor: mobileTheme.colors.border },
  muted: { flex: 1, ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));
