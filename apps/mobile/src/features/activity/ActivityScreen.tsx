import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, RefreshControl, Text, View } from "react-native";
import {
  addDaysToKey,
  formatDuration,
  formatTimeOfDay,
  fromDateKey,
  summarizeDayActivities,
  toDateKey,
  type DayActivity,
  type DayActivityModule,
  type PlanBlock,
} from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { getMutationError } from "@/components/ui/QueryState";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useDayActivities } from "@/features/activity/api";
import { moduleCatalog, type ModuleEntry } from "@/features/modules/moduleCatalog";
import { describeBlock } from "@/features/plan/BlockRow";
import { useDayPlan } from "@/features/plan/planStore";
import { mobileTheme, themedStyles } from "@/theme";

type ModuleMeta = { name: string; icon: ModuleEntry["icon"]; color: string; tint: string; entry?: ModuleEntry };

const extraModules: Partial<Record<DayActivityModule, Omit<ModuleMeta, "color" | "tint">>> = {
  tech: { name: "Teknoloji", icon: "code-slash-outline" },
  health: { name: "Sağlık", icon: "heart-outline" },
  other: { name: "Diğer", icon: "ellipse-outline" },
};

function metaFor(module: DayActivityModule): ModuleMeta {
  const entry = moduleCatalog.find(item => item.key === module);
  if (entry) return { name: entry.title, icon: entry.icon, color: entry.color, tint: entry.tint, entry };
  const extra = extraModules[module] ?? extraModules.other!;
  return { ...extra, color: mobileTheme.colors.primaryDeep, tint: mobileTheme.colors.primarySoft };
}

/**
 * Aktiviteler: seçili günde yapılanlar. Alan kayıtları (sınav, kitap, spor, dil, İslami…) saat sırasıyla,
 * altında o gün tamamlanan planlar. Gün okla değiştirilir; geleceğe gidilmez.
 */
export function ActivityScreen() {
  const todayKey = toDateKey(new Date());
  const [dateKey, setDateKey] = useState(todayKey);
  const activities = useDayActivities(dateKey);
  const plan = useDayPlan(dateKey);
  const summary = summarizeDayActivities(activities.data ?? []);
  const donePlans = (plan?.activities ?? []).filter(block => block.done);
  const isToday = dateKey === todayKey;
  const dayLabel = fromDateKey(dateKey).toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" });
  const isEmpty = activities.isSuccess && summary.items.length === 0 && donePlans.length === 0;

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
        title="Aktiviteler"
        subtitle={
          summary.items.length
            ? `${summary.items.length} kayıt · ${formatDuration(summary.totalMinutes)}${donePlans.length ? ` · ${donePlans.length} plan tamamlandı` : ""}`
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

      {summary.byModule.length > 1 ? (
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

      {summary.items.length ? (
        <Card>
          <SectionHeader title="Kayıtlar" />
          <View style={styles.list}>
            {summary.items.map(item => (
              <ActivityRow key={`${item.module}-${item.id}`} item={item} />
            ))}
          </View>
        </Card>
      ) : null}

      {donePlans.length ? (
        <Card>
          <SectionHeader title="Tamamlanan planlar" />
          <View style={styles.list}>
            {donePlans.map(block => (
              <DonePlanRow key={block.id} block={block} />
            ))}
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}

function ActivityRow({ item }: { item: DayActivity }) {
  const meta = metaFor(item.module);
  const time = formatTimeOfDay(item.occurredAt);
  const parts = [meta.name, item.durationMinutes > 0 ? formatDuration(item.durationMinutes) : "", item.detail ?? ""].filter(Boolean);
  const entry = meta.entry;
  const content = (
    <>
      <Text style={styles.time}>{time}</Text>
      <View style={[styles.icon, { backgroundColor: meta.tint }]}>
        <Ionicons name={meta.icon} size={20} color={meta.color} />
      </View>
      <View style={styles.copy}>
        <Text numberOfLines={1} style={styles.title}>
          {item.title}
        </Text>
        <Text numberOfLines={1} style={styles.meta}>
          {parts.join(" · ")}
        </Text>
      </View>
      {entry ? <Ionicons name="chevron-forward" size={18} color={mobileTheme.colors.textMuted} /> : null}
    </>
  );
  if (!entry) return <View style={styles.row}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${time} ${item.title}, ${parts.join(", ")}`}
      accessibilityHint={`${meta.name} ekranını aç`}
      onPress={() => router.push(entry.route)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

function DonePlanRow({ block }: { block: PlanBlock }) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`Tamamlandı: ${block.title}, ${describeBlock(block)}`}>
      <Text style={styles.time}>{block.start ?? ""}</Text>
      <View style={[styles.icon, styles.doneIcon]}>
        <Ionicons name="checkmark" size={20} color={mobileTheme.colors.onPrimary} />
      </View>
      <View style={styles.copy}>
        <Text numberOfLines={1} style={styles.title}>
          {block.title}
        </Text>
        <Text numberOfLines={1} style={styles.meta}>
          {describeBlock(block)}
        </Text>
      </View>
    </View>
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
  list: { gap: 4 },
  row: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 6 },
  pressed: { opacity: 0.7 },
  time: {
    width: 44,
    ...mobileTheme.type.label,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  icon: { width: 40, height: 40, alignItems: "center", justifyContent: "center", borderRadius: mobileTheme.radius.md },
  doneIcon: { backgroundColor: mobileTheme.colors.success },
  copy: { flex: 1, gap: 2 },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  meta: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));
