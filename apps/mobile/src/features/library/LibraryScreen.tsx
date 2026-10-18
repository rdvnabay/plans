import { useCallback, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import { Pressable, Text, View, type StyleProp, type ViewStyle } from "react-native";
import type { BookDetailDto, LibrarySummaryDto } from "@personalhub/api-client";
import { formatDuration, fromDateKey, recentDateKeys, toDateKey } from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { QueryState } from "@/components/ui/QueryState";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Sheet } from "@/components/ui/Sheet";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { AddBookForm } from "@/features/library/AddBookForm";
import { BOOK_STATUS, estimateFinish, useChangeBookStatus, useLibrarySummary } from "@/features/library/api";
import { BookCover } from "@/features/library/BookCover";
import { BookRow } from "@/features/library/BookRow";
import { bookFilters, type BookFilter } from "@/features/library/bookList";
import { useLibraryPreferences, useUpdateLibraryPreferences } from "@/features/library/libraryPreferences";
import { ProgressForm } from "@/features/library/ProgressForm";
import { dailyTarget, describeGoalStatus, describeWeekChange, goalStatus, rollingWeeks, weeklyReading, type GoalStatus } from "@/features/library/readingStats";
import { dayKeyOf, formatDayTitle } from "@/features/modules/shared";
import { mobileTheme, themedStyles } from "@/theme";

/**
 * Kitaplar: en üstte haftalık hedef, ardından durum filtreli kitap listesi (Okuduklarım), son 7 günün
 * grafiği ve seçili günün okumaları. İlerleme "kaçıncı sayfadasın?" sorusuyla girilir.
 */
export function LibraryScreen() {
  const summary = useLibrarySummary();
  const [toast, setToast] = useState<UndoToastState>(null);
  const dismissToast = useCallback(() => setToast(null), []);
  const [progressBook, setProgressBook] = useState<BookDetailDto | null>(null);
  const [adding, setAdding] = useState(false);

  return (
    <View style={styles.root}>
      <Screen>
        <View style={styles.header}>
          <IconButton icon="arrow-back" label="Geri" variant="plain" onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} />
          <Text accessibilityRole="header" style={styles.title}>
            Kitaplar
          </Text>
          <IconButton icon="search" label="Kitaplarda ara" variant="plain" onPress={() => router.push("/library-books?focus=search" as Href)} />
          <IconButton icon="add" label="Kitap ekle" variant="filled" onPress={() => setAdding(true)} />
        </View>
        <QueryState query={summary} loadingText="Kitapların yükleniyor…">
          {data => <Library data={data} onUpdate={setProgressBook} onAdd={() => setAdding(true)} showToast={setToast} />}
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
      <UndoToast toast={toast} onDismiss={dismissToast} />
    </View>
  );
}

type LibraryProps = {
  data: LibrarySummaryDto;
  onUpdate: (book: BookDetailDto) => void;
  onAdd: () => void;
  showToast: (toast: NonNullable<UndoToastState>) => void;
};

function Library({ data, onUpdate, onAdd, showToast }: LibraryProps) {
  const todayKey = toDateKey(new Date());
  const [selectedDay, setSelectedDay] = useState(todayKey);
  const preferences = useLibraryPreferences();
  const goal = preferences.data?.weeklyPagesGoal ?? null;
  const dailyGoal = goal ? dailyTarget(goal) : null;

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

  return (
    <>
      <GoalCard books={data.books} todayKey={todayKey} goal={goal} />
      <BooksSection books={data.books} onUpdate={onUpdate} showToast={showToast} />
      <WeekChart books={data.books} todayKey={todayKey} dailyGoal={dailyGoal} selected={selectedDay} onSelect={setSelectedDay} />
      <DayCard books={data.books} dateKey={selectedDay} todayKey={todayKey} dailyGoal={dailyGoal} onShowToday={() => setSelectedDay(todayKey)} />
    </>
  );
}

/** Filtre başına kaç kitap önizlenir; okunanlar zengin kart olduğu için daha az. */
const READING_PREVIEW = 3;
const LIST_PREVIEW = 5;

/** "Tümü" listesinde önce okunanlar, sonra ara verilenler, okunacaklar ve bitenler. */
const statusOrder: Record<number, number> = { [BOOK_STATUS.reading]: 0, [BOOK_STATUS.paused]: 1, [BOOK_STATUS.planned]: 2, [BOOK_STATUS.done]: 3 };

