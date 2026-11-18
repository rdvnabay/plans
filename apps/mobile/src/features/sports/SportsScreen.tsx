import { useCallback, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import type { SportSessionDto } from "@personalhub/api-client";
import { formatDuration, formatDurationCompact, toDateKey } from "@personalhub/shared";
import { MiniBarChart } from "@/components/MiniBarChart";
import { TabBarScreenProvider } from "@/components/Screen";
import { TabPager } from "@/components/TabPager";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/Chip";
import { FloatingActionButton } from "@/components/ui/FloatingActionButton";
import { IconButton } from "@/components/ui/IconButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { QueryState } from "@/components/ui/QueryState";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Sheet } from "@/components/ui/Sheet";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { statsPeriods, type StatsPeriod } from "@/features/modules";
import {
  useDeleteSportSession,
  useSportsAnalytics,
  useSportsPreferences,
  useSportsSummary,
  useUpdateSportsPreferences,
  useUpdateSportSession,
} from "@/features/sports/api";
import { iconFor } from "@/features/sports/branches";
import { BranchManageSheet } from "@/features/sports/BranchManageSheet";
import { SportLogForm } from "@/features/sports/SportLogForm";
import { SportRecordHub } from "@/features/sports/SportRecordHub";
import { SportRepeatForm } from "@/features/sports/SportRepeatForm";
import { SportsBottomNav, type SportsTab } from "@/features/sports/SportsBottomNav";
import { SportsOverviewTab } from "@/features/sports/SportsOverviewTab";
import { SportWorkoutTracker } from "@/features/sports/SportWorkoutTracker";
import {
  currentWeek,
  dayTotalsByBranch,
  DEFAULT_WEEKLY_MINUTES,
  formatKm,
  type QuickTemplate,
} from "@/features/sports/sportsStats";
import {
  SportsGoalRingCard,
  SportsGoalsBreakdownCard,
  SportsPersonalRecordsCard,
  SportsRecoveryHeatmapCard,
  SportsVolumeBreakdownCard,
} from "@/features/sports/widgets";
import { mobileTheme, themedStyles } from "@/theme";

type LogPanel =
  | { mode: "hub" }
  | { mode: "form"; template?: QuickTemplate; dateKey?: string }
  | { mode: "repeat"; repeat: SportSessionDto }
  | null;

/**
 * Spor Ekranı (Spor Merkezi & Performans):
 * Bağlamsal alt menü (Özet, Program, (+) Ekle, Rekorlar, Analiz) ile
 * tüm spor operasyonlarını tek bir merkezi eylem hub'ı etrafında toplar.
 */
const SPORTS_TABS: readonly SportsTab[] = ["overview", "workout", "goals", "records", "analytics"];

export function SportsScreen() {
  const insets = useSafeAreaInsets();
  const summary = useSportsSummary();
  const removeSession = useDeleteSportSession();
  const updateSession = useUpdateSportSession();
  const preferences = useSportsPreferences();
  const weeklyGoal = preferences.data?.weeklyMinutesGoal ?? DEFAULT_WEEKLY_MINUTES;

  const [tab, setTab] = useState<SportsTab>("overview");
  const [searchOpen, setSearchOpen] = useState(false);
  const [logPanel, setLogPanel] = useState<LogPanel>(null);
  const [goalOpen, setGoalOpen] = useState(false);
  const [toast, setToast] = useState<UndoToastState>(null);
  const [branchesOpen, setBranchesOpen] = useState(false);
  const dismissToast = useCallback(() => setToast(null), []);
  const handleNotify = useCallback((message: string, onUndo?: () => void) => {
    setToast({ id: `${Date.now()}`, message, ...(onUndo ? { onUndo } : {}) });
  }, []);

  const showFab = tab === "goals" || tab === "records";

  return (
    <TabBarScreenProvider value>
      <View style={styles.root}>
        <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
          <View style={styles.headerWrapper}>
            <ScreenHeader
              showBack
              title="Spor ve fitness"
              trailing={
                tab === "overview" ? (
                  <IconButton
                    icon={searchOpen ? "close-outline" : "search-outline"}
                    label={searchOpen ? "Aramayı kapat" : "Program ara"}
                    variant="plain"
                    onPress={() => setSearchOpen(prev => !prev)}
                  />
                ) : (
                  <IconButton
                    icon="options-outline"
                    label="Spor dallarını düzenle"
                    variant="plain"
                    onPress={() => setBranchesOpen(true)}
                  />
                )
              }
            />
          </View>

          <QueryState query={summary} loadingText="Antrenmanların yükleniyor…">
            {data => {
              const todayKey = toDateKey(new Date());
              const days = currentWeek(data.recentActivityHeatmap, todayKey);
              const activeDays = days.filter(day => day.minutes > 0).length;

              return (
                <View style={styles.workspace}>
                  <TabPager tabs={SPORTS_TABS} activeTab={tab} onSelectTab={setTab}>
                    {currentTab => (
                      <ScrollView
                        contentContainerStyle={[styles.tabScrollContent, { paddingBottom: 88 }]}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                      >
                        {currentTab === "overview" && (
                          <View style={styles.mainContent}>
                            {/* 1. Hedef ve Seviye Odaklı Program Keşfi */}
                            <SportsOverviewTab searchOpen={searchOpen} onNotify={handleNotify} />

                            {/* 2. Bugün Yaptıkların (varsa) */}
                            <TodaySessionsList sessions={data.recentSessions} />
                          </View>
                        )}

                        {currentTab === "workout" && (
                          <View style={styles.mainContent}>
                            <SportWorkoutTracker />
                          </View>
                        )}

                        {currentTab === "goals" && (
                          <View style={styles.mainContent}>
                            {/* 1. Hedef Halkası & İlerleme */}
                            <SportsGoalRingCard
                              currentMinutes={data.currentWeekMinutes}
                              goalMinutes={weeklyGoal}
                              completedDays={activeDays}
                              totalDays={7}
                              onEditGoal={() => setGoalOpen(true)}
                            />

                            {/* 2. Hedef Temposu & Başarı Analizi */}
                            <SportsGoalsBreakdownCard
                              goalMinutes={weeklyGoal}
                              currentMinutes={data.currentWeekMinutes}
                              activeDays={activeDays}
                              totalDays={7}
                              onEditGoal={() => setGoalOpen(true)}
                            />
                          </View>
                        )}

                        {currentTab === "records" && (
                          <View style={styles.mainContent}>
                            {/* Performans & Kişisel Rekorlar */}
                            <SportsPersonalRecordsCard records={data.personalRecords} />
                            <SportsRecoveryHeatmapCard />
                            <SportsVolumeBreakdownCard />
                          </View>
                        )}

                        {currentTab === "analytics" && (
                          <View style={styles.mainContent}>
                            {/* Dönem Analizi & Grafikler */}
                            <StatsSection />
                          </View>
                        )}
                      </ScrollView>
                    )}
                  </TabPager>
                </View>
              );
            }}
          </QueryState>
        </SafeAreaView>

        {/* Sağ altta yüzen dairesel Hızlı Ekle (FAB) butonu: yalnız Hedefler ve Rekorlar sekmelerinde */}
        {showFab ? (
          <FloatingActionButton
            label="Antrenman Kaydet"
            hint="Yeni antrenman kaydeder veya şablon başlatır"
            onPress={() => setLogPanel({ mode: "hub" })}
            bottomOffset={68 + insets.bottom + 16}
          />
        ) : null}

        {/* Bağlamsal Alt Gezinme Çubuğu */}
        <SportsBottomNav activeTab={tab} onSelectTab={setTab} />

        {/* Merkezi Eylem Hub'ı & Kayıt Paneli */}
        <Sheet
          visible={logPanel !== null}
          title={
            logPanel?.mode === "hub"
              ? "Antrenman Kaydet"
              : logPanel?.mode === "repeat"
                ? "Bugünkü kaydı güncelle"
                : logPanel?.dateKey
                  ? "Planlı antrenmanı kaydet"
                  : logPanel?.template
                    ? `${logPanel.template.branch} antrenmanı`
                    : "Yeni antrenman"
          }
          onClose={() => setLogPanel(null)}
        >
          {logPanel?.mode === "hub" ? (
            <SportRecordHub
              recentSessions={summary.data?.recentSessions ?? []}
              onSelectTemplate={template => setLogPanel({ mode: "form", template })}
              onCustomLog={() => setLogPanel({ mode: "form" })}
              onRepeatSession={session => setLogPanel({ mode: "repeat", repeat: session })}
            />
          ) : logPanel?.mode === "repeat" ? (
            <SportRepeatForm
              session={logPanel.repeat}
              onSaved={(session, previous) => {
                setLogPanel(null);
                setToast({
                  id: `${session.id}-${session.durationMinutes}`,
                  message: `${session.branch} · bugün toplam ${formatDuration(session.durationMinutes)}.`,
                  onUndo: () =>
                    updateSession.mutate({
                      id: previous.id,
                      payload: {
                        branch: previous.branch,
                        durationMinutes: previous.durationMinutes,
                        distanceKm: previous.distanceKm,
                        caloriesBurned: previous.caloriesBurned,
                        notes: previous.notes,
                        sessionDate: previous.sessionDate,
                      },
                    }),
                });
              }}
            />
          ) : logPanel?.mode === "form" ? (
            <SportLogForm
              template={logPanel.template}
              initialDateKey={logPanel.dateKey}
              onSaved={session => {
                setLogPanel(null);
                setToast({
                  id: session.id,
                  message: `${session.branch} · ${formatDuration(session.durationMinutes)} kaydedildi.`,
                  onUndo: () => removeSession.mutate(session.id),
                });
              }}
            />
          ) : null}
        </Sheet>

        {/* Haftalık Hedef Belirleme Paneli */}
        <Sheet visible={goalOpen} title="Haftalık hareket hedefi" onClose={() => setGoalOpen(false)}>
          {goalOpen ? <WeeklyGoalForm onDone={() => setGoalOpen(false)} /> : null}
        </Sheet>

        {/* İlgilenilen Spor Dalları Paneli */}
        <BranchManageSheet visible={branchesOpen} onClose={() => setBranchesOpen(false)} />

        <UndoToast toast={toast} onDismiss={dismissToast} />
      </View>
    </TabBarScreenProvider>
  );
}

/**
 * Bugün tamamlanan antrenmanların şık özet listesi.
 */
function TodaySessionsList({ sessions }: { sessions: SportSessionDto[] }) {
  const today = dayTotalsByBranch(sessions, toDateKey(new Date()));
  if (today.length === 0) return null;

  return (
    <Card style={styles.todayCard}>
      <Text style={styles.todayTitle}>Bugün Yaptıkların</Text>
      {today.map(item => (
        <View key={item.branch} style={styles.todayRow}>
          <View style={styles.todayIcon}>
            <Ionicons name={iconFor(item.branch)} size={20} color={mobileTheme.colors.primary} />
          </View>
          <View style={styles.todayCopy}>
            <Text style={styles.todayBranch}>{item.branch}</Text>
            <Text style={styles.muted}>
              {item.count > 1 ? `${item.count} kez · ` : ""}
              {formatDuration(item.minutes)}
              {item.distanceKm > 0 ? ` · ${formatKm(item.distanceKm)}` : ""}
            </Text>
          </View>
        </View>
      ))}
    </Card>
  );
}

/** Dönem (hafta/ay/yıl) özeti, hareket süresi grafiği ve branş dağılımı. */
function StatsSection() {
  const [period, setPeriod] = useState<StatsPeriod>("weekly");
  const analytics = useSportsAnalytics(period, true);
  return (
    <View style={styles.statsContainer}>
      <SegmentedControl options={statsPeriods} value={period} onChange={setPeriod} />
      <QueryState query={analytics} loadingText="İstatistikler hesaplanıyor…">
        {data => (
          <>
            <View style={styles.kpis}>
              <Kpi icon="time-outline" label="Süre" value={formatDurationCompact(data.totalMinutes)} />
              <Kpi icon="barbell-outline" label="Antrenman" value={String(data.totalSessions)} />
              <Kpi icon="calendar-outline" label="Aktif gün" value={String(data.activeDays)} />
              <Kpi
                icon="navigate-outline"
                label="Mesafe"
                value={data.totalDistanceKm > 0 ? formatKm(data.totalDistanceKm) : "—"}
              />
            </View>
            <Card>
              <SectionHeader title="Hareket süresi" />
              <MiniBarChart
                items={data.periods.map(item => ({ label: item.periodLabel, value: item.totalMinutes }))}
                formatValue={value => `${value} dk`}
              />
            </Card>
            <Card>
              <SectionHeader title="Branşlar" />
              {data.branchBreakdown.length ? (
                data.branchBreakdown.map(item => (
                  <View key={item.branch} style={styles.breakdown}>
                    <View style={styles.breakdownHeading}>
                      <Ionicons name={iconFor(item.branch)} size={18} color={mobileTheme.colors.primaryDeep} />
                      <Text style={styles.breakdownName}>{item.branch}</Text>
                      <Text style={styles.value}>
                        {formatDuration(item.totalMinutes)} · {item.sessionCount} kez
                      </Text>
                    </View>
                    <ProgressBar
                      value={item.percentage / 100}
                      label={`${item.branch} payı yüzde ${Math.round(item.percentage)}`}
                    />
                  </View>
                ))
              ) : (
                <Text style={styles.muted}>Bu dönemde antrenman yok.</Text>
              )}
            </Card>
          </>
        )}
      </QueryState>
    </View>
  );
}

function Kpi({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View style={styles.kpi} accessible accessibilityLabel={`${label}: ${value}`}>
      <Ionicons name={icon} size={18} color={mobileTheme.colors.textSecondary} />
      <Text numberOfLines={2} style={styles.kpiValue}>
        {value}
      </Text>
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

function WeeklyGoalForm({ onDone }: { onDone: () => void }) {
  const preferences = useSportsPreferences();
  const update = useUpdateSportsPreferences();
  const [value, setValue] = useState(preferences.data?.weeklyMinutesGoal ?? DEFAULT_WEEKLY_MINUTES);
  return (
    <View style={styles.goalForm}>
      <NumberStepper
        label="Haftada kaç dakika hareket etmek istersin?"
        unit="dk"
        value={value}
        onChange={setValue}
        step={10}
        min={10}
        max={2000}
        presets={[90, 150, 300]}
        hint={`Günde yaklaşık ${Math.max(1, Math.round(value / 7))} dk`}
      />
      <Text style={styles.muted}>
        Dünya Sağlık Örgütü yetişkinlere haftada en az 150 dakika orta yoğunlukta hareket öneriyor.
      </Text>
      <Button
        label="Hedefi kaydet"
        loading={update.isPending}
        onPress={() =>
          update.mutate({ plans: [], ...preferences.data, weeklyMinutesGoal: value }, { onSuccess: onDone })
        }
      />
    </View>
  );
}

const styles = themedStyles(() => ({
  root: { flex: 1, backgroundColor: mobileTheme.colors.background },
  safeArea: { flex: 1, backgroundColor: mobileTheme.colors.background },
  headerWrapper: { paddingHorizontal: 20, paddingTop: 16 },
  workspace: { flex: 1, backgroundColor: mobileTheme.colors.background },
  tabScrollContent: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 8, gap: 20 },
  mainContent: {
    gap: 20,
  },

  todayCard: {
    gap: 8,
    padding: 14,
  },
  todayTitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, paddingTop: 2 },
  todayRow: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 10 },
  todayIcon: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  todayCopy: { flex: 1, gap: 2 },
  todayBranch: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },

  statsContainer: {
    gap: 16,
  },

  kpis: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  kpi: {
    flexBasis: "47%",
    flexGrow: 1,
    gap: 2,
    padding: 14,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  kpiValue: { ...mobileTheme.type.heading, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  breakdown: { gap: 6 },
  breakdownHeading: { flexDirection: "row", alignItems: "center", gap: 8 },
  breakdownName: { flex: 1, ...mobileTheme.type.label, color: mobileTheme.colors.text },
  value: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  goalForm: { gap: 14 },
}));
