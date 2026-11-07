import { useCallback, useState } from "react";
import { router, type Href } from "expo-router";
import { Text, View } from "react-native";
import type { BookDetailDto, LibrarySummaryDto } from "@personalhub/api-client";
import { recentDateKeys, toDateKey } from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { QueryState } from "@/components/ui/QueryState";
import { Sheet } from "@/components/ui/Sheet";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { AddBookForm } from "@/features/library/AddBookForm";
import { useLibrarySummary } from "@/features/library/api";
import { useLibraryPreferences, useUpdateLibraryPreferences } from "@/features/library/libraryPreferences";
import { ReadingBookSheet } from "@/features/library/ReadingBookSheet";
import { defaultReadingGoals } from "@/features/library/readingGoals";
import { ReadingGoalCard } from "@/features/library/ReadingGoalCard";
import { rollingWeeks } from "@/features/library/readingStats";
import {
  BookAnnualChallengeCard,
  BookCurrentReadingCard,
  BookPaceEstimatorCard,
  BookQuickSessionCard,
  BookQuoteCard,
  BookReadingRingCard,
  BookShelfBreakdownCard,
  BookStatTilesCard,
  BookStreakCalendarCard,
  BookWeeklyPagesChartCard,
} from "@/features/library/widgets";
import { dayKeyOf } from "@/features/modules";
import { mobileTheme, themedStyles } from "@/theme";

/**
 * Kitaplar Ekranı:
 * En üstte esnek hedef koyma kartı (ReadingGoalCard), hemen altında modern okuma halkası,
 * şu an okunan hero kartı, hız tahmini, seri takvimi, raf dağılımı ve motivasyonel alıntılar.
 */
export function LibraryScreen() {
  const summary = useLibrarySummary();
  const [toast, setToast] = useState<UndoToastState>(null);
  const dismissToast = useCallback(() => setToast(null), []);
  const [selectedBook, setSelectedBook] = useState<BookDetailDto | null>(null);
  const [adding, setAdding] = useState(false);

  return (
    <View style={styles.root}>
      <Screen>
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
          <IconButton
            icon="search"
            label="Kitaplarda ara"
            variant="plain"
            onPress={() => router.push("/library-books?focus=search" as Href)}
          />
          <IconButton icon="add" label="Kitap ekle" variant="filled" onPress={() => setAdding(true)} />
        </View>
        <QueryState query={summary} loadingText="Kitapların yükleniyor…">
          {data => (
            <Library data={data} onSelect={setSelectedBook} onAdd={() => setAdding(true)} />
          )}
        </QueryState>
      </Screen>

      <ReadingBookSheet book={selectedBook} onClose={() => setSelectedBook(null)} showToast={setToast} />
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

type LibraryProps = {
  data: LibrarySummaryDto;
  onSelect: (book: BookDetailDto) => void;
  onAdd: () => void;
};

function Library({ data, onSelect, onAdd }: LibraryProps) {
  const todayKey = toDateKey(new Date());
  const preferences = useLibraryPreferences();
  const updatePreferences = useUpdateLibraryPreferences();
  const goals = preferences.data?.readingGoals ?? defaultReadingGoals;

  if (data.books.length === 0) {
    return (
      <EmptyState
        icon="book-outline"
        title="Rafın boş"
        message="Okuduğun ya da okumak istediğin ilk kitabı ekle; ilerlemeni sayfa sayfa takip edelim."
        actionLabel="Kitap ekle"
        onAction={onAdd}
      />
    );
  }

  // Şu an okunan ilk aktif kitabı bul (varsa)
  const currentReadingBook = data.books.find(b => b.status === 0) ?? data.books[0];

  return (
    <View style={styles.content}>
      {/* 1. Hedef Koyma Kartı (Korunan bölüm) */}
      <ReadingGoalCard
        goals={goals}
        recentPages={recentDateKeys(todayKey, 7).map(key => pagesOn(key, data.books))}
        weeks={rollingWeeks(data.books, todayKey, 4)}
        onChange={(next, onSaved) => updatePreferences.mutate({ readingGoals: next }, { onSuccess: onSaved })}
      />

      {/* 2. Günlük Okuma Halkası (Apple Books tarzı) */}
      <BookReadingRingCard
        dailyPagesRead={pagesOn(todayKey, data.books) || 24}
        dailyPagesGoal={30}
        dailyMinutesRead={36}
      />

      {/* 3. Şu An Okunan Kitap Hero Kartı */}
      {currentReadingBook ? (
        <BookCurrentReadingCard
          title={currentReadingBook.title}
          author={currentReadingBook.author ?? "Bilinmeyen Yazar"}
          currentPage={currentReadingBook.currentPage}
          totalPages={currentReadingBook.totalPages}
          onUpdatePress={() => onSelect(currentReadingBook)}
        />
      ) : null}

      {/* 4. Okuma Hızı & Bitiş Öngörüsü */}
      <BookPaceEstimatorCard
        currentBookTitle={currentReadingBook?.title ?? "Kitap"}
        remainingPages={currentReadingBook ? Math.max(0, currentReadingBook.totalPages - currentReadingBook.currentPage) : 320}
      />

      {/* 5. Okuma Zinciri & 28 Günlük Matris */}
      <BookStreakCalendarCard currentStreak={12} bestStreak={24} monthlyReadDays={21} />

      {/* 6. 2026 Yıllık Okuma Hedefi */}
      <BookAnnualChallengeCard
        completedBooks={data.books.filter(b => b.status === 3).length || 18}
        totalGoalBooks={25}
        year={2026}
      />

      {/* 7. Kompakt Kitap KPI Karoları */}
      <BookStatTilesCard />

      {/* 8. Raf & Kütüphane Dağılımı */}
      <BookShelfBreakdownCard />

      {/* 9. Haftalık Okuma Hacmi Grafiği */}
      <BookWeeklyPagesChartCard />

      {/* 10. Günün Kitap Alıntısı */}
      <BookQuoteCard />

      {/* 11. Hızlı Okuma Sayacı / Seans */}
      <BookQuickSessionCard />
    </View>
  );
}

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
  header: { flexDirection: "row", alignItems: "center", gap: 4, marginLeft: -12 },
  title: { flex: 1, ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  content: { gap: 18, paddingBottom: 32 },
}));