/** Önizlemede en anlamlı kitaplar önde: okunacaklarda ada göre, diğerlerinde son okunan. */
function sortBooks(books: readonly BookDetailDto[], filter: BookFilter): BookDetailDto[] {
  const byTitle = (a: BookDetailDto, b: BookDetailDto) => a.title.localeCompare(b.title, "tr-TR");
  const byRecent = (a: BookDetailDto, b: BookDetailDto) => (b.lastReadAt ?? "").localeCompare(a.lastReadAt ?? "") || byTitle(a, b);
  if (filter === "planned") return [...books].sort(byTitle);
  if (filter === "all") return [...books].sort((a, b) => (statusOrder[a.status] ?? 9) - (statusOrder[b.status] ?? 9) || byRecent(a, b));
  return [...books].sort(byRecent);
}

/**
 * Okuduklarım: tek bölümde durum filtreleri (Tümü, Okunuyor, Okunacak…). Filtreler sarmalanır, yatay
 * kaydırma yok; her filtrede kitap sayısı yazar ve boş filtreler gizlenir. Okunanlar ilerleme kartıyla,
 * diğerleri tek eylemli satırla gösterilir.
 */
function BooksSection({ books, onUpdate, showToast }: { books: BookDetailDto[]; onUpdate: LibraryProps["onUpdate"]; showToast: LibraryProps["showToast"] }) {
  const changeStatus = useChangeBookStatus();
  const counts = bookFilters.map(item => ({ ...item, count: item.status === undefined ? books.length : books.filter(book => book.status === item.status).length }));
  const available = counts.filter(item => item.value === "all" || item.count > 0);
  const [selected, setSelected] = useState<BookFilter | null>(null);
  const [expanded, setExpanded] = useState(false);
  // Varsayılan: okunan kitap varsa "Okunuyor", yoksa "Tümü". Seçili filtre boşalırsa (ör. son kitap bitti) "Tümü"ne düşer.
  const filter = available.find(item => item.value === selected)?.value ?? (available.some(item => item.value === "reading") ? "reading" : "all");
  const status = bookFilters.find(item => item.value === filter)?.status;
  const list = sortBooks(status === undefined ? books : books.filter(book => book.status === status), filter);
  const isReading = filter === "reading";
  const limit = isReading ? READING_PREVIEW : LIST_PREVIEW;
  const visible = expanded && isReading ? list : list.slice(0, limit);
  const hidden = list.length - limit;
  const allBooksHref = `/library-books?filter=${filter}` as Href;

  const start = (book: BookDetailDto) =>
    changeStatus.mutate(
      { book, status: BOOK_STATUS.reading },
      { onSuccess: () => showToast({ id: `start-${book.id}`, message: `“${book.title}” okunuyor; iyi okumalar.` }) }
    );

  return (
    <View style={styles.section}>
      <SectionHeader title="Okuduklarım" actionLabel="Tümünü gör" onAction={() => router.push(allBooksHref)} />
      <View style={styles.filters}>
        {available.map(item => (
          <Chip
            key={item.value}
            label={`${item.label} · ${item.count}`}
            selected={item.value === filter}
            onPress={() => {
              setSelected(item.value);
              setExpanded(false);
            }}
          />
        ))}
      </View>
      {isReading ? (
        <View style={styles.readingList}>
          {visible.map(book => (
            <ReadingCard key={book.id} book={book} onUpdate={onUpdate} />
          ))}
        </View>
      ) : (
        <Card style={styles.listCard}>
          {visible.map(book => (
            <BookRow key={book.id} book={book} onStart={start} onUpdate={onUpdate} busy={changeStatus.isPending} showStatus={filter === "all"} />
          ))}
        </Card>
      )}
      {hidden > 0 ? (
        // Okunanlar aynı yerde açılır; uzun listeler aranabilir "Tüm kitaplar" ekranına gider.
        <Pressable
          accessibilityRole="button"
          accessibilityState={isReading ? { expanded } : undefined}
          onPress={() => (isReading ? setExpanded(value => !value) : router.push(allBooksHref))}
          style={({ pressed }) => [styles.more, pressed && styles.pressed]}
        >
          <Text style={styles.moreText}>{isReading ? (expanded ? "Daha az göster" : `${hidden} kitap daha göster`) : `${hidden} kitap daha · Tümünü gör`}</Text>
          <Ionicons name={isReading ? (expanded ? "chevron-up" : "chevron-down") : "chevron-forward"} size={18} color={mobileTheme.colors.primaryDeep} />
        </Pressable>
      ) : null}
    </View>
  );
}

