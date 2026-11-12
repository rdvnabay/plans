import { useCallback, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { SportSessionDto } from "@personalhub/api-client";
import { formatDuration, formatDurationCompact, toDateKey } from "@personalhub/shared";
import { MiniBarChart } from "@/components/MiniBarChart";
import { Screen, TabBarScreenProvider } from "@/components/Screen";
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
  SportsInsightCard,
  SportsPersonalRecordsCard,
  SportsQuickStartCard,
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
export function SportsScreen() {
  const insets = useSafeAreaInsets();
  const summary = useSportsSummary();
  const removeSession = useDeleteSportSession();
  const updateSession = useUpdateSportSession();
  const preferences = useSportsPreferences();
  const weeklyGoal = preferences.data?.weeklyMinutesGoal ?? DEFAULT_WEEKLY_MINUTES;

  const [tab, setTab] = useState<SportsTab>("overview");
  const [logPanel, setLogPanel] = useState<LogPanel>(null);
  const [goalOpen, setGoalOpen] = useState(false);
  const [toast, setToast] = useState<UndoToastState>(null);
  const [branchesOpen, setBranchesOpen] = useState(false);
  const dismissToast = useCallback(() => setToast(null), []);

  const showFab = tab === "goals" || tab === "records";

  return (
    <View style={styles.root}>
      <TabBarScreenProvider value>
        <View style={styles.workspace}>
          <Screen>
            {/* Header Bar */}
            <ScreenHeader
              showBack
              title="Spor"
              trailing={
                <IconButton
                  icon="options-outline"
                  label="Spor dallarını düzenle"
                  variant="plain"
                  onPress={() => setBranchesOpen(true)}
                />
              }
            />

            <QueryState query={summary} loadingText="Antrenmanların yükleniyor…">
              {data => {
                const todayKey = toDateKey(new Date());
                const days = currentWeek(data.recentActivityHeatmap, todayKey);
                const activeDays = days.filter(day => day.minutes > 0).length;

                return (
                  <View style={styles.mainContent}>
                    {tab === "overview" ? (
                      <>
                        {/* 1. Hızlı Başlatıcı / Şablonlar */}
                        <SportsQuickStartCard
                          onSelectTemplate={(branch, duration) =>
                            setLogPanel({
                              mode: "form",
                              template: {
                                branch,
                                durationMinutes: duration,
                                distanceKm: 0,
                              },
                            })
                          }
                        />

                        {/* 2. Bugün Yaptıkların */}
                        <TodaySessionsList sessions={data.recentSessions} />

                        {/* 3. Spor Koçu / Akıllı İçgörü */}
                        <SportsInsightCard />
                      </>
                    ) : tab === "workout" ? (
                      <SportWorkoutTracker />
                    ) : tab === "goals" ? (
                      <>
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
                      </>
                    ) : tab === "records" ? (
                      <>
                        {/* Performans & Kişisel Rekorlar */}
                        <SportsPersonalRecordsCard records={data.personalRecords} />
                        <SportsRecoveryHeatmapCard />
                        <SportsVolumeBreakdownCard />
                      </>
                    ) : (
                      <>
                        {/* Dönem Analizi & Grafikler */}
                        <StatsSection />
                      </>
                    )}
                  </View>
                );
              }}
            </QueryState>
            {/* FAB gösterildiğinde alt kaydırma payı */}
            {showFab ? <View style={{ height: 72 }} /> : null}
          </Screen>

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
        </View>
      </TabBarScreenProvider>

      <UndoToast toast={toast} onDismiss={dismissToast} />
    </View>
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
  workspace: { flex: 1, backgroundColor: mobileTheme.colors.background },
  mainContent: {
    gap: 20,
    paddingBottom: 24,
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
