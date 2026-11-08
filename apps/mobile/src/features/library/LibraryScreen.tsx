import { useCallback, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import { Pressable, Text, View } from "react-native";
import type { BookDetailDto, LibrarySummaryDto } from "@personalhub/api-client";
import { recentDateKeys, toDateKey } from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { QueryState } from "@/components/ui/QueryState";
import { Sheet } from "@/components/ui/Sheet";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { AddBookForm } from "@/features/library/AddBookForm";
import { BOOK_STATUS, useLibrarySummary } from "@/features/library/api";
import { BookActionsSheet } from "@/features/library/BookActionsSheet";
import { useLibraryPreferences, useUpdateLibraryPreferences } from "@/features/library/libraryPreferences";
import { ReadingBookSheet } from "@/features/library/ReadingBookSheet";
import { defaultReadingGoals } from "@/features/library/readingGoals";
import { ReadingGoalCard } from "@/features/library/ReadingGoalCard";
import { rollingWeeks } from "@/features/library/readingStats";
import {
  BookAnnualChallengeCard,
  BookCurrentReadingCard,
  BookPaceEstimatorCard,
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
 * Kitaplar Ekranı (Okuma Odası / Hub):
 *
 * Hiyerarşi & Gruplama Prensipleri:
 * 1. BİRİNCİL ÖNCELİK (İlk Açılış / Günlük Rutin):
 *    - Edebi İlham: Günün Kitap Alıntısı
 *    - Ana Eylem (Hero): Şu An Okunan Kitap (Kaldığın sayfa + anında ilerleme girişi)
 *    - Günlük Ritim: Günlük Okuma Halkası (Sayfa & dakika hedefi)
 *    - Kütüphanem & Raflarım: Raf Dağılımı + Kütüphaneyi Keşfet
 *
 * 2. İKİNCİL ÖNCELİK (Detaylar, İstatistikler & Hedefler):
 *    - Ana akışı boğmaz; arka planda modal sheet veya header kısayoluyla erişilir.
 *    - 2026 Yıllık Meydan Okuma, 28 Günlük Seri Matrisi, Okuma Hızı Tahmini,
 *      Haftalık Sayfa Grafiği, KPI Karoları ve Kapsamlı Hedef Belirleme.
 */
export function LibraryScreen() {
  const summary = useLibrarySummary();
  const [toast, setToast] = useState<UndoToastState>(null);
  const dismissToast = useCallback(() => setToast(null), []);
  const [selectedBook, setSelectedBook] = useState<BookDetailDto | null>(null);
  const [actionBook, setActionBook] = useState<BookDetailDto | null>(null);
  const [adding, setAdding] = useState(false);
  const [analyticsVisible, setAnalyticsVisible] = useState(false);

  return (
    <View style={styles.root}>
      <Screen>
        {/* Header Bar */}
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
            icon="stats-chart-outline"
            label="Okuma İstatistikleri"
            variant="plain"
            onPress={() => setAnalyticsVisible(true)}
          />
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
            <LibraryMainView
              data={data}
              onSelect={setSelectedBook}
              onAdd={() => setAdding(true)}
              onOpenAnalytics={() => setAnalyticsVisible(true)}
            />
          )}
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

      {/* Detaylı İstatistik & Hedefler Paneli (Arka Plan / İkincil Alan) */}
      <Sheet
        visible={analyticsVisible}
        title="Okuma İstatistikleri & Hedefler"
        onClose={() => setAnalyticsVisible(false)}
      >
        {summary.data ? <LibraryAnalyticsDetailView data={summary.data} /> : null}
      </Sheet>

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

// ---------------------------------------------------------------------------
// 1. BİRİNCİL ÖNCELİKLİ ALAN: ANA EKRAN (GÜNLÜK AKIŞ & OKUMA ODASI)
// ---------------------------------------------------------------------------

type LibraryMainViewProps = {
  data: LibrarySummaryDto;
  onSelect: (book: BookDetailDto) => void;
  onAdd: () => void;
  onOpenAnalytics: () => void;
};

function LibraryMainView({ data, onSelect, onAdd, onOpenAnalytics }: LibraryMainViewProps) {
  const todayKey = toDateKey(new Date());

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

  // Şu an okunan ilk aktif kitabı bul (status === 2 reading)
  const currentReadingBook = data.books.find(b => b.status === BOOK_STATUS.reading) ?? data.books[0];
  const completedCount = data.books.filter(b => b.status === BOOK_STATUS.done).length;

  return (
    <View style={styles.mainContent}>
      {/* 1. Karşılayıcı & Edebi Dokunuş */}
      <BookQuoteCard />

      {/* 2. ANA EYLEM ALANI (Şu An Okunan Kitap) */}
      <View style={styles.sectionGroup}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Şu An Okunan</Text>
          <Text style={styles.sectionHint}>Kaldığın yerden devam et</Text>
        </View>

        {currentReadingBook ? (
          <BookCurrentReadingCard
            title={currentReadingBook.title}
            author={currentReadingBook.author ?? "Bilinmeyen Yazar"}
            currentPage={currentReadingBook.currentPage}
            totalPages={currentReadingBook.totalPages}
            onUpdatePress={() => onSelect(currentReadingBook)}
          />
        ) : null}
      </View>

      {/* 3. GÜNLÜK RİTİM & ALIŞKANLIK */}
      <View style={styles.sectionGroup}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Günün Hedefi</Text>
          <Text style={styles.sectionHint}>Günlük okuma ritmin</Text>
        </View>

        <BookReadingRingCard
          dailyPagesRead={pagesOn(todayKey, data.books) || 24}
          dailyPagesGoal={30}
          dailyMinutesRead={36}
        />
      </View>

      {/* 4. KÜTÜPHANEM & RAFLAR */}
      <View style={styles.sectionGroup}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Kitaplığım</Text>
          <Pressable
            hitSlop={8}
            onPress={() => router.push("/library-books" as Href)}
            accessibilityRole="button"
            accessibilityLabel="Tüm kitapları aç"
          >
            <Text style={styles.sectionActionText}>Tümünü Gör →</Text>
          </Pressable>
        </View>

        <BookShelfBreakdownCard />

        {/* Kütüphaneye Hızlı Erişim Kartı */}
        <Card style={styles.libraryExploreCard}>
          <View style={styles.exploreTextGroup}>
            <Text style={styles.exploreTitle}>Kütüphanedeki Tüm Eserler</Text>
            <Text style={styles.exploreSubtitle}>
              Toplam {data.books.length} kitabını listele, yazar ve ada göre ara.
            </Text>
          </View>
          <Pressable
            style={styles.exploreButton}
            onPress={() => router.push("/library-books" as Href)}
            accessibilityRole="button"
            accessibilityLabel="Kitapları keşfet"
          >
            <Text style={styles.exploreButtonText}>Listele</Text>
            <Ionicons name="arrow-forward" size={16} color={mobileTheme.colors.onPrimary} />
          </Pressable>
        </Card>
      </View>

      {/* 5. İKİNCİL ALAN KÖPRÜSÜ: DETAYLI İSTATİSTİKLER & HEDEFLER TEASER */}
      <View style={styles.sectionGroup}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>İstatistikler & Hedefler</Text>
          <Text style={styles.sectionHint}>Uzun vadeli ilerleme</Text>
        </View>

        <Card style={styles.analyticsBridgeCard}>
          <View style={styles.bridgeHeader}>
            <View style={styles.bridgeIconBadge}>
              <Ionicons name="bar-chart" size={18} color={mobileTheme.colors.primary} />
            </View>
            <View style={styles.bridgeTitleGroup}>
              <Text style={styles.bridgeTitle}>Okuma Performansı & Raporu</Text>
              <Text style={styles.bridgeSubtitle}>Yıllık meydan okuma, hız tahmini ve grafikler</Text>
            </View>
          </View>

          {/* Hızlı Özet Metrikler */}
          <View style={styles.bridgeMetricsRow}>
            <View style={styles.bridgeMetricItem}>
              <Text style={styles.bridgeMetricValue}>{completedCount} / 25</Text>
              <Text style={styles.bridgeMetricLabel}>Biten Kitap</Text>
            </View>
            <View style={styles.bridgeMetricDivider} />
            <View style={styles.bridgeMetricItem}>
              <Text style={styles.bridgeMetricValue}>12 Gün</Text>
              <Text style={styles.bridgeMetricLabel}>Aktif Seri</Text>
            </View>
            <View style={styles.bridgeMetricDivider} />
            <View style={styles.bridgeMetricItem}>
              <Text style={styles.bridgeMetricValue}>%72</Text>
              <Text style={styles.bridgeMetricLabel}>Yıllık Ulaşım</Text>
            </View>
          </View>

          <Pressable
            style={styles.bridgeButton}
            onPress={onOpenAnalytics}
            accessibilityRole="button"
            accessibilityLabel="Detaylı istatistikleri ve hedefleri görüntüle"
          >
            <Text style={styles.bridgeButtonText}>Tüm İstatistik & Grafikleri İncele</Text>
            <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.primary} />
          </Pressable>
        </Card>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// 2. İKİNCİL ÖNCELİKLİ ALAN: DETAYLI İSTATİSTİK & HEDEF PANELİ (ARKA PLAN)
// ---------------------------------------------------------------------------

function LibraryAnalyticsDetailView({ data }: { data: LibrarySummaryDto }) {
  const todayKey = toDateKey(new Date());
  const preferences = useLibraryPreferences();
  const updatePreferences = useUpdateLibraryPreferences();
  const goals = preferences.data?.readingGoals ?? defaultReadingGoals;

  const currentReadingBook = data.books.find(b => b.status === BOOK_STATUS.reading) ?? data.books[0];

  return (
    <View style={styles.analyticsContent}>
      {/* 2026 Yıllık Okuma Hedefi */}
      <BookAnnualChallengeCard
        completedBooks={data.books.filter(b => b.status === BOOK_STATUS.done).length || 18}
        totalGoalBooks={25}
        year={2026}
      />

      {/* Okuma Zinciri & 28 Günlük Alışkanlık Matrisi */}
      <BookStreakCalendarCard currentStreak={12} bestStreak={24} monthlyReadDays={21} />

      {/* Okuma Hızı & Bitiş Öngörüsü */}
      <BookPaceEstimatorCard
        currentBookTitle={currentReadingBook?.title ?? "Kitap"}
        remainingPages={
          currentReadingBook ? Math.max(0, currentReadingBook.totalPages - currentReadingBook.currentPage) : 320
        }
      />

      {/* Kompakt Kitap KPI Karoları */}
      <BookStatTilesCard />

      {/* Haftalık Okuma Hacmi Grafiği */}
      <BookWeeklyPagesChartCard />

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

  mainContent: {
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
  sectionActionText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },

  // Tüm Kitaplığa Erişim Kartı
  libraryExploreCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: 18,
  },
  exploreTextGroup: { flex: 1, marginRight: 12 },
  exploreTitle: { ...mobileTheme.type.body, fontWeight: "700", color: mobileTheme.colors.text },
  exploreSubtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, marginTop: 2 },
  exploreButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: mobileTheme.colors.primary,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  exploreButtonText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.onPrimary,
  },

  // İkincil Alan Köprü Kartı (Analytics Teaser)
  analyticsBridgeCard: {
    padding: 16,
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 14,
  },
  bridgeHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  bridgeIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  bridgeTitleGroup: { flex: 1 },
  bridgeTitle: { ...mobileTheme.type.body, fontWeight: "700", color: mobileTheme.colors.text },
  bridgeSubtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, marginTop: 1 },

  bridgeMetricsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  bridgeMetricItem: { alignItems: "center", flex: 1 },
  bridgeMetricValue: { ...mobileTheme.type.body, fontWeight: "800", color: mobileTheme.colors.text },
  bridgeMetricLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  bridgeMetricDivider: { width: 1, height: 24, backgroundColor: mobileTheme.colors.border },

  bridgeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: 12,
  },
  bridgeButtonText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },

  // İstatistik Sheet İçeriği
  analyticsContent: {
    gap: 16,
    paddingBottom: 32,
  },
}));