function ReadingCard({ book, onUpdate }: { book: BookDetailDto; onUpdate: (book: BookDetailDto) => void }) {
  const estimate = estimateFinish(book);
  const percent = Math.round(book.progressPercentage);
  const left = book.totalPages - book.currentPage;
  const detail = `${book.currentPage}/${book.totalPages} sayfa${estimate ? ` · ~${estimate.daysLeft} günde biter` : ` · ${left} sayfa kaldı`}`;
  // Kartın tamamı dokunulabilir; sağdaki yer imi yalnız görsel ipucudur.
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${book.title}, yüzde ${percent}, ${detail}`}
      accessibilityHint="Kaldığın sayfayı gir"
      onPress={() => onUpdate(book)}
      style={({ pressed }) => [styles.reading, pressed && styles.pressed]}
    >
      <BookCover title={book.title} size="sm" />
      <View style={styles.readingCopy}>
        <Text numberOfLines={2} style={styles.bookTitle}>
          {book.title}
        </Text>
        {book.author ? (
          <Text numberOfLines={1} style={styles.author}>
            {book.author}
          </Text>
        ) : null}
        <View style={styles.progressLine}>
          <View style={styles.progressBar}>
            <ProgressBar value={book.progressPercentage / 100} label={`${book.title} ilerlemesi yüzde ${percent}`} />
          </View>
          <Text style={styles.percent}>%{percent}</Text>
        </View>
        <Text numberOfLines={1} style={styles.muted}>
          {detail}
        </Text>
      </View>
      <View style={styles.update}>
        <Ionicons name="bookmark" size={20} color={mobileTheme.colors.primaryDeep} />
      </View>
    </Pressable>
  );
}

type DayBook = { bookId: string; title: string; pages: number; minutes: number; startPage: number | null; endPage: number | null };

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

/** Hedef çizgisi kesikli çizilir; Android tek kenarlı kesikli kenarlığı çizmediği için parçalarla. */
function DashedLine({ style, count = 4 }: { style?: StyleProp<ViewStyle>; count?: number }) {
  return (
    <View pointerEvents="none" style={[styles.dashed, style]}>
      {Array.from({ length: count }, (_, index) => (
        <View key={index} style={styles.dash} />
      ))}
    </View>
  );
}

/** Sütun alanının üst boşluğu (iç boşluk + değer satırı + aralık) ve yüksekliği; çizgiler buna göre konumlanır. */
const CHART_TOP = 6 + 16 + 6;
const CHART_HEIGHT = 88;

type WeekChartProps = {
  books: readonly BookDetailDto[];
  todayKey: string;
  dailyGoal: number | null;
  selected: string;
  onSelect: (dateKey: string) => void;
};

/** Son 7 günün sayfa sütunları; bir güne dokununca o günün ayrıntısı alttaki kartta açılır. */
function WeekChart({ books, todayKey, dailyGoal, selected, onSelect }: WeekChartProps) {
  const days = recentDateKeys(todayKey, 7);
  const pagesByDay = days.map(key => pagesOn(key, books));
  // Hedef çizgisi her zaman grafiğin içinde kalsın diye ölçek hedefi de kapsar.
  const maximum = Math.max(1, dailyGoal ?? 0, ...pagesByDay);
  const week = weeklyReading(books, todayKey);
  const change = describeWeekChange(week);

  return (
    <Card>
      <View style={styles.cardHead}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>
          Son 7 gün
        </Text>
        <Text style={styles.headValue}>{week.pages} sayfa</Text>
      </View>
      <Text style={styles.secondary}>
        {week.days === 0 ? "Bu hafta henüz okuma yok." : week.days === 7 ? "Her gün okudun." : `7 günün ${week.days}'inde okudun.`}
        {change ? ` ${change}` : ""}
      </Text>
      {/* Sütunlar ince ve aralıklı: tam genişlikte dolgular yan yana gelince yatay bir şerit gibi okunuyordu. */}
      <View style={styles.chart}>
        <View style={styles.week}>
          {days.map((key, index) => {
            const isSelected = key === selected;
            const pages = pagesByDay[index]!;
            const status = dailyGoal ? goalStatus(pages, dailyGoal) : null;
            const reached = status !== null && status.kind !== "below";
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`${formatDayTitle(key)}: ${pages} sayfa${status ? `, günlük ${describeGoalStatus(status).toLocaleLowerCase("tr-TR")}` : ""}`}
                onPress={() => onSelect(key)}
                style={({ pressed }) => [styles.weekDay, isSelected && styles.weekDaySelected, pressed && styles.pressed]}
              >
                <View style={styles.weekValueRow}>
                  {reached ? <Ionicons name="checkmark" size={12} color={mobileTheme.colors.success} /> : null}
                  <Text style={[styles.weekValue, isSelected && styles.weekSelectedText]}>{pages || ""}</Text>
                </View>
                <View style={styles.weekTrack}>
                  {/* Okuma olmayan gün boş bırakılmaz; tabanda kısa gri bir iz gösterilir. */}
                  <View style={pages ? [styles.weekBar, reached && styles.weekFillReached, { height: `${(pages / maximum) * 100}%` }] : styles.weekBarEmpty} />
                </View>
                {/* Seçili gün kalın kenarlık yerine takvimlerdeki gibi dolgulu gün etiketiyle belirtilir. */}
                <View style={[styles.weekLabelPill, isSelected && styles.weekLabelPillSelected]}>
                  <Text style={[styles.weekLabel, isSelected && styles.weekLabelSelected]}>{fromDateKey(key).toLocaleDateString("tr-TR", { weekday: "short" })}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
        {/* Taban ve günlük hedef çizgisi tüm grafiği tek parça keser; hedef çizgisi gri ve kesikli. */}
        <View pointerEvents="none" style={[styles.baseline, { top: CHART_TOP + CHART_HEIGHT }]} />
        {dailyGoal ? <DashedLine count={48} style={[styles.targetLine, { top: CHART_TOP + CHART_HEIGHT * (1 - Math.min(0.96, dailyGoal / maximum)) - 1 }]} /> : null}
      </View>
      {dailyGoal ? (
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <DashedLine style={styles.legendLine} />
            <Text style={styles.muted}>Günlük hedef {dailyGoal} sayfa</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendSwatch, styles.weekFillReached]} />
            <Text style={styles.muted}>Hedefte / üstünde</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.weekBar, styles.legendSwatch]} />
            <Text style={styles.muted}>Altında</Text>
          </View>
        </View>
      ) : (
        <Text style={styles.muted}>Ayrıntı için bir güne dokun.</Text>
      )}
    </Card>
  );
}

