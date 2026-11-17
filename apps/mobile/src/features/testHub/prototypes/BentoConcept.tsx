import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, TextInput, View } from "react-native";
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

export function BentoConcept({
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
  const [shelfFilter, setShelfFilter] = useState<ShelfFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("Tümü");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");

  const readingBooks = useMemo(() => books.filter(b => b.status === "reading"), [books]);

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
    }),
    [books]
  );

  // ---------------------------------------------------------------------------
  // 1. SEKME: OKUMA (BENTO MODÜLER)
  // ---------------------------------------------------------------------------
  if (activeTab === "reading") {
    const dailyGoal = 20;
    const dailyPct = Math.min(100, Math.round((todayPages / dailyGoal) * 100));

    return (
      <View style={styles.tabContent}>
        {/* Üst 2'li Bento Karosu */}
        <View style={styles.bentoPairRow}>
          {/* Sol Karo: Günlük Hedef & İlerleme */}
          <View style={styles.bentoCardMain}>
            <Text style={styles.bentoLabel}>Bugün Hedef</Text>
            <Text style={styles.bentoMetricLarge}>
              {todayPages} <Text style={styles.bentoMetricUnit}>/ {dailyGoal} sf</Text>
            </Text>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${dailyPct}%` }]} />
            </View>
            <Text style={styles.bentoSubSuccess}>{todayPages >= 5 ? `Min ✓ · Standart %${dailyPct}` : "Min 5 sf"}</Text>
          </View>

          {/* Sağ Karo Grubu: Tutarlılık & Plan */}
          <View style={styles.bentoSubCol}>
            <View style={styles.bentoTileSmall}>
              <Text style={styles.bentoTileLabel}>Tutarlılık</Text>
              <Text style={styles.bentoTileValueSuccess}>%86 · 11g</Text>
            </View>
            <View style={styles.bentoTileSmall}>
              <Text style={styles.bentoTileLabel}>Plan 21:00</Text>
              <Text style={styles.bentoTileValuePrimary}>20 sf hedef</Text>
            </View>
          </View>
        </View>

        {/* Aktif Kitaplar Bento Yığını (Kaydırmasız Kompakt Liste) */}
        <View style={styles.sectionCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardHeading}>Aktif Kitaplar ({readingBooks.length})</Text>
            <Text style={styles.cardHint}>Tek dokunuş kayıt</Text>
          </View>

          <View style={styles.bentoBooksStack}>
            {readingBooks.map(b => {
              const bPct = Math.min(100, Math.round((b.currentPage / Math.max(b.totalPages, 1)) * 100));
              return (
                <View key={b.id} style={styles.bentoBookItem}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${b.title} detayını aç`}
                    onPress={() => onSelectBook(b.id)}
                    style={styles.bentoBookLeft}
                  >
                    <BookCover title={b.title} size="sm" />
                    <View style={styles.bentoBookCopy}>
                      <Text style={styles.bentoBookTitle} numberOfLines={1}>
                        {b.title}
                      </Text>
                      <Text style={styles.bentoBookMeta}>
                        {b.currentPage}/{b.totalPages} sf · %{bPct}
                      </Text>
                      <View style={styles.miniProgressTrack}>
                        <View style={[styles.miniProgressFill, { width: `${bPct}%` }]} />
                      </View>
                    </View>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${b.title} için 10 sayfa ekle`}
                    onPress={() => onAddPages(b.id, 10)}
                    style={({ pressed }) => [styles.bentoAddBtn, pressed && styles.pressed]}
                  >
                    <Text style={styles.bentoAddBtnText}>+10</Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        </View>
      </View>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. SEKME: KİTAPLIK (BENTO RAF KARELERİ)
  // ---------------------------------------------------------------------------
  if (activeTab === "shelves") {
    return (
      <View style={styles.tabContent}>
        {/* 4'lü Bento Dokunmatik Raf Karoları */}
        <View style={styles.bentoShelvesGrid}>
          {[
            { id: "all", label: "Tümü", count: counts.all, clr: mobileTheme.colors.text },
            { id: "reading", label: "Okunan", count: counts.reading, clr: mobileTheme.colors.primary },
            { id: "planned", label: "Sırada", count: counts.planned, clr: mobileTheme.colors.accent },
            { id: "done", label: "Bitti", count: counts.done, clr: mobileTheme.colors.success },
          ].map(item => {
            const isActive = shelfFilter === item.id;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={`${item.label}: ${item.count} kitap`}
                onPress={() => setShelfFilter(item.id as ShelfFilter)}
                style={({ pressed }) => [
                  styles.bentoShelfTile,
                  isActive && styles.bentoShelfTileActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.bentoShelfCount, { color: item.clr }]}>{item.count}</Text>
                <Text style={styles.bentoShelfLabel}>{item.label}</Text>
              </Pressable>
            );
          })}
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

        {/* Kitaplar Listesi */}
        {viewMode === "grid" ? (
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
                  </View>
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

    return (
      <View style={styles.tabContent}>
        {/* Bento Hedef Karosu */}
        <View style={styles.sectionCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardHeading}>2026 Yıllık Hedef</Text>
            <Text style={styles.bentoTileValuePrimary}>
              {doneCount} / {annualGoal} kitap
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${annualPct}%` }]} />
          </View>
        </View>

        {/* Hedef Yaklaşımı */}
        <View style={styles.sectionCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardHeading}>Hedef Yaklaşımı</Text>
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

          <Text style={styles.bentoGoalText}>
            {goalMode === "tiered"
              ? "Min 5 · Standart 20 · Üst 35 sf/gün (Bugün tamamlandı ✓)"
              : "Haftalık Hedef: 112 / 140 sf · 5/5 okuma günü"}
          </Text>
        </View>

        {/* Tutarlılık Matrisi */}
        <View style={styles.sectionCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardHeading}>28 Günlük Matris</Text>
            <Text style={styles.bentoTileValueSuccess}>%86 Tutarlılık</Text>
          </View>
          <Text style={styles.cardHint}>1 kaçırmada seri kırılmaz; asla iki kez kaçırma kuralı devrede.</Text>
        </View>
      </View>
    );
  }

  // ---------------------------------------------------------------------------
  // 4. SEKME: ANALİZ
  // ---------------------------------------------------------------------------
  return (
    <View style={styles.tabContent}>
      <View style={styles.bentoPairRow}>
        <View style={styles.bentoCardMain}>
          <Text style={styles.bentoLabel}>Bu Ay Okuma</Text>
          <Text style={styles.bentoMetricLarge}>{394 + todayPages} sf</Text>
          <Text style={styles.bentoSubSuccess}>+62 sf geçen aydan fazla</Text>
        </View>
        <View style={styles.bentoSubCol}>
          <View style={styles.bentoTileSmall}>
            <Text style={styles.bentoTileLabel}>Hız</Text>
            <Text style={styles.bentoTileValuePrimary}>24 sf/gün</Text>
          </View>
          <View style={styles.bentoTileSmall}>
            <Text style={styles.bentoTileLabel}>Toplam Süre</Text>
            <Text style={styles.bentoTileValuePrimary}>17.5 sa</Text>
          </View>
        </View>
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardHeading}>Aylık Tempo ({analyticsRange})</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Analiz aralığını değiştir"
            onPress={() => onChangeAnalyticsRange(analyticsRange === "7G" ? "30G" : "7G")}
            style={styles.rangePill}
          >
            <Text style={styles.rangePillText}>{analyticsRange}</Text>
          </Pressable>
        </View>
        <Text style={styles.cardHint}>Zirve gün Cumartesi (40 sf) · Ortalama 22 sf/gün</Text>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  tabContent: {
    gap: 12,
  },
  bentoPairRow: {
    flexDirection: "row",
    gap: 10,
  },
  bentoCardMain: {
    flex: 1.2,
    padding: 14,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    justifyContent: "space-between",
    gap: 8,
  },
  bentoLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  bentoMetricLarge: {
    ...mobileTheme.type.titleSm,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  bentoMetricUnit: {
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
  bentoSubSuccess: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.success,
  },
  bentoSubCol: {
    flex: 1,
    gap: 8,
  },
  bentoTileSmall: {
    flex: 1,
    padding: 10,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    justifyContent: "center",
    gap: 2,
  },
  bentoTileLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  bentoTileValueSuccess: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.success,
  },
  bentoTileValuePrimary: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
  },
  sectionCard: {
    padding: 14,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 10,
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
  cardHint: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  bentoBooksStack: {
    gap: 8,
  },
  bentoBookItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  bentoBookLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  bentoBookCopy: {
    flex: 1,
    gap: 2,
  },
  bentoBookTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  bentoBookMeta: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  miniProgressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: mobileTheme.colors.surface,
    overflow: "hidden",
    marginTop: 2,
  },
  miniProgressFill: {
    height: "100%",
    borderRadius: 2,
    backgroundColor: mobileTheme.colors.primary,
  },
  bentoAddBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primary,
  },
  bentoAddBtnText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
  },
  bentoShelvesGrid: {
    flexDirection: "row",
    gap: 6,
  },
  bentoShelfTile: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    gap: 2,
  },
  bentoShelfTileActive: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  bentoShelfCount: {
    ...mobileTheme.type.label,
    fontVariant: ["tabular-nums"],
  },
  bentoShelfLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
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
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
  },
  statusPillText: {
    ...mobileTheme.type.captionStrong,
    fontVariant: ["tabular-nums"],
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
  bentoGoalText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  rangePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  rangePillText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
  },
  pressed: {
    opacity: 0.75,
  },
}));
