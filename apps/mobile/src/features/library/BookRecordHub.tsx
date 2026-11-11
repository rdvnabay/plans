import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { AddBookForm } from "@/features/library/AddBookForm";
import { BOOK_STATUS } from "@/features/library/api";
import { BookCover } from "@/features/library/BookCover";
import { mobileTheme, themedStyles } from "@/theme";

type Mode = "progress" | "add";

type BookRecordHubProps = {
  books: readonly BookDetailDto[];
  onSelectBookForProgress: (book: BookDetailDto) => void;
  onBookAdded: (book: BookDetailDto) => void;
  initialMode?: Mode;
  hideModeTabs?: boolean;
};

/**
 * Kitap Hızlı Kayıt Merkezi:
 * Modülün tek kayıt giriş kapısı. Okunan kitaplara tek dokunuşla sayfa ilerlemesi girme
 * ve kitaplığa hızlıca yeni eser ekleme işlemlerini pürüzsüz UX ile sunar.
 */
export function BookRecordHub({
  books,
  onSelectBookForProgress,
  onBookAdded,
  initialMode = "progress",
  hideModeTabs = false,
}: BookRecordHubProps) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [query, setQuery] = useState("");

  const readingBooks = useMemo(() => books.filter(b => b.status === BOOK_STATUS.reading), [books]);
  const otherBooks = useMemo(() => books.filter(b => b.status !== BOOK_STATUS.reading), [books]);

  const search = query.trim().toLocaleLowerCase("tr-TR");
  const filteredOtherBooks = useMemo(() => {
    if (!search) return otherBooks;
    return otherBooks.filter(
      b =>
        b.title.toLocaleLowerCase("tr-TR").includes(search) ||
        (b.author && b.author.toLocaleLowerCase("tr-TR").includes(search))
    );
  }, [otherBooks, search]);

  return (
    <View style={styles.root}>
      {/* 1. Üst Mod Seçimi: İlerleme Kaydet vs. Yeni Kitap */}
      {!hideModeTabs ? (
        <View style={styles.modeTabs}>
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: mode === "progress" }}
            onPress={() => setMode("progress")}
            style={[styles.modeTab, mode === "progress" && styles.modeTabActive]}
          >
            <Ionicons
              name={mode === "progress" ? "flash" : "flash-outline"}
              size={18}
              color={mode === "progress" ? mobileTheme.colors.onPrimary : mobileTheme.colors.text}
            />
            <Text style={[styles.modeTabText, mode === "progress" && styles.modeTabTextActive]}>İlerleme Gir</Text>
          </Pressable>

          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: mode === "add" }}
            onPress={() => setMode("add")}
            style={[styles.modeTab, mode === "add" && styles.modeTabActive]}
          >
            <Ionicons
              name={mode === "add" ? "add-circle" : "add-circle-outline"}
              size={18}
              color={mode === "add" ? mobileTheme.colors.onPrimary : mobileTheme.colors.text}
            />
            <Text style={[styles.modeTabText, mode === "add" && styles.modeTabTextActive]}>Yeni Kitap</Text>
          </Pressable>
        </View>
      ) : null}

      {mode === "progress" ? (
        <View style={styles.container}>
          {books.length === 0 ? (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconWrap}>
                <Ionicons name="book-outline" size={32} color={mobileTheme.colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>Kitaplığın henüz boş</Text>
              <Text style={styles.emptySubtitle}>
                İlerleme girmek için önce kütüphanene okuduğun veya okumak istediğin bir kitap ekle.
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Yeni kitap ekle"
                onPress={() => setMode("add")}
                style={styles.emptyButton}
              >
                <Ionicons name="add" size={18} color={mobileTheme.colors.onPrimary} />
                <Text style={styles.emptyButtonText}>Yeni Kitap Ekle</Text>
              </Pressable>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollList}>
              {/* Aktif Okunan Kitaplar */}
              {readingBooks.length > 0 ? (
                <View style={styles.sectionGroup}>
                  <View style={styles.sectionHeaderRow}>
                    <Ionicons name="flame" size={16} color={mobileTheme.colors.primary} />
                    <Text style={styles.sectionTitle}>Şu An Okudukların</Text>
                    <Text style={styles.sectionCount}>({readingBooks.length})</Text>
                  </View>

                  <View style={styles.cardsList}>
                    {readingBooks.map(book => {
                      const percent = Math.min(100, Math.round((book.currentPage / (book.totalPages || 1)) * 100));
                      const remaining = Math.max(0, book.totalPages - book.currentPage);

                      return (
                        <Pressable
                          key={book.id}
                          accessibilityRole="button"
                          accessibilityLabel={`${book.title}, ${book.currentPage} / ${book.totalPages} sayfa. İlerleme gir.`}
                          onPress={() => onSelectBookForProgress(book)}
                          style={({ pressed }) => [styles.readingCard, pressed && styles.cardPressed]}
                        >
                          <BookCover title={book.title} size="sm" />
                          <View style={styles.cardDetails}>
                            <Text numberOfLines={1} style={styles.bookTitle}>
                              {book.title}
                            </Text>
                            <Text numberOfLines={1} style={styles.bookAuthor}>
                              {book.author ?? "Yazar belirtilmemiş"}
                            </Text>

                            <View style={styles.pageMetaRow}>
                              <Text style={styles.pageText}>
                                <Text style={styles.pageHighlight}>{book.currentPage}</Text> / {book.totalPages} sayfa
                              </Text>
                              <Text style={styles.remainingText}>{remaining} sayfa kaldı</Text>
                            </View>

                            {/* Mini İlerleme Çubuğu */}
                            <View style={styles.progressBarTrack}>
                              <View style={[styles.progressBarFill, { width: `${percent}%` }]} />
                            </View>
                          </View>

                          <View style={styles.actionPill}>
                            <Text style={styles.actionPillText}>+{percent}%</Text>
                            <Ionicons name="chevron-forward" size={14} color={mobileTheme.colors.primary} />
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ) : null}

              {/* Kitaplığındaki Diğer Kitaplar */}
              {otherBooks.length > 0 ? (
                <View style={styles.sectionGroup}>
                  <View style={styles.sectionHeaderRow}>
                    <Ionicons name="library-outline" size={16} color={mobileTheme.colors.textMuted} />
                    <Text style={styles.sectionTitle}>Kitaplığındaki Diğer Eserler</Text>
                    <Text style={styles.sectionCount}>({otherBooks.length})</Text>
                  </View>

                  {otherBooks.length > 4 ? (
                    <View style={styles.searchBox}>
                      <Ionicons name="search" size={16} color={mobileTheme.colors.textMuted} />
                      <TextInput
                        accessibilityLabel="Kitap ara"
                        placeholder="Kitap veya yazar ara…"
                        placeholderTextColor={mobileTheme.colors.textMuted}
                        value={query}
                        onChangeText={setQuery}
                        style={styles.searchInput}
                        autoCorrect={false}
                      />
                      {query ? (
                        <Pressable hitSlop={8} onPress={() => setQuery("")}>
                          <Ionicons name="close-circle" size={16} color={mobileTheme.colors.textMuted} />
                        </Pressable>
                      ) : null}
                    </View>
                  ) : null}

                  <View style={styles.otherBooksList}>
                    {filteredOtherBooks.map(book => (
                      <Pressable
                        key={book.id}
                        accessibilityRole="button"
                        accessibilityLabel={`${book.title}. Seç.`}
                        onPress={() => onSelectBookForProgress(book)}
                        style={({ pressed }) => [styles.otherBookRow, pressed && styles.cardPressed]}
                      >
                        <BookCover title={book.title} size="sm" />
                        <View style={styles.otherBookDetails}>
                          <Text numberOfLines={1} style={styles.otherBookTitle}>
                            {book.title}
                          </Text>
                          <Text numberOfLines={1} style={styles.otherBookAuthor}>
                            {book.author ?? "Yazar belirtilmemiş"} · {book.totalPages} sayfa
                          </Text>
                        </View>
                        <View style={styles.selectPill}>
                          <Text style={styles.selectPillText}>Seç</Text>
                        </View>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ) : null}
            </ScrollView>
          )}
        </View>
      ) : (
        <View style={styles.addFormContainer}>
          <AddBookForm onSaved={onBookAdded} />
        </View>
      )}
    </View>
  );
}

const styles = themedStyles(() => ({
  root: {
    gap: 16,
    paddingBottom: 16,
  },
  modeTabs: {
    flexDirection: "row",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.lg,
    padding: 4,
    gap: 4,
  },
  modeTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
  },
  modeTabActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  modeTabText: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontSize: 13,
  },
  modeTabTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  container: {
    gap: 16,
  },
  scrollList: {
    gap: 16,
    paddingBottom: 24,
  },
  sectionGroup: {
    gap: 10,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  sectionCount: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontSize: 12,
  },
  cardsList: {
    gap: 8,
  },
  readingCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    ...mobileTheme.shadow.card,
  },
  cardPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.99 }],
  },
  cardDetails: {
    flex: 1,
    gap: 4,
  },
  bookTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontSize: 14,
  },
  bookAuthor: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontSize: 12,
  },
  pageMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 2,
  },
  pageText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontSize: 11,
  },
  pageHighlight: {
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  remainingText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontSize: 11,
  },
  progressBarTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
    marginTop: 2,
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 2,
    backgroundColor: mobileTheme.colors.primary,
  },
  actionPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  actionPillText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
    fontSize: 11,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  searchInput: {
    flex: 1,
    ...mobileTheme.type.body,
    fontSize: 13,
    color: mobileTheme.colors.text,
    paddingVertical: 2,
  },
  otherBooksList: {
    gap: 6,
  },
  otherBookRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  otherBookDetails: {
    flex: 1,
    gap: 2,
  },
  otherBookTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontSize: 13,
  },
  otherBookAuthor: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontSize: 11,
  },
  selectPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  selectPillText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.text,
    fontSize: 11,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 32,
    paddingHorizontal: 16,
    gap: 12,
  },
  emptyIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    ...mobileTheme.type.title,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  emptySubtitle: {
    ...mobileTheme.type.caption,
    textAlign: "center",
    color: mobileTheme.colors.textMuted,
    lineHeight: 18,
    maxWidth: 280,
  },
  emptyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: mobileTheme.colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: mobileTheme.radius.md,
    marginTop: 6,
  },
  emptyButtonText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.onPrimary,
  },
  addFormContainer: {
    paddingTop: 4,
  },
}));