type DayCardProps = {
  books: readonly BookDetailDto[];
  dateKey: string;
  todayKey: string;
  dailyGoal: number | null;
  onShowToday: () => void;
};

/** Seçili günün (varsayılan bugün) okunan kitapları; grafikten ayrı bir kart olarak okunur. */
function DayCard({ books, dateKey, todayKey, dailyGoal, onShowToday }: DayCardProps) {
  const isToday = dateKey === todayKey;
  const dayBooks = booksReadOn(dateKey, books);
  const dayPages = dayBooks.reduce((sum, item) => sum + item.pages, 0);
  return (
    <Card>
      <View style={styles.cardHead} accessibilityLiveRegion="polite">
        <Text accessibilityRole="header" style={[styles.sectionTitle, styles.capitalize]}>
          {isToday ? "Bugün" : formatDayTitle(dateKey)}
        </Text>
        {dayPages ? <Text style={styles.headValue}>{dayPages} sayfa</Text> : null}
      </View>
      {dailyGoal ? <DayGoalLine pages={dayPages} target={dailyGoal} /> : null}
      {dayBooks.length ? (
        <View style={styles.dayList}>
          {dayBooks.map(item => (
            <View key={item.bookId} style={styles.logRow}>
              <BookCover title={item.title} size="sm" />
              <View style={styles.shelfCopy}>
                <Text numberOfLines={2} style={styles.logTitle}>
                  {item.title}
                </Text>
                <Text style={styles.muted}>
                  {item.startPage !== null && item.endPage !== null ? `s. ${item.startPage}–${item.endPage}` : "Sayfa aralığı yok"}
                  {item.minutes ? ` · ${formatDuration(item.minutes)}` : ""}
                </Text>
              </View>
              <Text style={styles.logValue}>+{item.pages}</Text>
            </View>
          ))}
        </View>
      ) : (
        <Text style={styles.muted}>{isToday ? "Bugün henüz okuma kaydın yok. Okuduğun kitaba dokunup kaldığın sayfayı gir." : "Bu gün okuma kaydı yok."}</Text>
      )}
      {isToday ? null : (
        <Pressable accessibilityRole="button" onPress={onShowToday} style={({ pressed }) => [styles.textAction, pressed && styles.pressed]}>
          <Ionicons name="today-outline" size={16} color={mobileTheme.colors.primaryDeep} />
          <Text style={styles.goalLinkText}>Bugüne dön</Text>
        </Pressable>
      )}
    </Card>
  );
}

