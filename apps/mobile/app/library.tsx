import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from "react-native";
import type { BookDetailDto, LibrarySummaryDto } from "@personalhub/api-client";
import { Screen } from "@/components/Screen";
import { MobileApiError, mobileApi } from "@/api/client";
import { mobileTheme } from "@/theme";
import { Choice, Metric, Panel, Row, SectionTitle, BodyText } from "@/components/ModulePrimitives";
import { MonthlyCalendar, monthDateKey } from "@/components/MonthlyCalendar";
import { MiniBarChart } from "@/components/MiniBarChart";

const filters = [
  { id: "all", label: "Tümü" },
  { id: "reading", label: "Okunuyor" },
  { id: "planned", label: "Okunacak" },
  { id: "done", label: "Tamamlandı" },
] as const;

type BookFilter = typeof filters[number]["id"];
type LibraryView = "shelf" | "calendar" | "analytics";

function statusLabel(status: number): string {
  switch (status) {
    case 1: return "Okunacak";
    case 2: return "Okunuyor";
    case 3: return "Tamamlandı";
    case 4: return "Ara verildi";
    default: return "Durum bilinmiyor";
  }
}

function formatDate(date: string): string {
  return new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", year: "numeric" }).format(new Date(date));
}

export default function LibraryScreen() {
  const [summary, setSummary] = useState<LibrarySummaryDto | null>(null);
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [filter, setFilter] = useState<BookFilter>("all");
  const [view, setView] = useState<LibraryView>("shelf");
  const [month, setMonth] = useState(() => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), 1, 12); });
  const [selectedDate, setSelectedDate] = useState(monthDateKey(new Date()));
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [duration, setDuration] = useState("30");
  const [endPage, setEndPage] = useState("");

  const loadLibrary = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");
    try {
      const response = await mobileApi.getLibrarySummary();
      setSummary(response.data);
      setSelectedBookId(current => response.data.books.some(book => book.id === current) ? current : response.data.books.find(book => book.status === 2)?.id ?? response.data.books[0]?.id ?? null);
    } catch (error) {
      setErrorMessage(error instanceof MobileApiError ? error.message : "Kitaplar yüklenemedi.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { void loadLibrary(); }, [loadLibrary]);

  const filteredBooks = useMemo(() => (summary?.books ?? []).filter(book => {
    if (filter === "all") return true;
    if (filter === "reading") return book.status === 2;
    if (filter === "planned") return book.status === 1;
    return book.status === 3;
  }), [filter, summary]);
  const selectedBook = summary?.books.find(book => book.id === selectedBookId) ?? null;
  const allSessions = useMemo(() => (summary?.books ?? []).flatMap(book => book.readingSessions.map(session => ({ ...session, bookTitle: book.title }))), [summary]);
  const readingCalendarValues = useMemo(() => allSessions.reduce<Record<string, number>>((values, session) => { const key = monthDateKey(new Date(session.createdAt)); values[key] = (values[key] ?? 0) + (session.pagesRead ?? 0); return values; }, {}), [allSessions]);
  const selectedDaySessions = allSessions.filter(session => monthDateKey(new Date(session.createdAt)) === selectedDate);
  const readingDays = new Set(allSessions.map(session => monthDateKey(new Date(session.createdAt)))).size;
  const pageChart = Array.from({ length: 8 }, (_, index) => { const date = new Date(month.getFullYear(), month.getMonth() - 7 + index, 1, 12); const pages = allSessions.filter(session => { const sessionDate = new Date(session.createdAt); return sessionDate.getFullYear() === date.getFullYear() && sessionDate.getMonth() === date.getMonth(); }).reduce((sum, session) => sum + (session.pagesRead ?? 0), 0); return { label: date.toLocaleDateString("tr-TR", { month: "short" }), value: pages }; });

  const selectBook = (book: BookDetailDto) => {
    setSelectedBookId(book.id);
    setEndPage(String(book.currentPage));
    setFormMessage("");
  };

  const saveReadingSession = async () => {
    if (!selectedBook) return;
    const durationMinutes = Number(duration);
    const finalPage = Number(endPage);
    if (!Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > 600) {
      setFormMessage("Okuma süresi 1 ile 600 dakika arasında olmalı.");
      return;
    }
    if (!Number.isInteger(finalPage) || finalPage < selectedBook.currentPage || finalPage > selectedBook.totalPages) {
      setFormMessage(`Son sayfa ${selectedBook.currentPage} ile ${selectedBook.totalPages} arasında olmalı.`);
      return;
    }
    if (finalPage === selectedBook.currentPage) {
      setFormMessage("Okuduğun son sayfayı girerek ilerlemeni kaydet.");
      return;
    }

    setIsSaving(true);
    setFormMessage("");
    try {
      const response = await mobileApi.recordReadingSession(selectedBook.id, {
        durationMinutes,
        newCurrentPage: finalPage,
        startPage: selectedBook.currentPage,
        endPage: finalPage,
        sessionDate: new Date().toISOString(),
      });
      setSummary(current => current ? {
        ...current,
        books: current.books.map(book => book.id === response.data.id ? response.data : book),
        totalPagesRead: current.totalPagesRead + Math.max(0, finalPage - selectedBook.currentPage),
        totalMinutesRead: current.totalMinutesRead + durationMinutes,
      } : current);
      setEndPage(String(finalPage));
      setFormMessage("Okuma seansı kaydedildi.");
    } catch (error) {
      setFormMessage(error instanceof MobileApiError ? error.message : "Okuma seansı kaydedilemedi.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Screen refreshControl={<RefreshControl refreshing={isLoading && summary !== null} onRefresh={() => void loadLibrary()} tintColor={mobileTheme.colors.primary} />}>
      <View style={styles.header}>
        <Text style={styles.kicker}>OKUMA ALANIN</Text>
        <Text style={styles.title}>Kitap rafı</Text>
        <Text style={styles.subtitle}>Okuduğun kitapları ve günlük ilerlemeni takip et.</Text>
      </View>

      {isLoading && !summary && <View style={styles.stateCard}><ActivityIndicator color={mobileTheme.colors.primary} /><Text style={styles.muted}>Kitaplar yükleniyor…</Text></View>}
      {!!errorMessage && <View style={styles.stateCard}><Text style={styles.errorText}>{errorMessage}</Text><ActionButton label="Yeniden yükle" onPress={() => void loadLibrary()} /></View>}

      {!!summary && (
        <>
          <View style={styles.statsRow}>
            <StatCard value={`${summary.currentlyReading}`} label="Okunuyor" />
            <StatCard value={`${summary.completedBooks}`} label="Tamamlandı" />
            <StatCard value={`${summary.totalPagesRead}`} label="Sayfa" />
          </View>

          <View style={styles.viewPicker}>{([["shelf", "Raf"], ["calendar", "Takvim"], ["analytics", "İstatistik"]] as [LibraryView, string][]).map(([id, label]) => <Choice key={id} label={label} selected={view === id} onPress={() => setView(id)} />)}</View>

          {view === "calendar" && <>
            <MonthlyCalendar month={month} values={readingCalendarValues} selectedDate={selectedDate} onSelect={setSelectedDate} onMonthChange={setMonth} valueLabel="sayfa" />
            <View style={styles.detailCard}><Text style={styles.sectionTitle}>{new Date(`${selectedDate}T12:00:00`).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })} okuma geçmişi</Text>{selectedDaySessions.length ? selectedDaySessions.map(session => <View key={session.id} style={styles.historyRow}><View style={styles.historyCopy}><Text style={styles.historyDate}>{session.bookTitle}</Text><Text style={styles.historyMeta}>{session.pagesRead ?? 0} sayfa · {session.durationMinutes} dk</Text></View><Text style={styles.historyRange}>{session.startPage ?? 0}–{session.endPage ?? 0}</Text></View>) : <Text style={styles.muted}>Bu tarihte okuma seansı bulunmuyor.</Text>}</View>
          </>}

          {view === "analytics" && <>
            <Row><Metric label="Okunan sayfa" value={String(summary.totalPagesRead)} /><Metric label="Okuma günü" value={String(readingDays)} /><Metric label="Toplam süre" value={`${summary.totalMinutesRead} dk`} /></Row>
            <Panel><SectionTitle>Aylara göre okunan sayfa</SectionTitle><MiniBarChart items={pageChart} formatValue={value => `${value} s.`} /></Panel>
            <Panel><SectionTitle>Okuma alışkanlığı</SectionTitle><BodyText>{allSessions.length} seans kaydedildi. Seans başına ortalama {allSessions.length ? Math.round(summary.totalPagesRead / allSessions.length) : 0} sayfa okundu.</BodyText><BodyText muted>Bir kitabı tekrar okumaya başladığında yeni okuma turundaki seanslar da takvimde gün gün görünür.</BodyText></Panel>
          </>}

          {view === "shelf" && <>
          <View style={styles.filterRow}>
            {filters.map(item => (
              <Pressable key={item.id} accessibilityRole="button" accessibilityState={{ selected: filter === item.id }} onPress={() => setFilter(item.id)} style={[styles.filterChip, filter === item.id && styles.filterChipSelected]}>
                <Text style={[styles.filterText, filter === item.id && styles.filterTextSelected]}>{item.label}</Text>
              </Pressable>
            ))}
          </View>

          {filteredBooks.length === 0 ? (
            <View style={styles.stateCard}><Text style={styles.muted}>{summary.books.length ? "Bu filtrede kitap bulunmuyor." : "Henüz kitap eklenmemiş. Kitapları web uygulamasından ekleyebilirsin."}</Text></View>
          ) : filteredBooks.map(book => (
            <Pressable key={book.id} accessibilityRole="button" accessibilityState={{ selected: selectedBookId === book.id }} onPress={() => selectBook(book)} style={[styles.bookCard, selectedBookId === book.id && styles.bookCardSelected]}>
              <View style={styles.bookHeader}>
                <View style={styles.bookCopy}>
                  <Text numberOfLines={1} style={styles.bookTitle}>{book.title}</Text>
                  <Text numberOfLines={1} style={styles.bookAuthor}>{book.author || "Yazar belirtilmemiş"}</Text>
                </View>
                <Text style={styles.statusText}>{statusLabel(book.status)}</Text>
              </View>
              <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${Math.min(100, Math.max(0, book.progressPercentage))}%` }]} /></View>
              <View style={styles.bookFooter}>
                <Text style={styles.bookMeta}>{book.currentPage} / {book.totalPages} sayfa</Text>
                <Text style={styles.bookMeta}>{Math.round(book.progressPercentage)}%</Text>
              </View>
            </Pressable>
          ))}

          {!!selectedBook && (
            <View style={styles.detailCard}>
              <Text style={styles.sectionTitle}>Okuma geçmişi</Text>
              <Text style={styles.detailSubtitle}>{selectedBook.currentReadingCycle}. okuma turu · {selectedBook.sessionCount} seans · {selectedBook.totalMinutesRead} dakika</Text>
              {selectedBook.readingSessions.length === 0 ? <Text style={styles.muted}>Bu kitap için henüz okuma seansı yok.</Text> : selectedBook.readingSessions.slice(0, 4).map(session => (
                <View key={session.id} style={styles.historyRow}>
                  <View style={styles.historyCopy}>
                    <Text style={styles.historyDate}>{formatDate(session.createdAt)}</Text>
                    <Text style={styles.historyMeta}>{session.pagesRead ?? 0} sayfa · {session.durationMinutes} dk</Text>
                  </View>
                  <Text style={styles.historyRange}>{session.startPage ?? 0}–{session.endPage ?? 0}</Text>
                </View>
              ))}
            </View>
          )}

          {!!selectedBook && selectedBook.status === 2 && selectedBook.currentPage < selectedBook.totalPages && (
            <View style={styles.formCard}>
              <Text style={styles.sectionTitle}>Okuma seansı ekle</Text>
              <Text style={styles.formHint}>Şu an {selectedBook.currentPage}. sayfadasın. Ulaştığın son sayfayı gir.</Text>
              <View style={styles.formRow}>
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Son sayfa</Text>
                  <TextInput value={endPage} onChangeText={value => setEndPage(value.replace(/[^0-9]/g, ""))} keyboardType="number-pad" placeholder={`${selectedBook.currentPage}`} placeholderTextColor={mobileTheme.colors.textMuted} style={styles.input} accessibilityLabel="Okunan son sayfa" />
                </View>
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Süre (dakika)</Text>
                  <TextInput value={duration} onChangeText={value => setDuration(value.replace(/[^0-9]/g, ""))} keyboardType="number-pad" style={styles.input} accessibilityLabel="Okuma süresi dakika" />
                </View>
              </View>
              {!!formMessage && <Text style={formMessage === "Okuma seansı kaydedildi." ? styles.successText : styles.errorText}>{formMessage}</Text>}
              <ActionButton label={isSaving ? "Kaydediliyor…" : "İlerlemeyi kaydet"} disabled={isSaving} onPress={() => void saveReadingSession()} />
            </View>
          )}
          </>}
        </>
      )}
    </Screen>
  );
}

function StatCard({ value, label }: { value: string; label: string }) {
  return <View style={styles.statCard}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>;
}

function ActionButton({ label, onPress, disabled = false }: { label: string; onPress: () => void; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={[styles.actionButton, disabled && styles.actionButtonDisabled]}><Text style={styles.actionButtonText}>{label}</Text></Pressable>;
}

const styles = StyleSheet.create({
  header: { paddingTop: mobileTheme.spacing.md, paddingBottom: mobileTheme.spacing.sm },
  kicker: { color: mobileTheme.colors.primary, fontSize: 11, fontWeight: "700", letterSpacing: 1.2 },
  title: { marginTop: 7, color: mobileTheme.colors.text, fontSize: 28, fontWeight: "700" },
  subtitle: { marginTop: 6, color: mobileTheme.colors.textSecondary, fontSize: 14, lineHeight: 21 },
  statsRow: { flexDirection: "row", gap: 8 },
  viewPicker: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  statCard: { flex: 1, minHeight: 70, justifyContent: "center", gap: 5, paddingHorizontal: 11, borderRadius: mobileTheme.radius.md, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.surface },
  statValue: { color: mobileTheme.colors.text, fontSize: 18, fontWeight: "700" },
  statLabel: { color: mobileTheme.colors.textMuted, fontSize: 10 },
  filterRow: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  filterChip: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: mobileTheme.radius.full, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.surface },
  filterChipSelected: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  filterText: { color: mobileTheme.colors.textSecondary, fontSize: 11, fontWeight: "600" },
  filterTextSelected: { color: mobileTheme.colors.primary },
  bookCard: { gap: 10, padding: 13, borderRadius: mobileTheme.radius.md, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.surface },
  bookCardSelected: { borderColor: mobileTheme.colors.primary },
  bookHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  bookCopy: { flex: 1, gap: 4 },
  bookTitle: { color: mobileTheme.colors.text, fontSize: 13, fontWeight: "700" },
  bookAuthor: { color: mobileTheme.colors.textMuted, fontSize: 11 },
  statusText: { color: mobileTheme.colors.primary, fontSize: 10, fontWeight: "600" },
  progressTrack: { height: 5, overflow: "hidden", borderRadius: 3, backgroundColor: mobileTheme.colors.surfaceRaised },
  progressFill: { height: "100%", borderRadius: 3, backgroundColor: mobileTheme.colors.primary },
  bookFooter: { flexDirection: "row", justifyContent: "space-between" },
  bookMeta: { color: mobileTheme.colors.textSecondary, fontSize: 10 },
  detailCard: { gap: 10, padding: 14, borderRadius: mobileTheme.radius.md, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.surface },
  sectionTitle: { color: mobileTheme.colors.text, fontSize: 15, fontWeight: "700" },
  detailSubtitle: { color: mobileTheme.colors.textMuted, fontSize: 11 },
  historyRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 8, borderTopWidth: 1, borderTopColor: mobileTheme.colors.border },
  historyCopy: { gap: 3 },
  historyDate: { color: mobileTheme.colors.textSecondary, fontSize: 11, fontWeight: "600" },
  historyMeta: { color: mobileTheme.colors.textMuted, fontSize: 10 },
  historyRange: { color: mobileTheme.colors.textSecondary, fontSize: 11, fontVariant: ["tabular-nums"] },
  formCard: { gap: 12, padding: 14, borderRadius: mobileTheme.radius.md, borderWidth: 1, borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.surface },
  formHint: { color: mobileTheme.colors.textMuted, fontSize: 11, lineHeight: 16 },
  formRow: { flexDirection: "row", gap: 9 },
  fieldGroup: { flex: 1, gap: 6 },
  fieldLabel: { color: mobileTheme.colors.textSecondary, fontSize: 11, fontWeight: "600" },
  input: { minHeight: 43, paddingHorizontal: 11, paddingVertical: 9, borderRadius: mobileTheme.radius.sm, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.background, color: mobileTheme.colors.text, fontSize: 14 },
  actionButton: { alignItems: "center", paddingVertical: 12, borderRadius: mobileTheme.radius.sm, backgroundColor: mobileTheme.colors.primary },
  actionButtonDisabled: { opacity: 0.6 },
  actionButtonText: { color: mobileTheme.colors.onPrimary, fontSize: 13, fontWeight: "700" },
  stateCard: { alignItems: "center", gap: 10, padding: 18, borderRadius: mobileTheme.radius.md, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.surface },
  muted: { color: mobileTheme.colors.textMuted, fontSize: 11, lineHeight: 17, textAlign: "center" },
  errorText: { color: mobileTheme.colors.danger, fontSize: 12, lineHeight: 17 },
  successText: { color: mobileTheme.colors.primary, fontSize: 12, fontWeight: "600" },
});
