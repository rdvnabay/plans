import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { BookDetailDto, LibrarySummaryDto } from "@personalhub/api-client";
import { formatDuration } from "@personalhub/shared";
import { MiniBarChart } from "@/components/MiniBarChart";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { MonthlyCalendar } from "@/components/MonthlyCalendar";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip, SegmentedControl } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { ListRow } from "@/components/ui/ListRow";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getMutationError, QueryState } from "@/components/ui/QueryState";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatRow, StatTile } from "@/components/ui/StatTile";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import { BOOK_STATUS, statusLabel, useLibrarySummary, useRecordReading } from "@/features/library/api";
import { dayKeyOf, formatDayTitle, useMonthSelection } from "@/features/modules/shared";
import { mobileTheme } from "@/theme";

type LibrarySection = "read" | "shelf" | "history";

const sections = [
  { value: "read", label: "Oku" },
  { value: "shelf", label: "Raf" },
  { value: "history", label: "Geçmiş" },
] as const;

const shelfFilters = [
  { id: "all", label: "Tümü" },
  { id: BOOK_STATUS.reading, label: "Okunuyor" },
  { id: BOOK_STATUS.planned, label: "Okunacak" },
  { id: BOOK_STATUS.done, label: "Tamamlandı" },
] as const;

export function LibraryScreen() {
  const [section, setSection] = useState<LibrarySection>("read");
  const summary = useLibrarySummary();
  return (
    <Screen>
      <ScreenHeader showBack title="Kitaplar" subtitle="Okuduğun sayfayı kaydet, ilerlemeni gör." />
      <QueryState query={summary} loadingText="Kitapların yükleniyor…">
        {data => (
          <>
            <StatRow>
              <StatTile label="Okunuyor" value={String(data.currentlyReading)} />
              <StatTile label="Tamamlandı" value={String(data.completedBooks)} />
              <StatTile label="Sayfa" value={String(data.totalPagesRead)} />
            </StatRow>
            <SegmentedControl options={sections} value={section} onChange={setSection} />
            {section === "read" ? (
              <ReadSection books={data.books} onOpenShelf={() => setSection("shelf")} />
            ) : section === "shelf" ? (
              <ShelfSection books={data.books} />
            ) : (
              <HistorySection summary={data} />
            )}
          </>
        )}
      </QueryState>
    </Screen>
  );
}

function ReadSection({ books, onOpenShelf }: { books: BookDetailDto[]; onOpenShelf: () => void }) {
  const reading = books.filter(book => book.status === BOOK_STATUS.reading && book.currentPage < book.totalPages);
  const [selectedId, setSelectedId] = useState<string | null>(reading[0]?.id ?? null);
  const [saved, setSaved] = useState<Status>(null);
  const selected = reading.find(book => book.id === selectedId) ?? reading[0];

  if (!selected) {
    return (
      <EmptyState
        icon="book-outline"
        title="Şu an okuduğun kitap yok"
        message="Raftaki bir kitabı web uygulamasında “Okunuyor” yaptığında burada okuma kaydı girebilirsin."
        actionLabel="Rafa göz at"
        onAction={onOpenShelf}
      />
    );
  }

  return (
    <>
      {reading.length > 1 ? (
        <View style={styles.chips}>
          {reading.map(book => (
            <Chip key={book.id} label={book.title} selected={book.id === selected.id} onPress={() => setSelectedId(book.id)} />
          ))}
        </View>
      ) : null}
      <BookSummary book={selected} />
      <StatusMessage status={saved} />
      <ReadingForm key={`${selected.id}-${selected.currentPage}`} book={selected} onSaved={message => setSaved({ tone: "success", text: message })} />
    </>
  );
}

function BookSummary({ book }: { book: BookDetailDto }) {
  return (
    <Card>
      <View style={styles.bookHeading}>
        <View style={styles.bookCopy}>
          <Text numberOfLines={2} style={styles.bookTitle}>
            {book.title}
          </Text>
          <Text numberOfLines={1} style={styles.muted}>
            {book.author || "Yazar belirtilmemiş"}
          </Text>
        </View>
        <Text style={styles.percent}>%{Math.round(book.progressPercentage)}</Text>
      </View>
      <ProgressBar value={book.progressPercentage / 100} label={`${book.title} ilerlemesi yüzde ${Math.round(book.progressPercentage)}`} />
      <Text style={styles.muted}>
        {book.currentPage} / {book.totalPages} sayfa · {book.sessionCount} seans · {formatDuration(book.totalMinutesRead)}
      </Text>
    </Card>
  );
}

function ReadingForm({ book, onSaved }: { book: BookDetailDto; onSaved: (message: string) => void }) {
  const record = useRecordReading();
  const remaining = book.totalPages - book.currentPage;
  const [pages, setPages] = useState(Math.min(10, remaining));
  const [minutes, setMinutes] = useState(20);
  const [status, setStatus] = useState<Status>(null);
  const presets = [5, 10, 20, 50].filter(value => value <= remaining);

  const save = () => {
    setStatus(null);
    const endPage = book.currentPage + pages;
    record.mutate(
      {
        bookId: book.id,
        payload: { durationMinutes: minutes, newCurrentPage: endPage, startPage: book.currentPage, endPage, sessionDate: new Date().toISOString() },
      },
      {
        onSuccess: () => onSaved(`${pages} sayfa kaydedildi; ${endPage}. sayfadasın.`),
        onError: error => setStatus({ tone: "error", text: getMutationError(error, "Okuma kaydedilemedi.") }),
      }
    );
  };

  return (
    <Card>
      <SectionHeader title="Bugünkü okuma" />
      <NumberStepper label="Okunan sayfa" unit="sayfa" value={pages} onChange={setPages} min={1} max={remaining} presets={presets} />
      <Text style={styles.muted} accessibilityLiveRegion="polite">
        {book.currentPage}. sayfadan {book.currentPage + pages}. sayfaya
        {book.currentPage + pages === book.totalPages ? " · kitabı bitiriyorsun!" : ""}
      </Text>
      <NumberStepper label="Süre" unit="dk" value={minutes} onChange={setMinutes} step={5} min={5} max={600} presets={[15, 30, 45]} />
      <StatusMessage status={status} />
      <Button label="Okumayı kaydet" loading={record.isPending} onPress={save} />
    </Card>
  );
}