// Renkler okunurken aktif temadan alınır (tema değişince yeni renk gelir).
const goalVisual: Record<GoalStatus["kind"], { icon: keyof typeof Ionicons.glyphMap; color: string }> = {
  below: {
    icon: "arrow-down-circle",
    get color() {
      return mobileTheme.colors.textSecondary;
    },
  },
  met: {
    icon: "checkmark-circle",
    get color() {
      return mobileTheme.colors.success;
    },
  },
  above: {
    icon: "arrow-up-circle",
    get color() {
      return mobileTheme.colors.success;
    },
  },
};

/** Seçili günün günlük hedefe göre durumu. */
function DayGoalLine({ pages, target }: { pages: number; target: number }) {
  const status = goalStatus(pages, target);
  const visual = goalVisual[status.kind];
  return (
    <View style={styles.goalRow}>
      <Ionicons name={visual.icon} size={16} color={visual.color} />
      <Text style={[styles.dayGoalText, { color: visual.color }]}>
        Günlük {describeGoalStatus(status).toLocaleLowerCase("tr-TR")} ({target} sayfa)
      </Text>
    </View>
  );
}

const weekLabels = ["Son 7 gün", "Önceki 7 gün", "2 hafta önce", "3 hafta önce"];

/**
 * Ekranın en üstündeki hedef kartı: haftalık okunan / hedef, bugünün günlük hedefe göre durumu ve geçmiş
 * haftalar. Durum yalnız renkle değil ikon ve cümleyle de anlatılır. Hedef yoksa tek dokunuşla konur.
 */
