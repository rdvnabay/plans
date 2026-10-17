import { useCallback, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { BookDetailDto, LibrarySummaryDto } from "@personalhub/api-client";
import { formatDuration, fromDateKey, recentDateKeys, toDateKey } from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/Chip";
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
import { useLibraryPreferences, useUpdateLibraryPreferences } from "@/features/library/libraryPreferences";
import { ProgressForm } from "@/features/library/ProgressForm";
import { dailyTarget, describeGoalStatus, describeWeekChange, finishedInYear, goalStatus, rollingWeeks, weeklyReading, type GoalStatus } from "@/features/library/readingStats";
import { dayKeyOf, formatDayTitle } from "@/features/modules/shared";
import { mobileTheme, themedStyles } from "@/theme";

type Shelf = "planned" | "done" | "paused";

const shelfStatus: Record<Shelf, number> = { planned: BOOK_STATUS.planned, done: BOOK_STATUS.done, paused: BOOK_STATUS.paused };

/** Raf adları ve sayıyı cümle içinde anlatan açıklamalar. */
const shelfMeta: Record<Shelf, { title: string; caption: (count: number) => string }> = {
  planned: { title: "Okunacaklar", caption: count => `${count} kitap okunmayı bekliyor. “Başla” ile okumaya geç.` },
  done: { title: "Bitirdiklerin", caption: count => `Şimdiye kadar ${count} kitap bitirdin.` },
  paused: { title: "Ara verdiklerin", caption: count => `${count} kitaba ara verdin; istediğinde kaldığın yerden devam et.` },
};

/**
 * Kitaplar: önce şu an okunanlar (kapak + ilerleme + tek düğme), sonra sakin bir özet, raf ve okuma günlüğü.
 * İlerleme "kaçıncı sayfadasın?" sorusuyla girilir.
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
  const reading = data.books
    .filter(book => book.status === BOOK_STATUS.reading && book.currentPage < book.totalPages)
    .sort((a, b) => (b.lastReadAt ?? "").localeCompare(a.lastReadAt ?? ""));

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
      {reading.length ? (
        reading.length === 1 ? (
          <ReadingCard book={reading[0]!} onUpdate={onUpdate} />
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.carousel} contentContainerStyle={styles.carouselRow}>
            {reading.map(book => (
              <View key={book.id} style={styles.carouselItem}>
                <ReadingCard book={book} onUpdate={onUpdate} />
              </View>
            ))}
          </ScrollView>
        )
      ) : (
        <Card>
          <Text style={styles.cardTitle}>Şu an okuduğun bir kitap yok</Text>
          <Text style={styles.muted}>Raftaki bir kitaba “Başla” de ya da yeni kitap ekle.</Text>
        </Card>
      )}

      <ShelfSection books={data.books} showToast={showToast} onUpdate={onUpdate} />
      <ReadingLog data={data} />
    </>
  );
}

function ReadingCard({ book, onUpdate }: { book: BookDetailDto; onUpdate: (book: BookDetailDto) => void }) {
  const estimate = estimateFinish(book);
  const percent = Math.round(book.progressPercentage);
  const detail = `${book.currentPage}/${book.totalPages} sayfa${estimate ? ` · ~${estimate.daysLeft} günde biter` : ` · ${book.totalPages - book.currentPage} sayfa kaldı`}`;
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
        <Text numberOfLines={1} style={styles.bookTitle}>
          {book.title}
        </Text>
        <Text numberOfLines={1} style={styles.muted}>
          {detail}
        </Text>
        <View style={styles.progressLine}>
          <View style={styles.progressBar}>
            <ProgressBar value={book.progressPercentage / 100} label={`${book.title} ilerlemesi yüzde ${percent}`} />
          </View>
          <Text style={styles.percent}>%{percent}</Text>
        </View>
      </View>
      <View style={styles.update}>
        <Ionicons name="bookmark" size={22} color={mobileTheme.colors.onPrimary} />
      </View>
    </Pressable>
  );
}

function ShelfSection({ books, showToast, onUpdate }: { books: BookDetailDto[]; showToast: LibraryProps["showToast"]; onUpdate: LibraryProps["onUpdate"] }) {
  const changeStatus = useChangeBookStatus();
  // Yalnız içinde kitap olan raflar gösterilir; boş raf sekmesi ("Sırada 0") kafa karıştırıyordu.
  const shelves = (Object.keys(shelfMeta) as Shelf[])
    .map(key => ({ key, books: books.filter(book => book.status === shelfStatus[key]) }))
    .filter(item => item.books.length > 0);
  const [selected, setSelected] = useState<Shelf | null>(null);
  const current = shelves.find(item => item.key === selected) ?? shelves[0];
  if (!current) return null;

  const start = (book: BookDetailDto) =>
    changeStatus.mutate(
      { book, status: BOOK_STATUS.reading },
      { onSuccess: () => showToast({ id: `start-${book.id}`, message: `“${book.title}” okunuyor; iyi okumalar.` }) }
    );

  const hidden = current.books.length - SHELF_PREVIEW;
  return (
    <Card>
      <SectionHeader
        title={shelves.length > 1 ? "Raf" : shelfMeta[current.key].title}
        actionLabel="Tümünü gör"
        onAction={() => router.push(`/library-books?filter=${current.key}` as Href)}
      />
      {shelves.length > 1 ? (
        <SegmentedControl options={shelves.map(item => ({ value: item.key, label: shelfMeta[item.key].title }))} value={current.key} onChange={setSelected} />
      ) : null}
      <Text style={styles.muted}>
        {current.key === "done" ? finishedCaption(current.books.length, finishedInYear(books, new Date().getFullYear())) : shelfMeta[current.key].caption(current.books.length)}
      </Text>
      {/* Raf kartı yalnız önizlemedir; uzun raflar "Tüm kitaplar" ekranında aranır ve süzülür. */}
      {sortForShelf(current.books, current.key)
        .slice(0, SHELF_PREVIEW)
        .map(book => (
          <BookRow key={book.id} book={book} onStart={start} onUpdate={onUpdate} busy={changeStatus.isPending} />
        ))}
      {hidden > 0 ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push(`/library-books?filter=${current.key}` as Href)}
          style={({ pressed }) => [styles.more, pressed && styles.pressed]}
        >
          <Text style={styles.moreText}>{hidden} kitap daha · Tümünü gör</Text>
          <Ionicons name="chevron-forward" size={18} color={mobileTheme.colors.primaryDeep} />
        </Pressable>
      ) : null}
    </Card>
  );
}

