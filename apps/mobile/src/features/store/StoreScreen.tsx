import { useCallback, useRef, useState } from "react";
import { router } from "expo-router";
import { ScrollView, View } from "react-native";
import { Screen } from "@/components/Screen";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { UndoToast } from "@/components/ui/UndoToast";
import { StoreCategoryGrid } from "@/features/store/StoreCategoryGrid";
import { StoreHeroCard } from "@/features/store/StoreHeroCard";
import { StoreHowItWorksSheet } from "@/features/store/StoreHowItWorksSheet";
import { StoreMiniRoutines } from "@/features/store/StoreMiniRoutines";
import { StoreProgramCard } from "@/features/store/StoreProgramCard";
import { StoreProgramSheet } from "@/features/store/StoreProgramSheet";
import { StoreRhythmBanner } from "@/features/store/StoreRhythmBanner";
import { StoreSearchFilterBar } from "@/features/store/StoreSearchFilterBar";
import { StoreSectionHeader } from "@/features/store/StoreSectionHeader";
import { STORE_LEVEL_OPTIONS, type StoreCategoryId, type StoreProgram } from "@/features/store/storeCatalog";
import { useStorePrograms } from "@/features/store/useStorePrograms";
import { useReduceMotion } from "@/hooks/useReduceMotion";
import { mobileTheme, themedStyles } from "@/theme";

/** Mağaza (Keşfet): yaşam alanlarına ve seviyelere göre program keşfi ve tek dokunuşla plana ekleme. */
export function StoreScreen() {
  const reduceMotion = useReduceMotion();
  const scrollViewRef = useRef<React.ElementRef<typeof ScrollView>>(null);
  const [programsSectionY, setProgramsSectionY] = useState(0);
  const [selectedProgram, setSelectedProgram] = useState<StoreProgram | null>(null);
  const [howItWorksVisible, setHowItWorksVisible] = useState(false);

  const {
    todayKey,
    query,
    setQuery,
    activeCategory,
    activeLevel,
    setActiveLevel,
    filteredPrograms,
    activeRuleByProgramId,
    addedRoutineIds,
    pendingIds,
    toast,
    dismissToast,
    notify,
    toggleCategory,
    showAllCategories,
    clearFilters,
    toggleProgram,
    saveProgramSchedule,
    toggleMiniRoutine,
  } = useStorePrograms();

  const scrollToPrograms = useCallback(() => {
    scrollViewRef.current?.scrollTo({
      y: Math.max(0, programsSectionY - mobileTheme.spacing.md),
      animated: !reduceMotion,
    });
  }, [programsSectionY, reduceMotion]);

  const handleSelectCategory = useCallback(
    (category: StoreCategoryId) => {
      toggleCategory(category);
      scrollToPrograms();
    },
    [scrollToPrograms, toggleCategory]
  );

  return (
    <View style={styles.root}>
      <Screen scrollViewRef={scrollViewRef}>
        <ScreenHeader
          eyebrow="KENDİN İÇİN YENİ BİR ADIM"
          title="Mağaza"
          subtitle="Yaşamını geliştir."
          trailing={<IconButton icon="person-outline" label="Profil" onPress={() => router.push("/profile")} />}
        />

        <StoreSearchFilterBar
          query={query}
          onChangeQuery={setQuery}
          onFilterPress={() => {
            scrollToPrograms();
            notify("Seviye filtrelerinden seçim yapabilirsin.");
          }}
        />

        <StoreHeroCard onExplorePress={scrollToPrograms} />

        <StoreCategoryGrid
          selectedCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
          onShowAll={showAllCategories}
        />

        <View style={styles.programsSection} onLayout={event => setProgramsSectionY(event.nativeEvent.layout.y)}>
          <StoreSectionHeader
            title="Senin için seçtiklerimiz"
            subtitle="Günlük hayatına kolayca ekleyebileceğin programlar."
            actionLabel="Filtreleri temizle ↗"
            onAction={clearFilters}
          />

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
            {STORE_LEVEL_OPTIONS.map(option => (
              <Chip
                key={option.value}
                label={option.label}
                selected={activeLevel === option.value}
                onPress={() => setActiveLevel(option.value)}
              />
            ))}
          </ScrollView>

          {filteredPrograms.length === 0 ? (
            <EmptyState
              icon="search-outline"
              title="Uygun program bulunamadı"
              message="Aramana uygun bir program bulunamadı. Farklı bir kelime veya kategori deneyebilirsin."
              actionLabel="Filtreleri temizle"
              onAction={clearFilters}
            />
          ) : (
            <View style={styles.cardsList}>
              {filteredPrograms.map(program => (
                <StoreProgramCard
                  key={program.id}
                  program={program}
                  isAdded={activeRuleByProgramId.has(program.id)}
                  isPending={pendingIds.has(program.id)}
                  onOpenDetail={setSelectedProgram}
                  onToggleAdd={item => void toggleProgram(item)}
                />
              ))}
            </View>
          )}
        </View>

        <StoreMiniRoutines
          addedIds={addedRoutineIds}
          pendingIds={pendingIds}
          onToggleRoutine={routine => void toggleMiniRoutine(routine)}
          onGoToToday={() => router.navigate("/")}
        />

        <StoreRhythmBanner onHowItWorks={() => setHowItWorksVisible(true)} />
      </Screen>

      <StoreProgramSheet
        program={selectedProgram}
        todayKey={todayKey}
        activeRule={selectedProgram ? activeRuleByProgramId.get(selectedProgram.id) : undefined}
        isPending={selectedProgram ? pendingIds.has(selectedProgram.id) : false}
        onClose={() => setSelectedProgram(null)}
        onSaveSchedule={(item, schedule) => void saveProgramSchedule(item, schedule)}
        onRemoveProgram={item => void toggleProgram(item)}
      />

      <StoreHowItWorksSheet visible={howItWorksVisible} onClose={() => setHowItWorksVisible(false)} />

      <UndoToast toast={toast} onDismiss={dismissToast} bottomOffset={mobileTheme.spacing.md} />
    </View>
  );
}

const styles = themedStyles(() => ({
  root: {
    flex: 1,
  },
  programsSection: {
    gap: mobileTheme.spacing.md,
  },
  chipsRow: {
    gap: mobileTheme.spacing.sm,
    paddingVertical: mobileTheme.spacing.xxs,
  },
  cardsList: {
    gap: mobileTheme.spacing.md,
  },
}));