function GoalCard({ books, todayKey, goal }: { books: readonly BookDetailDto[]; todayKey: string; goal: number | null }) {
  const updatePreferences = useUpdateLibraryPreferences();
  const [editing, setEditing] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const week = weeklyReading(books, todayKey);

  const sheet = (
    <Sheet visible={editing} title="Haftalık okuma hedefi" onClose={() => setEditing(false)}>
      {editing ? (
        <WeeklyGoalForm goal={goal} pages={week.pages} onSave={next => updatePreferences.mutate({ weeklyPagesGoal: next }, { onSuccess: () => setEditing(false) })} />
      ) : null}
    </Sheet>
  );

  if (!goal) {
    return (
      <Card>
        <View style={styles.goalIntro}>
          <View style={styles.goalIcon}>
            <Ionicons name="flag-outline" size={22} color={mobileTheme.colors.primary} />
          </View>
          <View style={styles.shelfCopy}>
            <Text accessibilityRole="header" style={styles.cardTitle}>
              Haftalık okuma hedefi
            </Text>
            <Text style={styles.secondary}>Bir hedef koy; her gün ne kadar okuman gerektiğini birlikte görelim.</Text>
          </View>
        </View>
        <Button label="Hedef koy" variant="secondary" onPress={() => setEditing(true)} />
        {sheet}
      </Card>
    );
  }

  const status = goalStatus(week.pages, goal);
  const visual = goalVisual[status.kind];
  const daily = dailyTarget(goal);
  const todayPages = pagesOn(todayKey, books);
  const todayReached = todayPages >= daily;
  const weeks = rollingWeeks(books, todayKey, weekLabels.length);
  return (
    <Card>
      <View style={styles.cardHead}>
        <Text accessibilityRole="header" style={styles.eyebrow}>
          Haftalık hedef
        </Text>
        <IconButton icon="create-outline" label="Hedefi düzenle" variant="plain" onPress={() => setEditing(true)} />
      </View>
      <View style={styles.goalTop} accessible accessibilityLabel={`Haftalık hedef ${goal} sayfa, son 7 günde okunan ${week.pages}. ${describeGoalStatus(status)}.`}>
        <Text style={styles.goalValue}>
          {week.pages}
          <Text style={styles.goalOf}> / {goal} sayfa</Text>
        </Text>
        <View style={styles.goalRow}>
          <Ionicons name={visual.icon} size={18} color={visual.color} />
          <Text style={[styles.goalStatus, { color: visual.color }]}>{describeGoalStatus(status)}</Text>
        </View>
      </View>
      <View style={styles.todayStrip} accessible accessibilityLabel={`Bugün ${todayPages} sayfa okudun; günlük karşılığı ${daily} sayfa.`}>
        <Ionicons name={todayReached ? "checkmark-circle" : "time-outline"} size={18} color={todayReached ? mobileTheme.colors.success : mobileTheme.colors.textSecondary} />
        <Text style={styles.todayText}>
          Bugün{" "}
          <Text style={styles.todayNumbers}>
            {todayPages} / {daily}
          </Text>{" "}
          sayfa
        </Text>
        {/* Durum ikonla da anlatılır; metin, gri zeminde kontrastı doğrulanmış ikincil renkte kalır. */}
        <Text style={styles.todayHint}>
          {todayReached ? "Günlük pay tamam" : `${daily - todayPages} sayfa kaldı`}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: showHistory }}
        onPress={() => setShowHistory(value => !value)}
        style={styles.historyToggle}
      >
        <Text style={styles.goalLinkText}>{showHistory ? "Geçmiş haftaları gizle" : "Geçmiş haftalar"}</Text>
        <Ionicons name={showHistory ? "chevron-up" : "chevron-down"} size={16} color={mobileTheme.colors.primaryDeep} />
      </Pressable>
      {showHistory
        ? weeks.map((item, index) => {
            const weekStatus = goalStatus(item.pages, goal);
            const weekVisual = goalVisual[weekStatus.kind];
            return (
              <View key={item.start} style={styles.historyRow} accessible accessibilityLabel={`${weekLabels[index]}: ${item.pages} sayfa, ${describeGoalStatus(weekStatus)}`}>
                <View style={styles.shelfCopy}>
                  <Text style={styles.logTitle}>{weekLabels[index]}</Text>
                  <Text style={styles.muted}>
                    {fromDateKey(item.start).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })} –{" "}
                    {fromDateKey(item.end).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })}
                  </Text>
                </View>
                <Text style={styles.logValue}>{item.pages}</Text>
                <View style={styles.historyStatus}>
                  <Ionicons name={weekVisual.icon} size={16} color={weekVisual.color} />
                  <Text style={[styles.historyStatusText, { color: weekVisual.color }]}>
                    {weekStatus.kind === "met" ? "Tam" : `${weekStatus.kind === "below" ? "−" : "+"}${weekStatus.diff}`}
                  </Text>
                </View>
              </View>
            );
          })
        : null}
      {sheet}
    </Card>
  );
}

