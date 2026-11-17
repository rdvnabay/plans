import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { BookCover } from "@/features/library/BookCover";
import { mobileTheme, themedStyles } from "@/theme";
import type { BookItem, BookTabId, ShelfFilter } from "../types";

type ConceptComponentProps = {
  activeTab: BookTabId;
  books: BookItem[];
  todayPages: number;
  onSelectBook: (bookId: string) => void;
  onAddPages: (bookId: string, delta: number) => void;
  goalMode: "tiered" | "weekly";
  onChangeGoalMode: (mode: "tiered" | "weekly") => void;
  analyticsRange: "7G" | "30G";
  onChangeAnalyticsRange: (range: "7G" | "30G") => void;
};

export function EditorialConcept({
  activeTab,
  books,
  todayPages,
  onSelectBook,
  onAddPages,
  goalMode,
  onChangeGoalMode,
  analyticsRange,
  onChangeAnalyticsRange,
}: ConceptComponentProps) {
  const [readingIdx, setReadingIdx] = useState(0);
  const [shelfFilter, setShelfFilter] = useState<ShelfFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("Tümü");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");

  const readingBooks = useMemo(() => books.filter(b => b.status === "reading"), [books]);
  const activeReadingBook = readingBooks[readingIdx % Math.max(readingBooks.length, 1)] ?? books[0];

  const filteredBooks = useMemo(() => {
    return books.filter(b => {
      const statusOk = shelfFilter === "all" || b.status === shelfFilter;
      const catOk = categoryFilter === "Tümü" || b.category === categoryFilter;
      const q = searchQuery.trim().toLowerCase();
      const qOk = !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q);
      return statusOk && catOk && qOk;
    });
  }, [books, shelfFilter, categoryFilter, searchQuery]);

  const counts = useMemo(
    () => ({
      all: books.length,
      reading: books.filter(b => b.status === "reading").length,
      planned: books.filter(b => b.status === "planned").length,
      done: books.filter(b => b.status === "done").length,
      paused: books.filter(b => b.status === "paused").length,
    }),
    [books]
  );

  // ---------------------------------------------------------------------------
  // 1. SEKME: OKUMA
  // ---------------------------------------------------------------------------
  if (activeTab === "reading") {
    const percent = Math.min(
      100,
      Math.round((activeReadingBook.currentPage / Math.max(activeReadingBook.totalPages, 1)) * 100)
    );
    const dailyGoal = 20;
    const remaining = Math.max(0, activeReadingBook.totalPages - activeReadingBook.currentPage);
    const daysLeft = Math.ceil(remaining / (activeReadingBook.pacePerDay || 15));

    return (
      <View style={styles.tabContent}>
        {/* Üst İnce Bugün Planı Şeridi */}
        <View style={styles.planBanner}>
          <Ionicons name="calendar-outline" size={16} color={mobileTheme.colors.primary} />
          <Text style={styles.planBannerText}>Bugün Planı · 21:00</Text>
          <Text style={styles.planBannerBadge}>20 sf hedef</Text>
        </View>

        {/* Hero Okuma Kartı */}
        <View style={styles.card}>
          <View style={styles.heroTopRow}>
            <View style={styles.heroBadgeRow}>
              <View style={styles.liveDot} />
              <Text style={styles.heroBadgeText}>ŞU AN OKUNAN</Text>
            </View>

            <View style={styles.heroActionsRow}>
              {readingBooks.length > 1 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Sonraki aktif kitaba geç"
                  onPress={() => setReadingIdx(prev => prev + 1)}
                  style={({ pressed }) => [styles.switchBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.switchBtnText}>
                    {(readingIdx % readingBooks.length) + 1}/{readingBooks.length} ›
                  </Text>
                </Pressable>
              ) : null}
              <View style={styles.percentPill}>
                <Text style={styles.percentPillText}>%{percent}</Text>
              </View>
            </View>
          </View>

          {/* Kitap Bilgi Bölgesi */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${activeReadingBook.title} detayını aç`}
            onPress={() => onSelectBook(activeReadingBook.id)}
            style={({ pressed }) => [styles.bookRowHero, pressed && styles.pressed]}
          >
            <BookCover title={activeReadingBook.title} size="sheet" />
            <View style={styles.heroCopy}>
              <Text style={styles.heroTitle} numberOfLines={2}>
                {activeReadingBook.title}
              </Text>
              <Text style={styles.heroAuthor} numberOfLines={1}>
                {activeReadingBook.author} · {activeReadingBook.category}
              </Text>
              <Text style={styles.heroMeta}>
                {activeReadingBook.currentPage} / {activeReadingBook.totalPages} sf
                <Text style={styles.heroMuted}> · ~{daysLeft} günde biter</Text>
              </Text>
            </View>
          </Pressable>

          {/* İlerleme Çubuğu */}
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${percent}%` }]} />
          </View>

          {/* Başparmak Bölgesi Hızlı Aksiyon Butonları */}
          <View style={styles.quickActionGrid}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="5 sayfa ekle"
              onPress={() => onAddPages(activeReadingBook.id, 5)}
              style={({ pressed }) => [styles.quickPill, pressed && styles.pressed]}
            >
              <Text style={styles.quickPillText}>+5</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="10 sayfa ekle"
              onPress={() => onAddPages(activeReadingBook.id, 10)}
              style={({ pressed }) => [styles.quickPillPrimary, pressed && styles.pressed]}
            >
              <Text style={styles.quickPillPrimaryText}>+10 sf</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="20 sayfa ekle"
              onPress={() => onAddPages(activeReadingBook.id, 20)}
              style={({ pressed }) => [styles.quickPill, pressed && styles.pressed]}
            >
              <Text style={styles.quickPillText}>+20</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Kitap detayını aç"
              onPress={() => onSelectBook(activeReadingBook.id)}
              style={({ pressed }) => [styles.quickPillOutline, pressed && styles.pressed]}
            >
              <Text style={styles.quickPillOutlineText}>Detay</Text>
            </Pressable>
          </View>
        </View>

        {/* Günün Hedefi (Kademeli Ritim) */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardHeading}>Günün Hedefi (Kademeli)</Text>
            <Text style={styles.cardTargetMetric}>
              {todayPages} / {dailyGoal} sf
            </Text>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.min(100, Math.round((todayPages / 35) * 100))}%`,
                  backgroundColor: todayPages >= dailyGoal ? mobileTheme.colors.success : mobileTheme.colors.primary,
                },
              ]}
            />
          </View>

          <View style={styles.tieredLabelsRow}>
            <Text style={[styles.tieredLabel, todayPages >= 5 && styles.tieredLabelActive]}>
              Min 5 {todayPages >= 5 ? "✓" : ""}
            </Text>
            <Text style={[styles.tieredLabel, todayPages >= 20 && styles.tieredLabelActive]}>
              Standart 20 {todayPages >= 20 ? "✓" : ""}
            </Text>
            <Text style={styles.tieredLabel}>Üst 35</Text>
          </View>
        </View>
      </View>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. SEKME: KİTAPLIK
  // ---------------------------------------------------------------------------
  if (activeTab === "shelves") {
    return (
      <View style={styles.tabContent}>
        {/* Çok Renkli İnce Raf Dağılım Çizgisi */}
        <View style={styles.multiBarContainer}>
          <View style={styles.multiBar}>
            {counts.reading > 0 ? (
              <View
                style={[
                  styles.barSegment,
                  { flex: Math.max(counts.reading, 1), backgroundColor: mobileTheme.colors.primary },
                ]}
              />
            ) : null}
            {counts.planned > 0 ? (
              <View
                style={[
                  styles.barSegment,
                  { flex: Math.max(counts.planned, 1), backgroundColor: mobileTheme.colors.accent },
                ]}
              />
            ) : null}
            {counts.done > 0 ? (
              <View
                style={[
                  styles.barSegment,
                  { flex: Math.max(counts.done, 1), backgroundColor: mobileTheme.colors.success },
                ]}
              />
            ) : null}
          </View>

          {/* Durum Hapları */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelfHapRow}>
            {[
              { id: "all", label: `Tümü (${counts.all})` },
              { id: "reading", label: `Okunuyor (${counts.reading})` },
              { id: "planned", label: `Okunacak (${counts.planned})` },
              { id: "done", label: `Bitti (${counts.done})` },
            ].map(item => {
              const isActive = shelfFilter === item.id;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={item.label}
                  onPress={() => setShelfFilter(item.id as ShelfFilter)}
                  style={({ pressed }) => [
                    styles.shelfPill,
                    isActive && styles.shelfPillActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[styles.shelfPillText, isActive && styles.shelfPillTextActive]}>{item.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Arama & Görünüm Seçici Çubuğu */}
        <View style={styles.searchRow}>
          <View style={styles.searchInputWrap}>
            <Ionicons name="search" size={16} color={mobileTheme.colors.textMuted} />
            <TextInput
              accessibilityLabel="Kitap veya yazar ara"
              placeholder="Kitap veya yazar ara…"
              placeholderTextColor={mobileTheme.colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              style={styles.searchInput}
            />
            {searchQuery ? (
              <Pressable hitSlop={8} onPress={() => setSearchQuery("")}>
                <Ionicons name="close-circle" size={16} color={mobileTheme.colors.textMuted} />
              </Pressable>
            ) : null}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Görünümü değiştir: ${viewMode === "list" ? "Izgara" : "Liste"}`}
            onPress={() => setViewMode(prev => (prev === "list" ? "grid" : "list"))}
            style={({ pressed }) => [styles.viewModeBtn, pressed && styles.pressed]}
          >
            <Ionicons
              name={viewMode === "list" ? "grid-outline" : "list-outline"}
              size={18}
              color={mobileTheme.colors.text}
            />
          </Pressable>
        </View>

        {/* Kategori Filtre Çipleri */}
        <View style={styles.categoryRow}>
          {["Tümü", "Gelişim", "Tarih", "Roman"].map(cat => {
            const isActive = categoryFilter === cat;
            return (
              <Pressable
                key={cat}
                accessibilityRole="button"
                accessibilityLabel={`${cat} kategorisi`}
                onPress={() => setCategoryFilter(cat)}
                style={({ pressed }) => [
                  styles.categoryChip,
                  isActive && styles.categoryChipActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.categoryChipText, isActive && styles.categoryChipTextActive]}>{cat}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Kitaplar Listesi / Izgarası */}
        {filteredBooks.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyText}>Aramaya veya filtreye uygun kitap bulunamadı.</Text>
          </View>
        ) : viewMode === "grid" ? (
          <View style={styles.gridContainer}>
            {filteredBooks.map(b => (
              <Pressable
                key={b.id}
                accessibilityRole="button"
                accessibilityLabel={`${b.title} detayını aç`}
                onPress={() => onSelectBook(b.id)}
                style={({ pressed }) => [styles.gridCard, pressed && styles.pressed]}
              >
                <BookCover title={b.title} size="md" />
                <Text style={styles.gridCardTitle} numberOfLines={1}>
                  {b.title}
                </Text>
                <Text style={styles.gridCardAuthor} numberOfLines={1}>
                  {b.author}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={styles.listContainer}>
            {filteredBooks.map(b => {
              const bPct = Math.min(100, Math.round((b.currentPage / Math.max(b.totalPages, 1)) * 100));
              return (
                <Pressable
                  key={b.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${b.title} detayını aç`}
                  onPress={() => onSelectBook(b.id)}
                  style={({ pressed }) => [styles.listRow, pressed && styles.pressed]}
                >
                  <BookCover title={b.title} size="sm" />
                  <View style={styles.listRowCopy}>
                    <Text style={styles.listRowTitle} numberOfLines={1}>
                      {b.title}
                    </Text>
                    <Text style={styles.listRowAuthor} numberOfLines={1}>
                      {b.author} · {b.category}
                    </Text>
                    <Text style={styles.listRowPages}>
                      {b.currentPage} / {b.totalPages} sf
                    </Text>
                  </View>

                  <View style={styles.listRowRight}>
                    <View
                      style={[
                        styles.statusPill,
                        {
                          backgroundColor:
                            b.status === "done" ? mobileTheme.colors.successSoft : mobileTheme.colors.primarySoft,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusPillText,
                          {
                            color: b.status === "done" ? mobileTheme.colors.success : mobileTheme.colors.primaryDeep,
                          },
                        ]}
                      >
                        {b.status === "done" ? "Bitti" : `%${bPct}`}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textMuted} />
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>
    );
  }

  // ---------------------------------------------------------------------------
  // 3. SEKME: HEDEFLER
  // ---------------------------------------------------------------------------
  if (activeTab === "goals") {
    const doneCount = books.filter(b => b.status === "done").length + 12;
    const annualGoal = 24;
    const annualPct = Math.min(100, Math.round((doneCount / annualGoal) * 100));
    const heatmapLevels = [2, 1, 3, 0, 2, 2, 1, 3, 2, 1, 2, 3, 0, 2, 2, 3, 2, 1, 2, 2, 3, 1, 2, 2, 3, 1, 2, 3];

    return (
      <View style={styles.tabContent}>
        {/* Yıllık Kitap Hedefi Kartı */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardTitleGroup}>
              <Ionicons name="trophy-outline" size={18} color={mobileTheme.colors.accentText} />
              <Text style={styles.cardHeading}>2026 Okuma Hedefi</Text>
            </View>
            <Text style={styles.cardTargetMetric}>
              {doneCount} / {annualGoal} kitap
            </Text>
          </View>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${annualPct}%` }]} />
          </View>

          <Text style={styles.mutedExplanation}>
            Yıl sonuna kadar {Math.max(0, annualGoal - doneCount)} kitap daha hedefinize ulaştırır.
          </Text>
        </View>

        {/* Esnek Okuma Hedefi Seçici (Kademeli vs. Haftalık) */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardHeading}>Okuma Hedefi Yaklaşımı</Text>
            <View style={styles.modeToggleGroup}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Kademeli hedef modu"
                onPress={() => onChangeGoalMode("tiered")}
                style={[styles.modeToggleBtn, goalMode === "tiered" && styles.modeToggleBtnActive]}
              >
                <Text style={[styles.modeToggleText, goalMode === "tiered" && styles.modeToggleTextActive]}>
                  Kademeli
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Haftalık hedef modu"
                onPress={() => onChangeGoalMode("weekly")}
                style={[styles.modeToggleBtn, goalMode === "weekly" && styles.modeToggleBtnActive]}
              >
                <Text style={[styles.modeToggleText, goalMode === "weekly" && styles.modeToggleTextActive]}>
                  Haftalık
                </Text>
              </Pressable>
            </View>
          </View>

          {goalMode === "tiered" ? (
            <View style={styles.goalDetailBox}>
              <Text style={styles.goalDetailTitle}>Min 5 · Standart 20 · Üst 35 sf/gün</Text>
              <Text style={styles.goalDetailSubtitle}>
                Bugün {todayPages} sf okundu —{" "}
                {todayPages >= 20 ? "Standart hedef tamamlandı! 🎉" : "Minimum devamlılık korundu."}
              </Text>
            </View>
          ) : (
            <View style={styles.goalDetailBox}>
              <Text style={styles.goalDetailTitle}>Haftalık Hedef: 112 / 140 sf (5/5 gün)</Text>
              <Text style={styles.goalDetailSubtitle}>Haftalık hedefe ulaşmak için 28 sayfa kaldı.</Text>
            </View>
          )}
        </View>

        {/* 28 Günlük Isı Haritası & Seri */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardTitleGroup}>
              <Ionicons name="flame-outline" size={18} color={mobileTheme.colors.warning} />
              <Text style={styles.cardHeading}>Okuma Zinciri & Isı Haritası</Text>
            </View>
            <Text style={styles.consistencyBadge}>%86 Tutarlılık</Text>
          </View>

          <View style={styles.heatmapGrid}>
            {heatmapLevels.map((lvl, index) => {
              const bg =
                lvl === 0
                  ? mobileTheme.colors.surfaceRaised
                  : lvl === 1
                    ? mobileTheme.colors.primarySoft
                    : lvl === 2
                      ? mobileTheme.colors.primary
                      : mobileTheme.colors.primaryDeep;
              return <View key={index} style={[styles.heatmapCell, { backgroundColor: bg }]} />;
            })}
          </View>

          <View style={styles.streakFooterRow}>
            <Text style={styles.streakFooterItem}>Mevcut seri: 11 gün</Text>
            <Text style={styles.streakFooterItem}>En uzun: 23 gün</Text>
          </View>
        </View>
      </View>
    );
  }

  // ---------------------------------------------------------------------------
  // 4. SEKME: ANALİZ
  // ---------------------------------------------------------------------------
  const bars =
    analyticsRange === "7G"
      ? [
          { day: "Pt", val: 18 },
          { day: "Sa", val: 26 },
          { day: "Ça", val: 12 },
          { day: "Pe", val: 34 },
          { day: "Cu", val: 22 },
          { day: "Ct", val: 40 },
          { day: "Pz", val: todayPages },
        ]
      : [
          { day: "H1", val: 98 },
          { day: "H2", val: 124 },
          { day: "H3", val: 86 },
          { day: "H4", val: 104 + todayPages },
        ];
  const maxVal = Math.max(...bars.map(b => b.val), 1);

  return (
    <View style={styles.tabContent}>
      {/* 3'lü KPI Karoları */}
      <View style={styles.kpiRow}>
        <View style={styles.kpiTile}>
          <Text style={styles.kpiLabel}>Bu Ay</Text>
          <Text style={styles.kpiValue}>{394 + todayPages} sf</Text>
        </View>
        <View style={styles.kpiTile}>
          <Text style={styles.kpiLabel}>Okuma Hızı</Text>
          <Text style={styles.kpiValue}>24 sf/g</Text>
        </View>
        <View style={styles.kpiTile}>
          <Text style={styles.kpiLabel}>Toplam Süre</Text>
          <Text style={styles.kpiValue}>17.5 sa</Text>
        </View>
      </View>

      {/* Okuma Hacmi Bar Grafiği */}
      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardHeading}>Okuma Hacmi</Text>
          <View style={styles.modeToggleGroup}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="7 günlük analiz"
              onPress={() => onChangeAnalyticsRange("7G")}
              style={[styles.modeToggleBtn, analyticsRange === "7G" && styles.modeToggleBtnActive]}
            >
              <Text style={[styles.modeToggleText, analyticsRange === "7G" && styles.modeToggleTextActive]}>7G</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="30 günlük analiz"
              onPress={() => onChangeAnalyticsRange("30G")}
              style={[styles.modeToggleBtn, analyticsRange === "30G" && styles.modeToggleBtnActive]}
            >
              <Text style={[styles.modeToggleText, analyticsRange === "30G" && styles.modeToggleTextActive]}>30G</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.chartContainer}>
          {bars.map((item, idx) => {
            const hPct = Math.max(12, Math.round((item.val / maxVal) * 56));
            const isHighest = item.val === maxVal;
            return (
              <View key={`${item.day}-${idx}`} style={styles.chartColumn}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: hPct,
                      backgroundColor: mobileTheme.colors.primary,
                      opacity: isHighest ? 1 : 0.6,
                    },
                  ]}
                />
                <Text style={styles.chartDayLabel}>{item.day}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Kategori Dağılımı */}
      <View style={styles.card}>
        <Text style={styles.cardHeading}>Kategori Dağılımı</Text>
        <View style={styles.breakdownList}>
          {[
            { cat: "Gelişim", pct: 45, clr: mobileTheme.colors.primary },
            { cat: "Tarih", pct: 32, clr: mobileTheme.colors.accent },
            { cat: "Roman", pct: 23, clr: mobileTheme.colors.success },
          ].map(row => (
            <View key={row.cat} style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>{row.cat}</Text>
              <View style={styles.breakdownTrack}>
                <View style={[styles.breakdownFill, { width: `${row.pct}%`, backgroundColor: row.clr }]} />
              </View>
              <Text style={styles.breakdownPct}>%{row.pct}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  tabContent: {
    gap: 12,
  },
  planBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  planBannerText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  planBannerBadge: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
  },
  card: {
    padding: 14,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 10,
  },
  heroTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.primary,
  },
  heroBadgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
    letterSpacing: 0.4,
  },
  heroActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  switchBtn: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  switchBtnText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  percentPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  percentPillText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
  },
  bookRowHero: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 2,
  },
  heroCopy: {
    flex: 1,
    gap: 3,
  },
  heroTitle: {
    ...mobileTheme.type.subheading,
    color: mobileTheme.colors.text,
  },
  heroAuthor: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  heroMeta: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
    marginTop: 2,
  },
  heroMuted: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.primary,
  },
  quickActionGrid: {
    flexDirection: "row",
    gap: 6,
    paddingTop: 4,
  },
  quickPill: {
    flex: 1,
    minHeight: 36,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  quickPillText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  quickPillPrimary: {
    flex: 1.2,
    minHeight: 36,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  quickPillPrimaryText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
  },
  quickPillOutline: {
    flex: 1,
    minHeight: 36,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  quickPillOutlineText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardHeading: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  cardTargetMetric: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
  },
  tieredLabelsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  tieredLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  tieredLabelActive: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.success,
  },
  multiBarContainer: {
    gap: 8,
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
  shelfHapRow: {
    flexDirection: "row",
    gap: 6,
  },
  shelfPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  shelfPillActive: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  shelfPillText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  shelfPillTextActive: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  searchInputWrap: {
    flex: 1,
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  searchInput: {
    flex: 1,
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
    paddingVertical: 0,
  },
  viewModeBtn: {
    width: 40,
    height: 40,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryRow: {
    flexDirection: "row",
    gap: 6,
  },
  categoryChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  categoryChipActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  categoryChipText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  categoryChipTextActive: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
  },
  emptyWrap: {
    paddingVertical: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  gridCard: {
    width: "31%",
    padding: 8,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    gap: 4,
  },
  gridCardTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
    textAlign: "center",
  },
  gridCardAuthor: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
  listContainer: {
    gap: 8,
  },
  listRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 10,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  listRowCopy: {
    flex: 1,
    gap: 2,
  },
  listRowTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  listRowAuthor: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  listRowPages: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  listRowRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
  },
  statusPillText: {
    ...mobileTheme.type.captionStrong,
    fontVariant: ["tabular-nums"],
  },
  cardTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  mutedExplanation: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  modeToggleGroup: {
    flexDirection: "row",
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    overflow: "hidden",
  },
  modeToggleBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: mobileTheme.colors.surface,
  },
  modeToggleBtnActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  modeToggleText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  modeToggleTextActive: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
  },
  goalDetailBox: {
    gap: 4,
    padding: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  goalDetailTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  goalDetailSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.primaryDeep,
  },
  consistencyBadge: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.success,
  },
  heatmapGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    paddingVertical: 4,
  },
  heatmapCell: {
    width: "12%",
    height: 18,
    borderRadius: 4,
  },
  streakFooterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  streakFooterItem: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  kpiRow: {
    flexDirection: "row",
    gap: 8,
  },
  kpiTile: {
    flex: 1,
    padding: 10,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 2,
  },
  kpiLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  kpiValue: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  chartContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 80,
    paddingTop: 8,
  },
  chartColumn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 6,
  },
  barFill: {
    width: 14,
    borderRadius: 4,
  },
  chartDayLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  breakdownList: {
    gap: 8,
  },
  breakdownRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  breakdownLabel: {
    width: 50,
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  breakdownTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  breakdownFill: {
    height: "100%",
    borderRadius: 3,
  },
  breakdownPct: {
    width: 32,
    textAlign: "right",
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  pressed: {
    opacity: 0.75,
  },
}));
