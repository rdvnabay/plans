import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, TextInput, View } from "react-native";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { TodayAreaPlanWidget } from "@/features/plan";
import { SportsGoalGrid } from "@/features/sports/SportsGoalGrid";
import { SportsProgramRow } from "@/features/sports/SportsProgramRow";
import { SportsProgramSheet } from "@/features/sports/SportsProgramSheet";
import { SPORTS_LEVEL_OPTIONS, type SportsDiscoverProgram } from "@/features/sports/sportsDiscoverCatalog";
import { useSportsDiscoverPrograms } from "@/features/sports/useSportsDiscoverPrograms";
import { mobileTheme, themedStyles } from "@/theme";

type SportsOverviewTabProps = {
  searchOpen: boolean;
  onNotify: (message: string, onUndo?: () => void) => void;
};

/** Spor ve fitness Özet sekmesi: seviye hapları, hedefine göre keşfet ızgarası ve öne çıkan programlar. */
export function SportsOverviewTab({ searchOpen, onNotify }: SportsOverviewTabProps) {
  const [selectedProgram, setSelectedProgram] = useState<SportsDiscoverProgram | null>(null);
  const {
    todayKey,
    query,
    setQuery,
    activeGoal,
    activeLevel,
    setActiveLevel,
    filteredPrograms,
    activeRuleByProgramId,
    pendingIds,
    hasActiveFilters,
    toggleGoal,
    clearFilters,
    saveProgramSchedule,
    removeProgram,
  } = useSportsDiscoverPrograms(onNotify);

  useEffect(() => {
    if (!searchOpen) {
      setQuery("");
    }
  }, [searchOpen, setQuery]);

  return (
    <View style={styles.container}>
      {searchOpen ? (
        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={18} color={mobileTheme.colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Hedef veya spor programı ara..."
            placeholderTextColor={mobileTheme.colors.textMuted}
            accessibilityLabel="Spor programı ara"
            returnKeyType="search"
            autoCorrect={false}
            style={styles.searchInput}
          />
          {query ? (
            <IconButton icon="close-circle" label="Aramayı temizle" variant="plain" onPress={() => setQuery("")} />
          ) : null}
        </View>
      ) : null}

      <View style={styles.heroSection}>
        <Text accessibilityRole="header" style={styles.heroTitle}>
          Hareket et, gelişimini takip et.
        </Text>
        <Text style={styles.heroSubtitle}>Seviyene ve hedeflerine uygun programları keşfet.</Text>

        <View style={styles.pillsRow}>
          {SPORTS_LEVEL_OPTIONS.map(option => {
            const isSelected = activeLevel === option.value;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="button"
                accessibilityLabel={option.label}
                accessibilityState={{ selected: isSelected }}
                hitSlop={{ top: 6, bottom: 6 }}
                onPress={() => setActiveLevel(option.value)}
                style={({ pressed }) => [styles.pill, isSelected && styles.pillSelected, pressed && styles.pressed]}
              >
                <Text textBreakStrategy="simple" style={[styles.pillText, isSelected && styles.pillTextSelected]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <SportsGoalGrid selectedGoal={activeGoal} onSelectGoal={toggleGoal} />

      <View style={styles.programsSection}>
        <View style={styles.sectionHeaderRow}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            Öne çıkan programlar
          </Text>
          {hasActiveFilters ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Filtreleri temizle"
              hitSlop={8}
              onPress={clearFilters}
              style={({ pressed }) => [styles.clearAction, pressed && styles.pressed]}
            >
              <Text style={styles.clearActionText}>Filtreleri temizle</Text>
            </Pressable>
          ) : null}
        </View>

        {filteredPrograms.length === 0 ? (
          <EmptyState
            icon="search-outline"
            title="Uygun program bulunamadı"
            message="Seçtiğin seviye veya hedef için program bulunamadı. Filtreleri sıfırlayarak tüm programları görebilirsin."
            actionLabel="Filtreleri temizle"
            onAction={clearFilters}
          />
        ) : (
          <View>
            {filteredPrograms.map((program, index) => (
              <SportsProgramRow
                key={program.id}
                program={program}
                isAdded={activeRuleByProgramId.has(program.id)}
                isLast={index === filteredPrograms.length - 1}
                onPress={setSelectedProgram}
              />
            ))}
          </View>
        )}
      </View>

      {/* Bugünün Planı Odak Kartı (varsa) */}
      <TodayAreaPlanWidget module="sports" />

      <SportsProgramSheet
        program={selectedProgram}
        todayKey={todayKey}
        activeRule={selectedProgram ? activeRuleByProgramId.get(selectedProgram.id) : undefined}
        isPending={selectedProgram ? pendingIds.has(selectedProgram.id) : false}
        onClose={() => setSelectedProgram(null)}
        onSaveSchedule={(item, schedule) => void saveProgramSchedule(item, schedule)}
        onRemoveProgram={item => void removeProgram(item)}
      />
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: mobileTheme.spacing.lg,
  },
  searchWrap: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
    paddingLeft: mobileTheme.spacing.md,
    paddingRight: mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  searchInput: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    paddingVertical: mobileTheme.spacing.sm,
    color: mobileTheme.colors.text,
    ...mobileTheme.type.body,
  },
  heroSection: {
    gap: mobileTheme.spacing.sm,
  },
  heroTitle: {
    ...mobileTheme.type.title,
    color: mobileTheme.colors.text,
  },
  heroSubtitle: {
    ...mobileTheme.type.body,
    color: mobileTheme.colors.textSecondary,
  },
  pillsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
    marginTop: mobileTheme.spacing.xxs,
  },
  pill: {
    minHeight: 36,
    paddingHorizontal: mobileTheme.spacing.md,
    paddingVertical: mobileTheme.spacing.xs + mobileTheme.spacing.xxs,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: "transparent",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  pillSelected: {
    backgroundColor: mobileTheme.colors.successSoft,
    borderColor: mobileTheme.colors.success,
  },
  pillText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  pillTextSelected: {
    color: mobileTheme.colors.success,
  },
  programsSection: {
    gap: mobileTheme.spacing.xs,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: mobileTheme.spacing.sm,
  },
  sectionTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
    flexShrink: 1,
  },
  clearAction: {
    minHeight: mobileTheme.touchTarget.min,
    justifyContent: "center",
  },
  clearActionText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.success,
  },
  pressed: {
    opacity: 0.75,
  },
}));
