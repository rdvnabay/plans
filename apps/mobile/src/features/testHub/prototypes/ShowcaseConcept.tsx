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

export function ShowcaseConcept({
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
  const [readingIdx, setReadingIdx] = useState(0);

  const readingBooks = useMemo(() => books.filter(b => b.status === "reading"), [books]);
  const activeBook = readingBooks[readingIdx % Math.max(readingBooks.length, 1)] ?? books[0];
  const nextPlanned = books.find(b => b.status === "planned");

  const filteredBooks = useMemo(() => {
    return books.filter(b => {
      const statusOk = shelfFilter === "all" || b.status === shelfFilter;
      const catOk = categoryFilter === "Tümü" || b.category === categoryFilter;
      const q = searchQuery.trim().toLowerCase();
      const qOk = !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q);
      return statusOk && catOk && qOk;
    });
  }, [books, shelfFilter, categoryFilter, searchQuery]);

  // ---------------------------------------------------------------------------
  // 1. SEKME: OKUMA (BAŞUCU RAFI)
  // ---------------------------------------------------------------------------
  if (activeTab === "reading") {
    const percent = Math.min(100, Math.round((activeBook.currentPage / Math.max(activeBook.totalPages, 1)) * 100));
    const remaining = Math.max(0, activeBook.totalPages - activeBook.currentPage);
    const daysLeft = Math.ceil(remaining / (activeBook.pacePerDay || 15));

    return (
      <View style={styles.tabContent}>
        {/* Başucu Rafı Vitrin Kartı */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.heroBadgeRow}>
              <Ionicons name="sparkles" size={14} color={mobileTheme.colors.primary} />
              <Text style={styles.heroBadgeText}>BAŞUCU RAFI</Text>
            </View>

            {readingBooks.length > 1 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Sonraki kitaba geç"
                onPress={() => setReadingIdx(prev => prev + 1)}
                style={({ pressed }) => [styles.switchBtn, pressed && styles.pressed]}
              >
                <Text style={styles.switchBtnText}>Diğer Kitap ›</Text>
              </Pressable>
            ) : null}
          </View>

          {/* Kapak Vitrin Dizilimi */}
          <View style={styles.showcaseRack}>
            {readingBooks.slice(0, 2).map(b => {
              const isSelected = b.id === activeBook.id;
              return (
                <Pressable
                  key={b.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${b.title} detayını aç`}
                  onPress={() => onSelectBook(b.id)}
                  style={[styles.showcaseCoverWrapper, isSelected && styles.showcaseCoverSelected]}
                >
                  <BookCover title={b.title} size="sheet" />
                  {b.rating ? (
                    <View style={styles.starBadgeOverlay}>
                      <Ionicons name="star" size={10} color={mobileTheme.colors.accentText} />
                      <Text style={styles.starBadgeText}>{b.rating}</Text>
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          {/* Kitap Bilgi & Bitiş Öngörüsü */}
          <View style={styles.showcaseCenterInfo}>
            <Text style={styles.showcaseTitle} numberOfLines={1}>
              {activeBook.title}
            </Text>
            <Text style={styles.showcaseSubtitle}>
              {activeBook.currentPage}/{activeBook.totalPages} sf (%{percent}) · ~{daysLeft} günde biter
            </Text>
          </View>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${percent}%` }]} />
          </View>

          <View style={styles.actionsRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${activeBook.title} için 10 sayfa kaydet`}
              onPress={() => onAddPages(activeBook.id, 10)}
              style={({ pressed }) => [styles.primaryActionBtn, pressed && styles.pressed]}
            >
              <Text style={styles.primaryActionText}>+10 sf Kaydet</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Detay sayfasını aç"
              onPress={() => onSelectBook(activeBook.id)}
              style={({ pressed }) => [styles.secondaryActionBtn, pressed && styles.pressed]}
            >
              <Text style={styles.secondaryActionText}>Detay</Text>
            </Pressable>
          </View>
        </View>

        {/* 2'li Alt Vitrin Kartları */}
        <View style={styles.twoColRow}>
          <View style={styles.halfCard}>
            <Text style={styles.cardHint}>Günlük Ritim</Text>
            <Text style={styles.cardMetric}>{todayPages} / 20 sf</Text>
            <Text style={styles.cardSubSuccess}>Standart tempo tamam</Text>
          </View>

          <View style={styles.halfCard}>
            <Text style={styles.cardHint}>Sıradaki Kitap</Text>
            <Text style={styles.cardMetric} numberOfLines={1}>
              {nextPlanned ? nextPlanned.title : "—"}
            </Text>
            <Text style={styles.cardSubMuted}>{nextPlanned ? `${nextPlanned.author} · Okunacak` : "Raf boş"}</Text>
          </View>
        </View>
      </View>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. SEKME: KİTAPLIK (VARSAYILAN 3 SÜTUNLU KAPAK IZGARASI)
  // ---------------------------------------------------------------------------
  if (activeTab === "shelves") {
    return (
      <View style={styles.tabContent}>
        {/* Arama Alanı */}
        <View style={styles.searchInputWrap}>
          <Ionicons name="search" size={16} color={mobileTheme.colors.textMuted} />
          <TextInput
            accessibilityLabel="Kitap veya yazar ara"
            placeholder="Kütüphanede ara…"
            placeholderTextColor={mobileTheme.colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
          />
        </View>

        {/* Raf Filtre Çipleri */}
        <View style={styles.categoryRow}>
          {[
            { id: "all", label: "Tümü" },
            { id: "reading", label: "Okunan" },
            { id: "planned", label: "Sırada" },
            { id: "done", label: "Bitti" },
          ].map(s => {
            const isActive = shelfFilter === s.id;
            return (
              <Pressable
                key={s.id}
                accessibilityRole="button"
                accessibilityLabel={`${s.label} rafı`}
                onPress={() => setShelfFilter(s.id as ShelfFilter)}
                style={({ pressed }) => [
                  styles.categoryChip,
                  isActive && styles.categoryChipActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.categoryChipText, isActive && styles.categoryChipTextActive]}>{s.label}</Text>
              </Pressable>
            );
          })}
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

        {/* 3 Sütunlu Kapak Vitrin Izgarası */}
        <View style={styles.gridContainer}>
          {filteredBooks.map(b => {
            const bPct = Math.min(100, Math.round((b.currentPage / Math.max(b.totalPages, 1)) * 100));
            return (
              <Pressable
                key={b.id}
                accessibilityRole="button"
                accessibilityLabel={`${b.title} detayını aç`}
                onPress={() => onSelectBook(b.id)}
                style={({ pressed }) => [styles.gridCard, pressed && styles.pressed]}
              >
                <View style={styles.gridCoverWrapper}>
                  <BookCover title={b.title} size="md" />
                  {b.rating ? (
                    <View style={styles.gridStarBadge}>
                      <Ionicons name="star" size={10} color={mobileTheme.colors.accentText} />
                      <Text style={styles.gridStarBadgeText}>{b.rating}</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.gridCardTitle} numberOfLines={1}>
                  {b.title}
                </Text>
                <View style={styles.miniProgressTrack}>
                  <View style={[styles.miniProgressFill, { width: `${bPct}%` }]} />
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  }

  // ---------------------------------------------------------------------------
  // 3. SEKME: HEDEFLER
  // ---------------------------------------------------------------------------
  if (activeTab === "goals") {
    const doneCount = books.filter(b => b.status === "done").length + 12;

    return (
      <View style={styles.tabContent}>
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardHeading}>Yıllık Okuma Vitrini</Text>
            <Text style={styles.cardTargetMetric}>{doneCount} / 24 kitap</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.round((doneCount / 24) * 100)}%` }]} />
          </View>
          <Text style={styles.cardHint}>Biten her kitap kütüphane vitrininde parıldar.</Text>
        </View>

        <View style={styles.card}>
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
          <Text style={styles.cardHint}>
            {goalMode === "tiered" ? "Min 5 · Standart 20 · Üst 35 sf/gün" : "Haftalık Hedef: 112 / 140 sf"}
          </Text>
        </View>
      </View>
    );
  }

  // ---------------------------------------------------------------------------
  // 4. SEKME: ANALİZ
  // ---------------------------------------------------------------------------
  return (
    <View style={styles.tabContent}>
      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardHeading}>Vitrin Analizi</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Analiz aralığını değiştir"
            onPress={() => onChangeAnalyticsRange(analyticsRange === "7G" ? "30G" : "7G")}
            style={styles.rangePill}
          >
            <Text style={styles.rangePillText}>{analyticsRange}</Text>
          </Pressable>
        </View>
        <Text style={styles.cardMetricLarge}>{394 + todayPages} Sayfa</Text>
        <Text style={styles.cardSubSuccess}>En hızlı tamamlanan kitap: Kürk Mantolu Madonna (4 gün)</Text>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  tabContent: {
    gap: 12,
  },
  card: {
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
  heroBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  heroBadgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
    letterSpacing: 0.4,
  },
  switchBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  switchBtnText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
  },
  showcaseRack: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-end",
    gap: 16,
    paddingVertical: 10,
  },
  showcaseCoverWrapper: {
    position: "relative",
    opacity: 0.75,
  },
  showcaseCoverSelected: {
    opacity: 1,
    transform: [{ scale: 1.06 }],
  },
  starBadgeOverlay: {
    position: "absolute",
    top: 4,
    right: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
  },
  starBadgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  showcaseCenterInfo: {
    alignItems: "center",
    gap: 2,
  },
  showcaseTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  showcaseSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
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
  actionsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  primaryActionBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryActionText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
  },
  secondaryActionBtn: {
    minHeight: 40,
    paddingHorizontal: 16,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryActionText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  twoColRow: {
    flexDirection: "row",
    gap: 10,
  },
  halfCard: {
    flex: 1,
    padding: 12,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 4,
  },
  cardHint: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  cardMetric: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  cardMetricLarge: {
    ...mobileTheme.type.titleSm,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  cardSubSuccess: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.success,
  },
  cardSubMuted: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  searchInputWrap: {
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
  gridCoverWrapper: {
    position: "relative",
  },
  gridStarBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
  },
  gridStarBadgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  gridCardTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  miniProgressTrack: {
    width: "100%",
    height: 3,
    borderRadius: 2,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  miniProgressFill: {
    height: "100%",
    borderRadius: 2,
    backgroundColor: mobileTheme.colors.primary,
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
