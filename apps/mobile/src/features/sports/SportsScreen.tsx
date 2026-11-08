import { useCallback, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import type { SportSessionDto } from "@personalhub/api-client";
import { formatDuration, formatDurationCompact, toDateKey } from "@personalhub/shared";
import { MiniBarChart } from "@/components/MiniBarChart";
import { Screen } from "@/components/Screen";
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
import { SportRepeatForm } from "@/features/sports/SportRepeatForm";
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
  SportsQuickStartCard,
  SportsRecoveryHeatmapCard,
  SportsVolumeBreakdownCard,
} from "@/features/sports/widgets";
import { mobileTheme, themedStyles } from "@/theme";

/**
 * Kayıt paneli: boş form, programdan gelen şablonla dolu form ya da bugünkü kaydı güncelleyen "Süre ekle"
 * (`repeat`: o branşın bugünkü son kaydı).
 */
type LogPanel = { template?: QuickTemplate; dateKey?: string; repeat?: SportSessionDto } | null;

/**
 * Spor Ekranı (Spor Merkezi & Performans):
 *
 * Kademeli Hiyerarşi (Progressive Disclosure):
 * 1. BİRİNCİL ÖNCELİK (Ana Akış / Günlük Odak):
 *    - Haftalık hareket hedefi halkası (Apple Fitness tarzı)
 *    - Hızlı Başlat şablonları (tek tıkla antrenman başlat)
 *    - Bugün yaptıkların & hızlı kayıt
 *    - Haftalık program akışı
 *    - Spor koçu / motivasyon içgörüsü
 *
 * 2. İKİNCİL ÖNCELİK (Detaylı Analitik & İstatistikler):
 *    - Ana ekranı yormadan arka planda (Analytics Sheet) toplanır.
 *    - Dönem bazlı süre grafiği, branş dağılımı, hacim dağılımı,
 *      toparlanma ısı haritası ve kişisel rekorlar.
 */