/** Son 7 günde okunacak sayfa hedefi; günlük karşılığı yanında gösterilir. */
function WeeklyGoalForm({ goal, pages, onSave }: { goal: number | null; pages: number; onSave: (goal: number | null) => void }) {
  const [value, setValue] = useState(goal ?? 150);
  const status = goalStatus(pages, value);
  return (
    <View style={styles.goalForm}>
      <NumberStepper
        label="Haftada kaç sayfa okumak istersin?"
        unit="sayfa"
        value={value}
        onChange={setValue}
        step={10}
        min={10}
        max={3000}
        presets={[70, 150, 300]}
        hint={`Günde yaklaşık ${Math.max(1, Math.round(value / 7))} sayfa`}
      />
      <Text style={[styles.goalStatus, { color: goalVisual[status.kind].color }]} accessibilityLiveRegion="polite">
        Son 7 günde {pages} sayfa okudun: {describeGoalStatus(status).toLocaleLowerCase("tr-TR")}.
      </Text>
      <Button label="Hedefi kaydet" onPress={() => onSave(value)} />
      {goal ? <Button label="Hedefi kaldır" variant="secondary" onPress={() => onSave(null)} /> : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: 4, marginLeft: -12 },
  title: { flex: 1, ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  section: { gap: 10 },
  sectionTitle: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  readingList: { gap: 10 },
  filters: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  listCard: { gap: 0, paddingVertical: 4 },
  reading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  readingCopy: { flex: 1, gap: 4 },
  bookTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  author: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, marginTop: -2 },
  progressLine: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 2 },
  progressBar: { flex: 1 },
  percent: { ...mobileTheme.type.label, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"], minWidth: 36, textAlign: "right" },
  update: {
    width: mobileTheme.touchTarget.min,
    height: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.touchTarget.min / 2,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  cardTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  cardHead: { minHeight: 32, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  headValue: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  capitalize: { textTransform: "capitalize" },
  eyebrow: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, textTransform: "uppercase", letterSpacing: 0.6 },
  secondary: { ...mobileTheme.type.label, fontWeight: "500", color: mobileTheme.colors.textSecondary },
  goalLinkText: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep },
  goalIntro: { flexDirection: "row", alignItems: "center", gap: 12 },
  goalIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: mobileTheme.colors.primarySoft },
  goalTop: { gap: 4, marginTop: -8 },
  goalValue: { ...mobileTheme.type.title, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  goalOf: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.textSecondary },
  goalRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  goalStatus: { flex: 1, ...mobileTheme.type.label },
  todayStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  todayText: { flex: 1, ...mobileTheme.type.label, color: mobileTheme.colors.text },
  todayNumbers: { fontVariant: ["tabular-nums"], fontWeight: "700" },
  todayHint: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  historyToggle: { minHeight: mobileTheme.touchTarget.min, flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", marginBottom: -8 },
  historyRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 4 },
  historyStatus: { width: 64, flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 4 },
  historyStatusText: { ...mobileTheme.type.label, fontVariant: ["tabular-nums"] },
  goalForm: { gap: 14 },
  shelfCopy: { flex: 1, gap: 2 },
  more: { minHeight: mobileTheme.touchTarget.min, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4 },
  moreText: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep },
  textAction: { minHeight: mobileTheme.touchTarget.min, flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", marginBottom: -8 },
  chart: { position: "relative", marginTop: 4 },
  week: { flexDirection: "row", gap: 4 },
  weekDay: { flex: 1, alignItems: "center", gap: 6, paddingTop: 6, paddingBottom: 6, borderRadius: mobileTheme.radius.md },
  weekDaySelected: { backgroundColor: mobileTheme.colors.surfaceRaised },
  weekValue: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"], minHeight: 16 },
  weekTrack: { width: "100%", height: CHART_HEIGHT, alignItems: "center", justifyContent: "flex-end" },
  weekBar: { width: "50%", maxWidth: 22, borderTopLeftRadius: 6, borderTopRightRadius: 6, backgroundColor: mobileTheme.colors.primary },
  weekBarEmpty: { width: "50%", maxWidth: 22, height: 3, borderRadius: 2, backgroundColor: mobileTheme.colors.border },
  baseline: { position: "absolute", left: 0, right: 0, height: 1, backgroundColor: mobileTheme.colors.border },
  weekFillReached: { backgroundColor: mobileTheme.colors.success },
  weekValueRow: { minHeight: 16, flexDirection: "row", alignItems: "center", gap: 1 },
  dashed: { flexDirection: "row", justifyContent: "space-between", overflow: "hidden" },
  dash: { width: 4, height: 2, borderRadius: 1, backgroundColor: mobileTheme.colors.textMuted },
  targetLine: { position: "absolute", left: 0, right: 0, height: 2 },
  legend: { flexDirection: "row", flexWrap: "wrap", columnGap: 14, rowGap: 6 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendLine: { width: 20, height: 2 },
  legendSwatch: { width: 12, height: 12, borderRadius: 3, borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  dayGoalText: { ...mobileTheme.type.label },
  weekLabelPill: { minWidth: 36, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 12, alignItems: "center" },
  weekLabelPillSelected: { backgroundColor: mobileTheme.colors.primary },
  weekLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  weekLabelSelected: { color: mobileTheme.colors.onPrimary, fontWeight: "700" },
  weekSelectedText: { color: mobileTheme.colors.text, fontWeight: "700" },
  dayList: { gap: 4 },
  logRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 6 },
  logTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  logValue: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  pressed: { opacity: 0.8 },
}));