const SHELF_PREVIEW = 5;

/** "Bu yıl 3 kitap bitirdin; toplamda 12." — yıl eki sayıya göre değişmesin diye "bu yıl" denir. */
function finishedCaption(total: number, thisYear: number): string {
  if (thisYear === 0) return `Şimdiye kadar ${total} kitap bitirdin.`;
  return thisYear === total ? `Bu yıl ${thisYear} kitap bitirdin.` : `Bu yıl ${thisYear} kitap bitirdin; toplamda ${total}.`;
}

/** Önizlemede en anlamlı kitaplar önde: bitenlerde son okunan, sıradakilerde ada göre. */
function sortForShelf(books: BookDetailDto[], shelf: Shelf): BookDetailDto[] {
  const byTitle = (a: BookDetailDto, b: BookDetailDto) => a.title.localeCompare(b.title, "tr-TR");
  return [...books].sort(shelf === "planned" ? byTitle : (a, b) => (b.lastReadAt ?? "").localeCompare(a.lastReadAt ?? "") || byTitle(a, b));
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

/** Son 7 günün sayfa sütunları; seçili günün (varsayılan bugün) okunan kitapları ve sayfaları altında. */
function ReadingLog({ data }: { data: LibrarySummaryDto }) {
  const todayKey = toDateKey(new Date());
  const days = recentDateKeys(todayKey, 7);
  const [selected, setSelected] = useState(todayKey);
  const preferences = useLibraryPreferences();
  const updatePreferences = useUpdateLibraryPreferences();
  const [goalOpen, setGoalOpen] = useState(false);
  const goal = preferences.data?.weeklyPagesGoal ?? null;
  const dailyGoal = goal ? dailyTarget(goal) : null;
  const pagesByDay = days.map(key => booksReadOn(key, data.books).reduce((sum, item) => sum + item.pages, 0));
  // Hedef çizgisi her zaman grafiğin içinde kalsın diye ölçek hedefi de kapsar.
  const maximum = Math.max(1, dailyGoal ?? 0, ...pagesByDay);
  const dayBooks = booksReadOn(selected, data.books);
  const dayPages = dayBooks.reduce((sum, item) => sum + item.pages, 0);
  const week = weeklyReading(data.books, todayKey);
  const change = describeWeekChange(week);

  return (
    <Card>
      {/* Haftalık özet günlüğün başlığıdır: sayılar hemen altındaki 7 günlük sütunlarla birlikte okunur. */}
      <View style={styles.summaryHeader}>
        <Text style={styles.eyebrow}>Son 7 gün</Text>
        <Pressable accessibilityRole="button" onPress={() => setGoalOpen(true)} hitSlop={8} style={styles.goalLink}>
          <Ionicons name="flag-outline" size={16} color={mobileTheme.colors.primaryDeep} />
          <Text style={styles.goalLinkText}>{goal ? "Hedef" : "Hedef koy"}</Text>
        </Pressable>
      </View>
      <Text style={styles.summaryValue} accessibilityRole="header">
        {week.pages} sayfa
        <Text style={styles.summaryDays}>
          {"  "}· {week.days === 0 ? "henüz okuma yok" : week.days === 7 ? "her gün okudun" : `${week.days} gün okudun`}
        </Text>
      </Text>
      {goal ? <GoalSummary books={data.books} todayKey={todayKey} pages={week.pages} goal={goal} /> : null}
      {change ? <Text style={styles.muted}>{change}</Text> : null}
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
              onPress={() => setSelected(key)}
              style={styles.weekDay}
            >
              <View style={styles.weekValueRow}>
                {reached ? <Ionicons name="checkmark" size={12} color={mobileTheme.colors.success} /> : null}
                <Text style={[styles.weekValue, reached && styles.weekValueReached, isSelected && styles.weekSelectedText]}>{pages || ""}</Text>
              </View>
              <View style={[styles.weekTrack, isSelected && styles.weekTrackSelected]}>
                <View style={[styles.weekFill, reached && styles.weekFillReached, { height: `${(pages / maximum) * 100}%` }]} />
                {/* Günlük hedef çizgisi: her sütunda aynı yükseklikte, yan yana tek çizgi gibi okunur. Üst kenarda kırpılmasın diye en fazla %96. */}
                {dailyGoal ? <View pointerEvents="none" style={[styles.targetLine, { bottom: `${Math.min(96, (dailyGoal / maximum) * 100)}%` }]} /> : null}
              </View>
              <Text style={[styles.weekLabel, isSelected && styles.weekSelectedText]}>
                {fromDateKey(key).toLocaleDateString("tr-TR", { weekday: "short" })}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {dailyGoal ? (
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={styles.legendLine} />
            <Text style={styles.muted}>Günlük hedef {dailyGoal} sayfa</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendSwatch, styles.weekFillReached]} />
            <Text style={styles.muted}>Hedefte / üstünde</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendSwatch, styles.weekFill]} />
            <Text style={styles.muted}>Altında</Text>
          </View>
        </View>
      ) : null}

      <View style={styles.dayHeader} accessibilityLiveRegion="polite">
        <Text style={styles.dayTitle}>{selected === todayKey ? "Bugün" : formatDayTitle(selected)}</Text>
        <Text style={styles.dayTotal}>{dayPages ? `${dayPages} sayfa` : ""}</Text>
      </View>
      {dailyGoal ? <DayGoalLine pages={dayPages} target={dailyGoal} /> : null}
      {dayBooks.length ? (
        dayBooks.map(item => (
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
        ))
      ) : (
        <Text style={styles.muted}>{selected === todayKey ? "Bugün henüz okuma kaydın yok." : "Bu gün okuma kaydı yok."}</Text>
      )}
      <Sheet visible={goalOpen} title="Haftalık okuma hedefi" onClose={() => setGoalOpen(false)}>
        {goalOpen ? (
          <WeeklyGoalForm
            goal={goal}
            pages={week.pages}
            onSave={next => updatePreferences.mutate({ weeklyPagesGoal: next }, { onSuccess: () => setGoalOpen(false) })}
          />
        ) : null}
      </Sheet>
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

