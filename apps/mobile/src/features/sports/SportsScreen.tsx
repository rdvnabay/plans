import { useCallback, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import type { SportSessionDto } from "@personalhub/api-client";
import { formatDuration, formatDurationCompact, toDateKey } from "@personalhub/shared";
import { MiniBarChart } from "@/components/MiniBarChart";
import { Screen, TabBarScreenProvider } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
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
import { SportLogForm } from "@/features/sports/SportLogForm";
import { SportRecordHub } from "@/features/sports/SportRecordHub";
import { SportRepeatForm } from "@/features/sports/SportRepeatForm";
import { SportsBottomNav, type SportsTab } from "@/features/sports/SportsBottomNav";
import { SportsProgram } from "@/features/sports/SportsProgram";
import {
  currentWeek,
  dayTotalsByBranch,
  DEFAULT_WEEKLY_MINUTES,
  formatKm,
  type QuickTemplate,
} from "@/features/sports/sportsStats";
import { SportsWeek } from "@/features/sports/SportsWeek";
import {
  SportsGoalRingCard,
  SportsInsightCard,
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
export function SportsScreen() {
  const summary = useSportsSummary();
  const removeSession = useDeleteSportSession();
  const updateSession = useUpdateSportSession();
  const preferences = useSportsPreferences();
  const weeklyGoal = preferences.data?.weeklyMinutesGoal ?? DEFAULT_WEEKLY_MINUTES;

  const [tab, setTab] = useState<SportsTab>("overview");
  const [logPanel, setLogPanel] = useState<LogPanel>(null);
  const [goalOpen, setGoalOpen] = useState(false);
  const [programOpen, setProgramOpen] = useState(false);
  const [toast, setToast] = useState<UndoToastState>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  return (
    <View style={styles.root}>
      <TabBarScreenProvider value>
        <View style={styles.workspace}>
          <Screen>
            {/* Header Bar */}
            <View style={styles.header}>
              <IconButton
                icon="arrow-back"
                label="Geri"
                variant="plain"
                onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
              />
              <Text accessibilityRole="header" style={styles.title}>
                Spor
              </Text>
            </View>

            <QueryState query={summary} loadingText="Antrenmanların yükleniyor…">
              {data => {
                const todayKey = toDateKey(new Date());
                const days = currentWeek(data.recentActivityHeatmap, todayKey);
                const activeDays = days.filter(day => day.minutes > 0).length;

                return (
                  <View style={styles.mainContent}>
                    {tab === "overview" ? (
                      <>
                        {/* 1. Hedef Halkası */}
                        <SportsGoalRingCard
                          currentMinutes={data.currentWeekMinutes}
                          goalMinutes={weeklyGoal}
                          completedDays={activeDays}
                          totalDays={7}
                          onEditGoal={() => setGoalOpen(true)}
                        />

                        {/* 2. Bugün Yaptıkların */}
                        <TodaySessionsList sessions={data.recentSessions} />

                        {/* 3. Spor Koçu / Akıllı İçgörü */}
                        <SportsInsightCard />
                      </>
                    ) : tab === "program" ? (
                      <>
                        {/* Haftalık Program Akışı */}
                        <View style={styles.sectionHeaderRow}>
                          <Text style={styles.sectionTitle}>Haftalık Program</Text>
                          <Pressable
                            hitSlop={8}
                            onPress={() => setProgramOpen(true)}
                            accessibilityRole="button"
                            accessibilityLabel="Programı düzenle"
                          >
                            <Text style={styles.sectionActionText}>Programı Düzenle →</Text>
                          </Pressable>
                        </View>
                        <SportsWeek
                          weeklyGoal={weeklyGoal}
                          plans={preferences.data?.plans ?? []}
                          onLogPlanned={(template, dateKey) => setLogPanel({ mode: "form", template, dateKey })}
                          onEditProgram={() => setProgramOpen(true)}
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
          </Screen>

          {/* Bağlamsal Alt Gezinme Çubuğu */}
          <SportsBottomNav activeTab={tab} onSelectTab={setTab} onQuickAdd={() => setLogPanel({ mode: "hub" })} />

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

          {/* Haftalık Program Düzenleme Paneli */}
          <Sheet visible={programOpen} title="Haftalık program" onClose={() => setProgramOpen(false)}>
            {programOpen ? <SportsProgram onDone={() => setProgramOpen(false)} /> : null}
          </Sheet>

          {/* Haftalık Hedef Belirleme Paneli */}
          <Sheet visible={goalOpen} title="Haftalık hareket hedefi" onClose={() => setGoalOpen(false)}>
            {goalOpen ? <WeeklyGoalForm onDone={() => setGoalOpen(false)} /> : null}
          </Sheet>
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginLeft: -12,
    marginBottom: 4,
  },
  title: { flex: 1, ...mobileTheme.type.heading, color: mobileTheme.colors.text },

  mainContent: {
    gap: 20,
    paddingBottom: 24,
  },

  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    paddingHorizontal: 2,
  },
  sectionTitle: {
    ...mobileTheme.type.title,
    fontSize: 18,
    lineHeight: 22,
    color: mobileTheme.colors.text,
  },
  sectionActionText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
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
