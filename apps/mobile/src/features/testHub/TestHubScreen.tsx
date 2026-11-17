import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { mobileTheme, themedStyles } from "@/theme";
import { BOOK_CONCEPT_SPECS, createInitialBooks } from "./mockData";
import { BentoConcept } from "./prototypes/BentoConcept";
import { BookDetailView } from "./prototypes/BookDetailView";
import { EditorialConcept } from "./prototypes/EditorialConcept";
import { ShowcaseConcept } from "./prototypes/ShowcaseConcept";
import type { BookConceptId, BookItem, BookSession, BookTabId } from "./types";

const SUB_TABS: readonly { id: BookTabId; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: "reading", label: "Okuma", icon: "book-outline" },
  { id: "shelves", label: "Kitaplık", icon: "library-outline" },
  { id: "goals", label: "Hedefler", icon: "trophy-outline" },
  { id: "analytics", label: "Analiz", icon: "stats-chart-outline" },
];

/**
 * Tasarım Laboratuvarı:
 * Kitaplar sayfası için geliştirilen 3 farklı UX yaklaşımı:
 * 1. Sakin Editoryal (Önerilen)
 * 2. Bento Komuta (Material 3 Bento Izgarası)
 * 3. Kapak Vitrini (Görsel Kitaplık & Raf Estetiği)
 *
 * Her yaklaşım 4 ana sekmeyi (Okuma, Kitaplık, Hedefler, Analiz)
 * ve yığın/detay ekranı olan Kitap Detayı'nı içerir.
 */