/** Seçili günün günlük hedefe göre durumu (grafiğin altında, gün başlığının yanında). */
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
 * Hedefe göre durum: okunan / hedef, "altında · tam · üstünde" ve fark. Durum yalnız renkle değil ikon ve
 * cümleyle de anlatılır. Altında geçmiş haftaların aynı hedefe göre durumu açılabilir.
 */
function GoalSummary({ books, todayKey, pages, goal }: { books: readonly BookDetailDto[]; todayKey: string; pages: number; goal: number }) {
  const [showHistory, setShowHistory] = useState(false);
  const status = goalStatus(pages, goal);
  const visual = goalVisual[status.kind];
  const weeks = rollingWeeks(books, todayKey, weekLabels.length);
  return (
    <View style={styles.goal}>
      <View style={styles.goalRow} accessible accessibilityLabel={`Haftalık hedef ${goal} sayfa, okunan ${pages}. ${describeGoalStatus(status)}.`}>
        <Ionicons name={visual.icon} size={20} color={visual.color} />
        <Text style={[styles.goalStatus, { color: visual.color }]}>{describeGoalStatus(status)}</Text>
        <Text style={styles.goalNumbers}>
          {pages} / {goal}
        </Text>
      </View>
      <ProgressBar
        value={pages / goal}
        color={status.kind === "below" ? undefined : mobileTheme.colors.success}
        label={`Haftalık hedefe ilerleme yüzde ${Math.round((pages / goal) * 100)}`}
      />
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
    </View>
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
  carousel: { flexGrow: 0, marginHorizontal: -20 },
  carouselRow: { gap: 12, paddingHorizontal: 20 },
  carouselItem: { width: 290 },
  reading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  readingCopy: { flex: 1, gap: 2 },
  bookTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  progressLine: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  progressBar: { flex: 1 },
  percent: { ...mobileTheme.type.label, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  update: {
    width: mobileTheme.touchTarget.min,
    height: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.touchTarget.min / 2,
    backgroundColor: mobileTheme.colors.primaryDeep,
  },
  cardTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  summaryHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: -8 },
  eyebrow: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  goalLink: { minHeight: mobileTheme.touchTarget.min, flexDirection: "row", alignItems: "center", gap: 4 },
  goalLinkText: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep },
  summaryValue: { ...mobileTheme.type.title, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  summaryDays: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  goal: { gap: 8 },
  goalRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  goalStatus: { flex: 1, ...mobileTheme.type.label },
  goalNumbers: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  historyToggle: { minHeight: mobileTheme.touchTarget.min, flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start" },
  historyRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 4 },
  historyStatus: { width: 64, flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 4 },
  historyStatusText: { ...mobileTheme.type.label, fontVariant: ["tabular-nums"] },
  goalForm: { gap: 14 },
  shelfCopy: { flex: 1, gap: 2 },
  more: { minHeight: mobileTheme.touchTarget.min, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4 },
  moreText: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep },
  week: { flexDirection: "row", gap: 8 },
  weekDay: { flex: 1, alignItems: "center", gap: 4 },
  weekValue: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"], minHeight: 16 },
  weekTrack: { width: "100%", height: 72, justifyContent: "flex-end", overflow: "hidden", borderRadius: 8, backgroundColor: mobileTheme.colors.surfaceRaised },
  weekFill: { width: "100%", backgroundColor: mobileTheme.colors.primary },
  weekFillReached: { backgroundColor: mobileTheme.colors.success },
  weekValueRow: { minHeight: 16, flexDirection: "row", alignItems: "center", gap: 1 },
  weekValueReached: { color: mobileTheme.colors.success, fontWeight: "700" },
  targetLine: { position: "absolute", left: 0, right: 0, height: 2, backgroundColor: mobileTheme.colors.primaryDeep },
  legend: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendLine: { width: 18, height: 2, backgroundColor: mobileTheme.colors.primaryDeep },
  legendSwatch: { width: 12, height: 12, borderRadius: 3 },
  dayGoalText: { ...mobileTheme.type.label },
  weekLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  weekTrackSelected: { borderWidth: 2, borderColor: mobileTheme.colors.primaryDeep },
  weekSelectedText: { color: mobileTheme.colors.text, fontWeight: "700" },
  dayHeader: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12, paddingTop: 4 },
  dayTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, textTransform: "capitalize" },
  dayTotal: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  logRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 6 },
  logTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  logValue: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  pressed: { opacity: 0.8 },
}));
