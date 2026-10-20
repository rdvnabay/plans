import { useCallback, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import type { SportSessionDto, SportsSummaryDto } from "@personalhub/api-client";
import { formatDuration, formatDurationCompact, fromDateKey, toDateKey } from "@personalhub/shared";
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
import { statsPeriods, type StatsPeriod } from "@/features/modules/shared";
import {
  useDeleteSportSession,
  useSportsAnalytics,
  useUpdateSportSession,
  useSportsPreferences,
  useSportsSummary,
  useUpdateSportsPreferences,
} from "@/features/sports/api";
import { iconFor } from "@/features/sports/branches";
import { SportLogForm } from "@/features/sports/SportLogForm";
import { SportRepeatForm } from "@/features/sports/SportRepeatForm";
import {
  currentWeek,
  dayTotalsByBranch,
  DEFAULT_WEEKLY_MINUTES,
  formatKm,
  type QuickTemplate,
} from "@/features/sports/sportsStats";
import { SportsProgram } from "@/features/sports/SportsProgram";
import { SportsWeek } from "@/features/sports/SportsWeek";
import { mobileTheme, themedStyles } from "@/theme";

const tabs = [
  { value: "week", label: "Haftalık" },
  { value: "stats", label: "İstatistik" },
] as const;

type Tab = (typeof tabs)[number]["value"];

/**
 * Kayıt paneli: boş form, programdan gelen şablonla dolu form ya da bugünkü kaydı güncelleyen "Süre ekle"
 * (`repeat`: o branşın bugünkü son kaydı).
 */
type LogPanel = { template?: QuickTemplate; dateKey?: string; repeat?: SportSessionDto } | null;

/**
 * Spor: önce bu haftanın hedefe göre durumu (tek kart), sonra tek dokunuşla kayıt / tekrar,
 * altında haftalık takip (güne dokununca o günün antrenmanları) ve istatistik.
 */
export function SportsScreen() {
  const summary = useSportsSummary();
  const removeSession = useDeleteSportSession();
  const updateSession = useUpdateSportSession();
  const preferences = useSportsPreferences();
  const weeklyGoal = preferences.data?.weeklyMinutesGoal ?? DEFAULT_WEEKLY_MINUTES;
  const [tab, setTab] = useState<Tab>("week");
  const [logPanel, setLogPanel] = useState<LogPanel>(null);
  const [goalOpen, setGoalOpen] = useState(false);
  const [programOpen, setProgramOpen] = useState(false);
  const [toast, setToast] = useState<UndoToastState>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  return (
    <View style={styles.root}>
      <Screen>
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
          {data => (
            <>
              <WeekHero summary={data} onEditGoal={() => setGoalOpen(true)} />
              <QuickActions
                sessions={data.recentSessions}
                onLog={() => setLogPanel({})}
                onRepeat={session => setLogPanel({ repeat: session })}
              />
              <SegmentedControl options={tabs} value={tab} onChange={setTab} />
              {tab === "week" ? (
                <SportsWeek
                  weeklyGoal={weeklyGoal}
                  plans={preferences.data?.plans ?? []}
                  onAdd={() => setLogPanel({})}
                  onLogPlanned={(template, dateKey) => setLogPanel({ template, dateKey })}
                  onEditProgram={() => setProgramOpen(true)}
                />
              ) : (
                <StatsSection summary={data} />
              )}
            </>
          )}
        </QueryState>
      </Screen>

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
      <Sheet visible={programOpen} title="Haftalık program" onClose={() => setProgramOpen(false)}>
        {programOpen ? <SportsProgram onDone={() => setProgramOpen(false)} /> : null}
      </Sheet>
      <Sheet visible={goalOpen} title="Haftalık hareket hedefi" onClose={() => setGoalOpen(false)}>
        {goalOpen ? <WeeklyGoalForm onDone={() => setGoalOpen(false)} /> : null}
      </Sheet>
      <UndoToast toast={toast} onDismiss={dismissToast} />
    </View>
  );
}

/** Bu hafta (Pzt–Paz): hedefe göre dakika, gün gün sütunlar, seri. Dokununca hedef düzenlenir. */
function WeekHero({ summary, onEditGoal }: { summary: SportsSummaryDto; onEditGoal: () => void }) {
  const preferences = useSportsPreferences();
  const goal = preferences.data?.weeklyMinutesGoal ?? DEFAULT_WEEKLY_MINUTES;
  const todayKey = toDateKey(new Date());
  const days = currentWeek(summary.recentActivityHeatmap, todayKey);
  const minutes = summary.currentWeekMinutes;
  const activeDays = days.filter(day => day.minutes > 0).length;
  const remaining = Math.max(0, goal - minutes);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Bu hafta ${minutes} dakika, hedef ${goal} dakika. ${remaining ? `${remaining} dakika kaldı` : "Hedefe ulaştın"}. ${activeDays} aktif gün.`}
      accessibilityHint="Haftalık hedefi düzenle"
      onPress={onEditGoal}
      style={({ pressed }) => [styles.hero, pressed && styles.pressed]}
    >
      {/* Gün gün ayrıntı aşağıdaki haftalık görünümde; burada yalnız haftanın hedefe göre özeti. */}
      <View style={styles.heroTop}>
        <View style={styles.heroCopy}>
          <Text style={styles.heroEyebrow}>Bu hafta</Text>
          <Text style={styles.heroValue}>
            {minutes}
            <Text style={styles.heroGoal}> / {goal} dk</Text>
          </Text>
        </View>
        <Text style={styles.heroText}>
          {remaining ? `Hedefe ${formatDuration(remaining)} kaldı` : "Haftalık hedefine ulaştın"}
        </Text>
      </View>
      <ProgressBar
        value={minutes / goal}
        color={mobileTheme.colors.accent}
        trackColor={mobileTheme.colors.textSecondary}
        label={`Haftalık hedefe ilerleme yüzde ${Math.round((minutes / goal) * 100)}`}
      />
      <View style={styles.heroFooter}>
        <Text style={styles.heroText}>{activeDays} aktif gün</Text>
        {summary.streakDays > 0 ? (
          <View style={styles.streak}>
            <Ionicons name="flame" size={16} color={mobileTheme.colors.accent} />
            <Text style={styles.heroStrong}>{summary.streakDays} gün seri</Text>
          </View>
        ) : null}
        <Ionicons name="create-outline" size={16} color={mobileTheme.colors.accentSoft} />
      </View>
    </Pressable>
  );
}

/**
 * "Antrenman ekle" ve altında yalnız bugün yapılanlar (branş başına toplam). Bölüm gün dönünce kaybolmasın diye
 * bugün kayıt yokken de boş haliyle görünür; hiç kaydı olmayan yeni kullanıcıda gizlidir.
 * "Süre ekle" yalnız o branşı açar ve yeni kayıt yerine o branşın bugünkü son kaydını günceller.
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

/** Dönem (hafta/ay/yıl) özeti, hareket süresi grafiği, branş dağılımı ve kişisel rekorlar. */
function StatsSection({ summary }: { summary: SportsSummaryDto }) {
  const [period, setPeriod] = useState<StatsPeriod>("weekly");
  const analytics = useSportsAnalytics(period, true);
  return (
    <>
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
      {summary.personalRecords.length ? (
        <Card>
          <SectionHeader title="Kişisel rekorlar" />
          {summary.personalRecords.map(item => (
            <View key={item.id} style={styles.recordRow}>
              <View style={styles.iconTile}>
                <Ionicons name="trophy-outline" size={20} color={mobileTheme.colors.primaryDeep} />
              </View>
              <View style={styles.sessionCopy}>
                <Text style={styles.sessionTitle}>{item.title}</Text>
                <Text style={styles.muted}>
                  {item.branch} ·{" "}
                  {fromDateKey(item.achievedAt.slice(0, 10)).toLocaleDateString("tr-TR", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </Text>
              </View>
              <Text style={styles.sessionValue}>
                {item.value.toLocaleString("tr-TR", { maximumFractionDigits: 2 })} {item.unit}
              </Text>
            </View>
          ))}
        </Card>
      ) : null}
    </>
  );
}

function Kpi({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View style={styles.kpi} accessible accessibilityLabel={`${label}: ${value}`}>
      <Ionicons name={icon} size={18} color={mobileTheme.colors.textSecondary} />
      <Text numberOfLines={1} adjustsFontSizeToFit style={styles.kpiValue}>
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
  header: { flexDirection: "row", alignItems: "center", gap: 4, marginLeft: -12, marginBottom: -8 },
  title: { flex: 1, ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  pressed: { opacity: 0.85 },
  hero: { gap: 12, padding: 16, borderRadius: mobileTheme.radius.lg, backgroundColor: mobileTheme.colors.primaryDeep },
  heroTop: { flexDirection: "row", alignItems: "flex-end", gap: 16 },
  heroCopy: { flex: 1, gap: 2 },
  heroEyebrow: { ...mobileTheme.type.label, color: mobileTheme.colors.accentSoft },
  heroValue: {
    fontSize: 40,
    lineHeight: 46,
    fontWeight: "800",
    color: mobileTheme.colors.onPrimary,
    fontVariant: ["tabular-nums"],
    letterSpacing: -1,
  },
  heroGoal: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.accentSoft },
  heroText: { ...mobileTheme.type.label, color: mobileTheme.colors.accentSoft },
  heroStrong: { ...mobileTheme.type.label, color: mobileTheme.colors.onPrimary },
  heroFooter: { flexDirection: "row", alignItems: "center", gap: 12 },
  streak: { flex: 1, flexDirection: "row", alignItems: "center", gap: 4 },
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
  iconTile: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  sessionCopy: { flex: 1, gap: 2 },
  sessionTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  sessionValue: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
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
  recordRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 4 },
  value: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  goalForm: { gap: 14 },
}));