export function SportsScreen() {
  const summary = useSportsSummary();
  const removeSession = useDeleteSportSession();
  const updateSession = useUpdateSportSession();
  const preferences = useSportsPreferences();
  const weeklyGoal = preferences.data?.weeklyMinutesGoal ?? DEFAULT_WEEKLY_MINUTES;

  const [logPanel, setLogPanel] = useState<LogPanel>(null);
  const [goalOpen, setGoalOpen] = useState(false);
  const [programOpen, setProgramOpen] = useState(false);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [toast, setToast] = useState<UndoToastState>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  return (
    <View style={styles.root}>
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
          <IconButton
            icon="stats-chart-outline"
            label="Performans & İstatistikler"
            variant="plain"
            onPress={() => setAnalyticsOpen(true)}
          />
        </View>

        <QueryState query={summary} loadingText="Antrenmanların yükleniyor…">
          {data => {
            const todayKey = toDateKey(new Date());
            const days = currentWeek(data.recentActivityHeatmap, todayKey);
            const activeDays = days.filter(day => day.minutes > 0).length;

            return (
              <View style={styles.mainContent}>
                {/* 1. Günün / Haftanın Ritmi: Hedef Halkası */}
                <SportsGoalRingCard
                  currentMinutes={data.currentWeekMinutes}
                  goalMinutes={weeklyGoal}
                  completedDays={activeDays}
                  totalDays={7}
                  onEditGoal={() => setGoalOpen(true)}
                />

                {/* 2. Hızlı Başlat Şablonları */}
                <View style={styles.sectionGroup}>
                  <View style={styles.sectionHeaderRow}>
                    <Text style={styles.sectionTitle}>Hızlı Başlat</Text>
                    <Text style={styles.sectionHint}>Tek dokunuşla başla</Text>
                  </View>
                  <SportsQuickStartCard
                    onSelectTemplate={(branch, durationMinutes) =>
                      setLogPanel({ template: { branch, durationMinutes, distanceKm: null } })
                    }
                  />
                </View>

                {/* 3. Bugünün Antrenmanları & Kayıt Eylemi */}
                <QuickActions
                  sessions={data.recentSessions}
                  onLog={() => setLogPanel({})}
                  onRepeat={session => setLogPanel({ repeat: session })}
                />

                {/* 4. Haftalık Program & Günlük Akış */}
                <View style={styles.sectionGroup}>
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
                    onAdd={() => setLogPanel({})}
                    onLogPlanned={(template, dateKey) => setLogPanel({ template, dateKey })}
                    onEditProgram={() => setProgramOpen(true)}
                  />
                </View>

                {/* 5. Spor Koçu / Akıllı İçgörü */}
                <SportsInsightCard />

                {/* 6. İkincil Alan Köprüsü (Performans & Analitik Teaser Kartı) */}
                <Card style={styles.analyticsBridgeCard}>
                  <View style={styles.bridgeHeader}>
                    <View style={styles.bridgeIconBadge}>
                      <Ionicons name="bar-chart" size={18} color={mobileTheme.colors.primary} />
                    </View>
                    <View style={styles.bridgeTitleGroup}>
                      <Text style={styles.bridgeTitle}>Performans & Analitik Raporu</Text>
                      <Text style={styles.bridgeSubtitle}>Dönem grafikleri, hacim dağılımı ve rekorlar</Text>
                    </View>
                  </View>

                  <View style={styles.bridgeMetricsRow}>
                    <View style={styles.bridgeMetricItem}>
                      <Text style={styles.bridgeMetricValue}>{formatDurationCompact(data.currentWeekMinutes)}</Text>
                      <Text style={styles.bridgeMetricLabel}>Bu Hafta</Text>
                    </View>
                    <View style={styles.bridgeMetricDivider} />
                    <View style={styles.bridgeMetricItem}>
                      <Text style={styles.bridgeMetricValue}>{activeDays} Gün</Text>
                      <Text style={styles.bridgeMetricLabel}>Aktif Gün</Text>
                    </View>
                    <View style={styles.bridgeMetricDivider} />
                    <View style={styles.bridgeMetricItem}>
                      <Text style={styles.bridgeMetricValue}>{data.personalRecords.length}</Text>
                      <Text style={styles.bridgeMetricLabel}>Kişisel Rekor</Text>
                    </View>
                  </View>

                  <Pressable
                    style={styles.bridgeButton}
                    onPress={() => setAnalyticsOpen(true)}
                    accessibilityRole="button"
                    accessibilityLabel="Tüm performans ve analitik raporunu görüntüle"
                  >
                    <Text style={styles.bridgeButtonText}>Tüm Performans & Analizi İncele</Text>
                    <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.primary} />
                  </Pressable>
                </Card>
              </View>
            );
          }}
        </QueryState>
      </Screen>

      {/* Kayıt / Güncelleme Paneli */}
      <Sheet
        visible={logPanel !== null}
        title={
          logPanel?.repeat
            ? "Bugünkü kaydı güncelle"
            : logPanel?.dateKey
              ? "Planlı antrenmanı kaydet"
              : logPanel?.template
                ? "Antrenmanı tekrarla"
                : "Antrenman ekle"
        }
        onClose={() => setLogPanel(null)}
      >
        {logPanel?.repeat ? (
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
        ) : logPanel ? (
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

      {/* Haftalık Program Paneli */}
      <Sheet visible={programOpen} title="Haftalık program" onClose={() => setProgramOpen(false)}>
        {programOpen ? <SportsProgram onDone={() => setProgramOpen(false)} /> : null}
      </Sheet>

      {/* Haftalık Hedef Belirleme Paneli */}
      <Sheet visible={goalOpen} title="Haftalık hareket hedefi" onClose={() => setGoalOpen(false)}>
        {goalOpen ? <WeeklyGoalForm onDone={() => setGoalOpen(false)} /> : null}
      </Sheet>

      {/* İkincil Alan: Detaylı Performans & Analitik Paneli */}
      <Sheet visible={analyticsOpen} title="Performans & İstatistikler" onClose={() => setAnalyticsOpen(false)}>
        {summary.data ? (
          <View style={styles.analyticsSheetContent}>
            <StatsSection />
            <SportsVolumeBreakdownCard />
            <SportsRecoveryHeatmapCard />
            <SportsPersonalRecordsCard records={summary.data.personalRecords} />
          </View>
        ) : null}
      </Sheet>

      <UndoToast toast={toast} onDismiss={dismissToast} />
    </View>
  );
}

/**
 * "Antrenman ekle" ve altında yalnız bugün yapılanlar (branş başına toplam).
 */
function QuickActions({
  sessions,
  onLog,
  onRepeat,
}: {
  sessions: SportSessionDto[];
  onLog: () => void;
  onRepeat: (session: SportSessionDto) => void;
}) {
  const today = dayTotalsByBranch(sessions, toDateKey(new Date()));
  return (
    <View style={styles.quick}>
      <Pressable
        accessibilityRole="button"
        onPress={() => onLog()}
        style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
      >
        <Ionicons name="add" size={24} color={mobileTheme.colors.onPrimary} />
        <Text style={styles.addText}>{sessions.length ? "Antrenman ekle" : "İlk antrenmanını ekle"}</Text>
      </Pressable>
      {sessions.length ? (
        <View style={styles.today}>
          <Text style={styles.todayTitle}>Bugün yaptıkların</Text>
          {today.length === 0 ? <Text style={styles.todayEmpty}>Bugün henüz antrenman yok.</Text> : null}
          {today.map(item => (
            <View key={item.branch} style={styles.todayRow}>
              <View style={styles.todayIcon}>
                <Ionicons name={iconFor(item.branch)} size={20} color={mobileTheme.colors.primaryDeep} />
              </View>
              <View style={styles.todayCopy}>
                <Text style={styles.todayBranch}>{item.branch}</Text>
                <Text style={styles.muted}>
                  {item.count > 1 ? `${item.count} kez · ` : ""}
                  {formatDuration(item.minutes)}
                  {item.distanceKm > 0 ? ` · ${formatKm(item.distanceKm)}` : ""}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.branch} için süre ekle`}
                onPress={() => onRepeat(item.lastSession)}
                style={({ pressed }) => [styles.template, pressed && styles.pressed]}
              >
                <Ionicons name="add-circle-outline" size={18} color={mobileTheme.colors.primaryDeep} />
                <Text style={styles.templateText}>Süre ekle</Text>
              </Pressable>
            </View>
          ))}
        </View>
      ) : null}
    </View>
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
  root: { flex: 1 },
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
    paddingBottom: 40,
  },

  // Bölüm Grupları & Başlıkları
  sectionGroup: {
    gap: 10,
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
  sectionHint: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  sectionActionText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },

  pressed: { opacity: 0.85 },
  quick: { gap: 10 },
  addButton: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 28,
    backgroundColor: mobileTheme.colors.primary,
  },
  addText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.onPrimary },
  today: {
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  todayTitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, paddingTop: 2 },
  todayEmpty: { ...mobileTheme.type.body, color: mobileTheme.colors.textMuted, paddingVertical: 8 },
  todayRow: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: 10 },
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
  template: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: mobileTheme.touchTarget.min / 2,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  templateText: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep },

  // İkincil Alan Teaser Köprü Kartı
  analyticsBridgeCard: {
    padding: 16,
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 14,
  },
  bridgeHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  bridgeIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  bridgeTitleGroup: { flex: 1 },
  bridgeTitle: { ...mobileTheme.type.body, fontWeight: "700", color: mobileTheme.colors.text },
  bridgeSubtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, marginTop: 1 },

  bridgeMetricsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  bridgeMetricItem: { alignItems: "center", flex: 1 },
  bridgeMetricValue: { ...mobileTheme.type.body, fontWeight: "800", color: mobileTheme.colors.text },
  bridgeMetricLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  bridgeMetricDivider: { width: 1, height: 24, backgroundColor: mobileTheme.colors.border },

  bridgeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: 12,
  },
  bridgeButtonText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },

  // Detay Sheet İçeriği
  analyticsSheetContent: {
    gap: 16,
    paddingBottom: 32,
  },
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