export function TestHubScreen() {
  const [activeConcept, setActiveConcept] = useState<BookConceptId>("editorial");
  const [activeTab, setActiveTab] = useState<BookTabId>("reading");
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [books, setBooks] = useState<BookItem[]>(createInitialBooks);
  const [todayPages, setTodayPages] = useState<number>(25);
  const [goalMode, setGoalMode] = useState<"tiered" | "weekly">("tiered");
  const [analyticsRange, setAnalyticsRange] = useState<"7G" | "30G">("7G");
  const [showConceptInfo, setShowConceptInfo] = useState<boolean>(false);

  const activeSpec = useMemo(
    () => BOOK_CONCEPT_SPECS.find(s => s.id === activeConcept) ?? BOOK_CONCEPT_SPECS[0],
    [activeConcept]
  );

  const selectedBook = useMemo(
    () => (selectedBookId ? (books.find(b => b.id === selectedBookId) ?? null) : null),
    [books, selectedBookId]
  );

  const handleAddPages = (bookId: string, delta: number) => {
    setBooks(prev =>
      prev.map(b => {
        if (b.id !== bookId) return b;
        const newPage = Math.min(b.totalPages, b.currentPage + delta);
        const isDone = newPage >= b.totalPages;
        const newSession: BookSession = {
          id: `s-${Date.now()}`,
          dateLabel: "Bugün",
          pageRange: `${b.currentPage} → ${newPage} sf`,
          pagesRead: delta,
          durationMinutes: Math.round(delta * 1.2),
        };
        return {
          ...b,
          currentPage: newPage,
          status: isDone ? "done" : b.status,
          sessions: [newSession, ...b.sessions],
        };
      })
    );
    setTodayPages(prev => prev + delta);
  };

  const handleRateBook = (bookId: string, rating: number) => {
    setBooks(prev => prev.map(b => (b.id === bookId ? { ...b, rating } : b)));
  };

  const handleNewCycle = (bookId: string) => {
    setBooks(prev =>
      prev.map(b =>
        b.id === bookId
          ? {
              ...b,
              currentPage: 0,
              readingCycle: b.readingCycle + 1,
              status: "reading",
            }
          : b
      )
    );
  };

  // Kitap Detayı açıkken doğrudan detay görünümünü göster
  if (selectedBook) {
    return (
      <Screen scrollable={false} horizontalPadding={0} verticalPadding={0}>
        <BookDetailView
          book={selectedBook}
          onClose={() => setSelectedBookId(null)}
          onAddPages={handleAddPages}
          onRateBook={handleRateBook}
          onNewCycle={handleNewCycle}
        />
      </Screen>
    );
  }

  return (
    <Screen scrollable={false} horizontalPadding={0} verticalPadding={0}>
      <View style={styles.container}>
        {/* Üst Başlık & Konsept Değiştirici Bölgesi */}
        <View style={styles.topControlSection}>
          <View style={styles.headerBar}>
            <View style={styles.titleColumn}>
              <View style={styles.labBadgeRow}>
                <Ionicons name="flask-outline" size={13} color={mobileTheme.colors.primary} />
                <Text style={styles.labBadgeText}>TASARIM LABORATUVARI</Text>
              </View>
              <Text style={styles.headerTitle}>Kitaplar Deneyimi</Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={showConceptInfo ? "Konsept notunu gizle" : "Konsept notunu aç"}
              onPress={() => setShowConceptInfo(prev => !prev)}
              style={({ pressed }) => [
                styles.infoToggleBtn,
                showConceptInfo && styles.infoToggleBtnActive,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name={showConceptInfo ? "information-circle" : "information-circle-outline"}
                size={18}
                color={showConceptInfo ? mobileTheme.colors.background : mobileTheme.colors.primary}
              />
              <Text style={[styles.infoToggleText, showConceptInfo && styles.infoToggleTextActive]}>
                {showConceptInfo ? "Kapat" : "Felsefe"}
              </Text>
            </Pressable>
          </View>

          {/* Konsept Seçici Segmentleri */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.conceptPillsScroll}
          >
            {BOOK_CONCEPT_SPECS.map(spec => {
              const isActive = spec.id === activeConcept;
              return (
                <Pressable
                  key={spec.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${spec.label} konseptini seç`}
                  onPress={() => setActiveConcept(spec.id)}
                  style={({ pressed }) => [
                    styles.conceptPill,
                    isActive && styles.conceptPillActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[styles.conceptPillText, isActive && styles.conceptPillTextActive]}>{spec.label}</Text>
                  <View style={[styles.conceptBadge, isActive && styles.conceptBadgeActive]}>
                    <Text style={[styles.conceptBadgeText, isActive && styles.conceptBadgeTextActive]}>
                      {spec.badge}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Açılır / Kapanır Konsept Açıklama Kartı */}
          {showConceptInfo ? (
            <View style={styles.specCard}>
              <View style={styles.specHeaderRow}>
                <Text style={styles.specTitle}>{activeSpec.title}</Text>
                <Text style={styles.specPhilosophy}>{`"${activeSpec.philosophy}"`}</Text>
              </View>
              <Text style={styles.specSummary}>{activeSpec.conceptSummary}</Text>
              <View style={styles.specHighlightBox}>
                <Ionicons name="sparkles-outline" size={14} color={mobileTheme.colors.primary} />
                <Text style={styles.specHighlightText}>{activeSpec.uxHighlight}</Text>
              </View>
            </View>
          ) : null}

          {/* 4 Ana Alt Sekme Seçici (Okuma, Kitaplık, Hedefler, Analiz) */}
          <View style={styles.subTabBar}>
            {SUB_TABS.map(tab => {
              const isActive = tab.id === activeTab;
              return (
                <Pressable
                  key={tab.id}
                  accessibilityRole="tab"
                  accessibilityLabel={`${tab.label} sekmesi`}
                  accessibilityState={{ selected: isActive }}
                  onPress={() => setActiveTab(tab.id)}
                  style={({ pressed }) => [
                    styles.subTabButton,
                    isActive && styles.subTabButtonActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <Ionicons
                    name={tab.icon}
                    size={16}
                    color={isActive ? mobileTheme.colors.primary : mobileTheme.colors.textSecondary}
                  />
                  <Text style={[styles.subTabText, isActive && styles.subTabTextActive]}>{tab.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Aktif Konsept Gövdesi (Kaydırılabilir Alan) */}
        <ScrollView
          style={styles.conceptBodyScroll}
          contentContainerStyle={styles.conceptBodyContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {activeConcept === "editorial" && (
            <EditorialConcept
              activeTab={activeTab}
              books={books}
              todayPages={todayPages}
              onSelectBook={setSelectedBookId}
              onAddPages={handleAddPages}
              goalMode={goalMode}
              onChangeGoalMode={setGoalMode}
              analyticsRange={analyticsRange}
              onChangeAnalyticsRange={setAnalyticsRange}
            />
          )}

          {activeConcept === "bento" && (
            <BentoConcept
              activeTab={activeTab}
              books={books}
              todayPages={todayPages}
              onSelectBook={setSelectedBookId}
              onAddPages={handleAddPages}
              goalMode={goalMode}
              onChangeGoalMode={setGoalMode}
              analyticsRange={analyticsRange}
              onChangeAnalyticsRange={setAnalyticsRange}
            />
          )}

          {activeConcept === "showcase" && (
            <ShowcaseConcept
              activeTab={activeTab}
              books={books}
              todayPages={todayPages}
              onSelectBook={setSelectedBookId}
              onAddPages={handleAddPages}
              goalMode={goalMode}
              onChangeGoalMode={setGoalMode}
              analyticsRange={analyticsRange}
              onChangeAnalyticsRange={setAnalyticsRange}
            />
          )}
        </ScrollView>
      </View>
    </Screen>
  );
}

const styles = themedStyles(() => ({
  container: {
    flex: 1,
    backgroundColor: mobileTheme.colors.background,
  },
  topControlSection: {
    backgroundColor: mobileTheme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.border,
    paddingTop: 8,
    paddingBottom: 6,
    gap: 10,
  },
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  titleColumn: {
    gap: 2,
  },
  labBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  labBadgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
    letterSpacing: 0.5,
  },
  headerTitle: {
    ...mobileTheme.type.title,
    color: mobileTheme.colors.text,
  },
  infoToggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.primary,
    backgroundColor: "transparent",
  },
  infoToggleBtnActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  infoToggleText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  infoToggleTextActive: {
    color: mobileTheme.colors.background,
  },
  conceptPillsScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  conceptPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  conceptPillActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  conceptPillText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.textSecondary,
  },
  conceptPillTextActive: {
    color: mobileTheme.colors.background,
  },
  conceptBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
  },
  conceptBadgeActive: {
    backgroundColor: mobileTheme.colors.accent,
  },
  conceptBadgeText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  conceptBadgeTextActive: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.surface,
  },
  specCard: {
    marginHorizontal: 16,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderLeftWidth: 3,
    borderLeftColor: mobileTheme.colors.primary,
    gap: 6,
  },
  specHeaderRow: {
    gap: 2,
  },
  specTitle: {
    ...mobileTheme.type.titleSm,
    color: mobileTheme.colors.text,
  },
  specPhilosophy: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontStyle: "italic",
  },
  specSummary: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },
  specHighlightBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  specHighlightText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
    flex: 1,
  },
  subTabBar: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingTop: 4,
    gap: 6,
  },
  subTabButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.sm,
  },
  subTabButtonActive: {
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderBottomWidth: 2,
    borderBottomColor: mobileTheme.colors.primary,
  },
  subTabText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  subTabTextActive: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  conceptBodyScroll: {
    flex: 1,
  },
  conceptBodyContainer: {
    paddingBottom: 40,
  },
  pressed: {
    opacity: 0.8,
  },
}));