function ShelfSection({ books }: { books: BookDetailDto[] }) {
  const [filter, setFilter] = useState<(typeof shelfFilters)[number]["id"]>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const visible = books.filter(book => filter === "all" || book.status === filter);

  return (
    <>
      <View style={styles.chips}>
        {shelfFilters.map(item => (
          <Chip key={String(item.id)} label={item.label} selected={filter === item.id} onPress={() => setFilter(item.id)} />
        ))}
      </View>
      {visible.length === 0 ? (
        <Text style={styles.muted}>{books.length ? "Bu filtrede kitap yok." : "Henüz kitap eklenmemiş. Kitapları web uygulamasından ekleyebilirsin."}</Text>
      ) : (
        visible.map(book => {
          const open = openId === book.id;
          return (
            <Pressable
              key={book.id}
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              accessibilityHint="Okuma geçmişini göster"
              onPress={() => setOpenId(open ? null : book.id)}
              style={styles.shelfItem}
            >
              <View style={styles.bookHeading}>
                <View style={styles.bookCopy}>
                  <Text numberOfLines={1} style={styles.shelfTitle}>
                    {book.title}
                  </Text>
                  <Text numberOfLines={1} style={styles.muted}>
                    {book.author || "Yazar belirtilmemiş"} · {statusLabel(book.status)}
                  </Text>
                </View>
                <Text style={styles.value}>
                  {book.currentPage}/{book.totalPages}
                </Text>
              </View>
              <ProgressBar value={book.progressPercentage / 100} label={`${book.title} ilerlemesi yüzde ${Math.round(book.progressPercentage)}`} />
              {open ? (
                book.readingSessions.length ? (
                  book.readingSessions.slice(0, 4).map(session => (
                    <Text key={session.id} style={styles.muted}>
                      {new Date(session.createdAt).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })} · {session.pagesRead ?? 0} sayfa ·{" "}
                      {formatDuration(session.durationMinutes)}
                    </Text>
                  ))
                ) : (
                  <Text style={styles.muted}>Bu kitap için henüz okuma kaydı yok.</Text>
                )
              ) : null}
            </Pressable>
          );
        })
      )}
    </>
  );
}

function HistorySection({ summary }: { summary: LibrarySummaryDto }) {
  const { month, setMonth, selectedDate, setSelectedDate } = useMonthSelection();
  const sessions = summary.books.flatMap(book => book.readingSessions.map(session => ({ ...session, bookTitle: book.title })));
  const values = sessions.reduce<Record<string, number>>((map, session) => {
    const key = dayKeyOf(session.createdAt);
    map[key] = (map[key] ?? 0) + Math.max(session.pagesRead ?? 0, 1);
    return map;
  }, {});
  const daySessions = sessions.filter(session => dayKeyOf(session.createdAt) === selectedDate);
  const monthlyPages = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(month.getFullYear(), month.getMonth() - 5 + index, 1, 12);
    const value = sessions
      .filter(session => {
        const created = new Date(session.createdAt);
        return created.getFullYear() === date.getFullYear() && created.getMonth() === date.getMonth();
      })
      .reduce((total, session) => total + (session.pagesRead ?? 0), 0);
    return { label: date.toLocaleDateString("tr-TR", { month: "short" }), value };
  });

  return (
    <>
      <MonthlyCalendar month={month} values={values} selectedDate={selectedDate} onSelect={setSelectedDate} onMonthChange={setMonth} valueLabel="sayfa" />
      <Card>
        <SectionHeader title={formatDayTitle(selectedDate)} />
        {daySessions.length ? (
          daySessions.map(session => (
            <ListRow
              key={session.id}
              icon="book-outline"
              title={session.bookTitle}
              subtitle={`${session.startPage ?? 0}–${session.endPage ?? 0}. sayfalar`}
              trailing={<Text style={styles.value}>{session.pagesRead ?? 0} sayfa</Text>}
            />
          ))
        ) : (
          <Text style={styles.muted}>Bu gün okuma kaydı yok.</Text>
        )}
      </Card>
      <Card>
        <SectionHeader title="Aylara göre sayfa" />
        <MiniBarChart items={monthlyPages} formatValue={value => `${value} sayfa`} />
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  bookHeading: { flexDirection: "row", alignItems: "center", gap: 12 },
  bookCopy: { flex: 1, gap: 2 },
  bookTitle: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  percent: { ...mobileTheme.type.heading, color: mobileTheme.colors.primary, fontVariant: ["tabular-nums"] },
  shelfItem: {
    gap: 10,
    padding: 16,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  shelfTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  value: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
});
