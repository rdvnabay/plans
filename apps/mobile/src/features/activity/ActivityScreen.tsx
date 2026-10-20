import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { RefreshControl, Text, View } from "react-native";
import {
  addDaysToKey,
  buildDayFeed,
  formatDuration,
  fromDateKey,
  logicalDayKey,
  logicalMinutesOfDay,
  summarizeDayActivities,
} from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/ui/Card";
import { Chip, SegmentedControl } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { getMutationError } from "@/components/ui/QueryState";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { metaFor } from "@/features/activity/ActivityRow";
import { DayRitualSummary } from "@/features/activity/DayRitualSummary";
import { useDayActivities } from "@/features/activity/api";
import { ModuleActivityList } from "@/features/activity/ModuleActivityList";
import { useDayPlan } from "@/features/plan/planStore";
import { DayFeed } from "@/features/today/DayFeed";
import { mobileTheme, themedStyles } from "@/theme";

/**
 * Aktiviteler: seçili günün akışı. Planlar ve alan kayıtları (sınav, kitap, spor, dil, İslami…) saat sırasıyla;
 * planı karşılayan kayıtlar planın altında, plansızlar "Ekstra". "Alanlara göre" görünümü kayıtları alan alan
 * listeler (spor branşa göre gruplanır). Gün okla değiştirilir; geleceğe gidilmez.
 */
type ActivityView = "feed" | "modules";

const views: readonly { value: ActivityView; label: string }[] = [
  { value: "feed", label: "Akış" },
  { value: "modules", label: "Alanlara göre" },
];

export function ActivityScreen() {
  const todayKey = logicalDayKey(new Date());
  const [dateKey, setDateKey] = useState(todayKey);
  const [view, setView] = useState<ActivityView>("feed");
  const activities = useDayActivities(dateKey);
  const plan = useDayPlan(dateKey);
  const summary = summarizeDayActivities(activities.data ?? []);
  const isToday = dateKey === todayKey;
  const blocks = plan?.activities ?? [];
  // Geçmiş günde biten her plan değerlendirilmiş sayılır.
  const feed = buildDayFeed(blocks, activities.data ?? [], isToday ? logicalMinutesOfDay(new Date()) : 24 * 60);
  const dayLabel = fromDateKey(dateKey).toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" });
  const isEmpty = activities.isSuccess && summary.items.length === 0 && blocks.length === 0;

  return (
    <Screen
      refreshControl={
        <RefreshControl
          refreshing={activities.isRefetching}
          onRefresh={() => void activities.refetch()}
          tintColor={mobileTheme.colors.primary}
        />
      }
    >
      <ScreenHeader
        eyebrow={isToday ? "Bugün" : dayLabel}
        title="Günlük"
        subtitle={
          summary.items.length
            ? `${summary.items.length} kayıt · ${formatDuration(summary.totalMinutes)}${blocks.length ? ` · ${feed.summary.completedPlans}/${blocks.length} plan` : ""}`
            : "Gün içinde yaptıkların burada sıralanır."
        }
      />

      <View style={styles.dayNav}>
        <IconButton icon="chevron-back" label="Önceki gün" onPress={() => setDateKey(key => addDaysToKey(key, -1))} />
        <Text accessibilityRole="header" style={styles.dayTitle}>
          {dayLabel}
        </Text>
        <IconButton
          icon="chevron-forward"
          label="Sonraki gün"
          disabled={isToday}
          onPress={() => setDateKey(key => (key < todayKey ? addDaysToKey(key, 1) : key))}
        />
      </View>
      {!isToday ? (
        <View style={styles.todayChip}>
          <Chip label="Bugüne dön" icon="today-outline" onPress={() => setDateKey(todayKey)} />
        </View>
      ) : null}

      <DayRitualSummary rituals={plan?.rituals} />

      {summary.items.length || blocks.length ? (
        <SegmentedControl options={views} value={view} onChange={setView} />
      ) : null}

      {view === "feed" && summary.byModule.length > 1 ? (
        <View style={styles.totals}>
          {summary.byModule.map(total => {
            const meta = metaFor(total.module);
            return (
              <View key={total.module} style={[styles.totalPill, { backgroundColor: meta.tint }]}>
                <Ionicons name={meta.icon} size={16} color={meta.color} />
                <Text style={styles.totalText}>
                  {meta.name} · {formatDuration(total.minutes)}
                </Text>
              </View>
            );
          })}
        </View>
      ) : null}

      {activities.isPending ? <Text style={styles.muted}>Aktiviteler yükleniyor…</Text> : null}
      {activities.isError ? (
        <EmptyState
          icon="cloud-offline-outline"
          title="Kayıtlar alınamadı"
          message={getMutationError(activities.error, "Bağlantını kontrol edip yeniden dene.")}
          actionLabel="Yeniden dene"
          onAction={() => void activities.refetch()}
        />
      ) : null}

      {isEmpty ? (
        <EmptyState
          icon="footsteps-outline"
          title={isToday ? "Bugün henüz kayıt yok" : "Bu gün kayıt yok"}
          message="Alanlardan bir çalışma, okuma ya da antrenman kaydettiğinde burada görünür."
          actionLabel="Alanlara git"
          onAction={() => router.push("/areas")}
        />
      ) : null}

      {view === "feed" && (summary.items.length || blocks.length) ? (
        <Card>
          <SectionHeader title="Gün akışı" />
          <DayFeed feed={feed} />
        </Card>
      ) : null}

      {view === "modules" && summary.items.length ? <ModuleActivityList summary={summary} /> : null}
      {view === "modules" && activities.isSuccess && !summary.items.length && blocks.length ? (
        <Text style={styles.muted}>Bu gün henüz alan kaydı yok; planlar Akış görünümünde.</Text>
      ) : null}
    </Screen>
  );
}

const styles = themedStyles(() => ({
  dayNav: { flexDirection: "row", alignItems: "center", gap: 8 },
  dayTitle: {
    flex: 1,
    textAlign: "center",
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    textTransform: "capitalize",
  },
  todayChip: { alignItems: "center", marginTop: -8 },
  totals: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  totalPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
  },
  totalText: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));
