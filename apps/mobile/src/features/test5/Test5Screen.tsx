import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import { AGENDA_PROTOTYPE_SPECS, createInitialLabEvents } from "./mockData";
import { BentoPulsePrototype } from "./prototypes/BentoPulsePrototype";
import { ChronosRadarPrototype } from "./prototypes/ChronosRadarPrototype";
import { EditorialLedgerPrototype } from "./prototypes/EditorialLedgerPrototype";
import { HorizonSplitPrototype } from "./prototypes/HorizonSplitPrototype";
import { WeeklySwimlanesPrototype } from "./prototypes/WeeklySwimlanesPrototype";
import type { AgendaLabEvent, AgendaPrototypeId } from "./types";

export function Test5Screen() {
  const now = new Date();
  const [activePrototype, setActivePrototype] = useState<AgendaPrototypeId>("horizon");
  const [events, setEvents] = useState<AgendaLabEvent[]>(() => createInitialLabEvents());
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth());
  const [periodMode, setPeriodMode] = useState<"month" | "year">("month");
  const [showRationale, setShowRationale] = useState<boolean>(true);

  const activeSpec = AGENDA_PROTOTYPE_SPECS.find(s => s.id === activePrototype) ?? AGENDA_PROTOTYPE_SPECS[0];

  const handleToggleComplete = (id: string) => {
    setEvents(prev => prev.map(ev => (ev.id === id ? { ...ev, isCompleted: !ev.isCompleted } : ev)));
  };

  const handlePrevMonth = () => {
    setSelectedMonth(prev => {
      if (prev === 0) {
        setSelectedYear(y => y - 1);
        return 11;
      }
      return prev - 1;
    });
  };

  const handleNextMonth = () => {
    setSelectedMonth(prev => {
      if (prev === 11) {
        setSelectedYear(y => y + 1);
        return 0;
      }
      return prev + 1;
    });
  };

  const handleResetToCurrentMonth = () => {
    const d = new Date();
    setSelectedYear(d.getFullYear());
    setSelectedMonth(d.getMonth());
    setPeriodMode("month");
  };

  const handleResetAll = () => {
    const d = new Date();
    setEvents(createInitialLabEvents());
    setSelectedYear(d.getFullYear());
    setSelectedMonth(d.getMonth());
    setPeriodMode("month");
  };

  const sharedProps = {
    events,
    selectedYear,
    selectedMonth,
    periodMode,
    onChangePeriodMode: setPeriodMode,
    onSelectMonth: setSelectedMonth,
    onPrevMonth: handlePrevMonth,
    onNextMonth: handleNextMonth,
    onResetToCurrentMonth: handleResetToCurrentMonth,
    onToggleComplete: handleToggleComplete,
  };

  return (
    <Screen scrollable={false} horizontalPadding={0}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Üst Başlık */}
        <View style={styles.header}>
          <View style={styles.headerTopRow}>
            <View style={styles.headerTitleGroup}>
              <Ionicons name="sparkles" size={19} color={mobileTheme.colors.primary} />
              <Text style={styles.headerTitle}>Ajanda Sayfası UX Prototip Laboratuvarı</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Verileri sıfırla"
              onPress={handleResetAll}
              style={styles.resetButton}
            >
              <Ionicons name="refresh-outline" size={14} color={mobileTheme.colors.textSecondary} />
              <Text style={styles.resetButtonText}>Sıfırla</Text>
            </Pressable>
          </View>
          <Text style={styles.headerSubtitle}>
            Aylık değerlendirme, aylar arası geçiş ve yıllık genel bakış için 5 farklı modern UI/UX yaklaşımı.
          </Text>
        </View>

        {/* Yatay Prototip Seçici */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.selectorRow}>
          {AGENDA_PROTOTYPE_SPECS.map(spec => {
            const isActive = spec.id === activePrototype;
            return (
              <Pressable
                key={spec.id}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                accessibilityLabel={spec.label}
                onPress={() => setActivePrototype(spec.id)}
                style={[styles.selectorPill, isActive && styles.selectorPillActive]}
              >
                <Ionicons
                  name={spec.icon}
                  size={15}
                  color={isActive ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
                />
                <Text style={[styles.selectorLabel, isActive && styles.selectorLabelActive]}>{spec.label}</Text>
                <View style={[styles.badge, isActive && styles.badgeActive]}>
                  <Text style={[styles.badgeText, isActive && styles.badgeTextActive]}>{spec.badge}</Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Seçili Prototipin UX Tasarım Notu (Daraltılabilir) */}
        <Card style={styles.specCard}>
          <Pressable accessibilityRole="button" onPress={() => setShowRationale(v => !v)} style={styles.specHeaderRow}>
            <View style={styles.specTitleWrap}>
              <Text style={styles.specTitle}>{activeSpec.title}</Text>
              <Text style={styles.specPhilosophy}>{activeSpec.philosophy}</Text>
            </View>
            <Ionicons
              name={showRationale ? "chevron-up" : "chevron-down"}
              size={18}
              color={mobileTheme.colors.textMuted}
            />
          </Pressable>

          {showRationale && (
            <View style={styles.specBody}>
              <Text style={styles.specSummary}>{activeSpec.conceptSummary}</Text>

              <View style={styles.highlightBox}>
                <View style={styles.highlightTop}>
                  <Ionicons name="bulb-outline" size={14} color={mobileTheme.colors.primary} />
                  <Text style={styles.highlightTitle}>UX Avantajı ({activeSpec.benchmarkRef}):</Text>
                </View>
                <Text style={styles.highlightBody}>{activeSpec.uxHighlight}</Text>
              </View>

              <View style={styles.metricsRow}>
                <View style={styles.metricCol}>
                  <Text style={styles.metricLabel}>Bilişsel Yük</Text>
                  <Text style={styles.metricVal}>{activeSpec.cognitiveLoad}</Text>
                </View>
                <View style={styles.metricDivider} />
                <View style={styles.metricCol}>
                  <Text style={styles.metricLabel}>Etkileşim Karakteri</Text>
                  <Text style={styles.metricVal}>{activeSpec.interactionSpeed}</Text>
                </View>
              </View>
            </View>
          )}
        </Card>

        {/* Canlı Ajanda Prototipi Sahnesi */}
        <View style={styles.stageContainer}>
          {activePrototype === "horizon" && <HorizonSplitPrototype {...sharedProps} />}
          {activePrototype === "chronos" && <ChronosRadarPrototype {...sharedProps} />}
          {activePrototype === "bento" && <BentoPulsePrototype {...sharedProps} />}
          {activePrototype === "swimlanes" && <WeeklySwimlanesPrototype {...sharedProps} />}
          {activePrototype === "ledger" && <EditorialLedgerPrototype {...sharedProps} />}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = themedStyles(() => ({
  scrollContent: {
    paddingHorizontal: mobileTheme.spacing.md,
    paddingTop: mobileTheme.spacing.sm,
    paddingBottom: 96,
    gap: mobileTheme.spacing.md,
  },
  header: {
    gap: 4,
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  headerTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  headerSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  resetButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  resetButtonText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  selectorRow: {
    gap: 8,
    paddingVertical: 2,
  },
  selectorPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  selectorPillActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  selectorLabel: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  selectorLabelActive: {
    color: mobileTheme.colors.onPrimary,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  badgeActive: {
    backgroundColor: mobileTheme.colors.onPrimaryOverlay,
  },
  badgeText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  badgeTextActive: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
  },
  specCard: {
    padding: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 8,
  },
  specHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  specTitleWrap: {
    flex: 1,
    gap: 2,
  },
  specTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  specPhilosophy: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  specBody: {
    gap: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  specSummary: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  highlightBox: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderRadius: mobileTheme.radius.md,
    padding: 8,
    gap: 3,
  },
  highlightTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  highlightTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
  },
  highlightBody: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },
  metricsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingTop: 2,
  },
  metricCol: {
    alignItems: "center",
    flex: 1,
  },
  metricDivider: {
    width: 1,
    height: 24,
    backgroundColor: mobileTheme.colors.border,
  },
  metricLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  metricVal: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  stageContainer: {
    gap: mobileTheme.spacing.sm,
  },
}));
