import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { PrayerTrackingDayDto } from "@personalhub/api-client";
import { addDaysToKey, fromDateKey, QURAN_TOTAL_PAGES, toDateKey } from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { getMutationError } from "@/components/ui/QueryState";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { WeekBars } from "@/components/WeekBars";
import {
  countDone,
  emptyPrayerDay,
  fardKeys,
  prayers,
  usePrayerMonth,
  useSavePrayerDay,
  type PrayerKey,
} from "@/features/islam/api";
import { prayerWeek, prayerWeekSummary, weekStartOf, weekTitle } from "@/features/islam/prayerStats";
import { useQuranProgress } from "@/features/islam/quranApi";
import { QuranSection } from "@/features/islam/QuranSection";
import { PrayerDayZenSection } from "@/features/islam/PrayerDayZenSection";
import {
  IslamDailyAyahCard,
  IslamDailyPrayersRingCard,
  IslamDailyQuranGoalCard,
  IslamEsmaDuaCard,
  IslamHijriCalendarCard,
  IslamPrayerCountdownCard,
  IslamPrayerOverviewCard,
  IslamPrayerStreakCard,
  IslamQadaTrackerCard,
  IslamQuranJuzProgressCard,
  IslamStatTilesCard,
  IslamTasbihCounterCard,
} from "@/features/islam/widgets";
import { formatDayTitle } from "@/features/modules";
import { mobileTheme, themedStyles } from "@/theme";

const tabs = [
  { value: "prayer", label: "Namaz" },
  { value: "quran", label: "Kur’an" },
  { value: "dhikr", label: "Zikir" },
  { value: "spiritual", label: "Maneviyat" },
] as const;

type Tab = (typeof tabs)[number]["value"];

const monthOf = (dateKey: string) => {
  const date = fromDateKey(dateKey);
  return new Date(date.getFullYear(), date.getMonth(), 1, 12);
};

/** Bir günün kaydı (yoksa boş gün); API tarihi "YYYY-AA-GGT…" döndürebilir. */
function dayRecord(days: readonly PrayerTrackingDayDto[] | undefined, dateKey: string) {
  const stored = days?.find(item => item.date.slice(0, 10) === dateKey);
  return stored ? { ...emptyPrayerDay(dateKey), ...stored, date: dateKey } : emptyPrayerDay(dateKey);
}

/**
 * İslami gelişim: üstte bugünün beş vakti (tek dokunuşla farz işareti) ve hatim özeti;
 * altta Namaz (haftalık takip + gün ayrıntısı) ve Kur'an (hatim) sekmeleri.
 */
export function IslamScreen() {
  const [tab, setTab] = useState<Tab>("prayer");
  return (
    <Screen>
      <View style={styles.header}>
        <IconButton
          icon="arrow-back"
          label="Geri"
          variant="plain"
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
        />
        <Text accessibilityRole="header" style={styles.title}>
          İslami gelişim
        </Text>
      </View>
      <IslamPrayerCountdownCard />
      <TodayCard onOpenQuran={() => setTab("quran")} />
      <SegmentedControl options={tabs} value={tab} onChange={setTab} />
      {tab === "prayer" && (
        <>
          <IslamPrayerOverviewCard />
          <IslamStatTilesCard />
          <IslamDailyPrayersRingCard />
          <IslamPrayerStreakCard />
          <PrayerWeekSection />
        </>
      )}
      {tab === "quran" && (
        <>
          <IslamDailyQuranGoalCard />
          <IslamQuranJuzProgressCard />
          <QuranSection />
        </>
      )}
      {tab === "dhikr" && (
        <>
          <IslamTasbihCounterCard />
          <IslamQadaTrackerCard />
        </>
      )}
      {tab === "spiritual" && (
        <>
          <IslamDailyAyahCard />
          <IslamEsmaDuaCard />
          <IslamHijriCalendarCard />
        </>
      )}
    </Screen>
  );
}

/** Bugünün beş vakti: daireye dokununca o vaktin farzı işaretlenir/kaldırılır. Altında hatim özeti. */
function TodayCard({ onOpenQuran }: { onOpenQuran: () => void }) {
  const todayKey = toDateKey(new Date());
  const month = monthOf(todayKey);
  const days = usePrayerMonth(month);
  const save = useSavePrayerDay(month);
  const quran = useQuranProgress();
  const today = dayRecord(days.data, todayKey);
  const fard = countDone(today, fardKeys);
  const percent = quran.data ? Math.round((quran.data.lastPage / QURAN_TOTAL_PAGES) * 100) : null;

  return (
    <View style={styles.hero}>
      <View style={styles.heroTop}>
        <Text style={styles.heroEyebrow}>Bugün</Text>
        <Text style={styles.heroCount}>{days.data ? `${fard}/5 farz` : "…"}</Text>
      </View>
      <View style={styles.vakits}>
        {prayers.map((prayer, index) => {
          const key = fardKeys[index]!;
          const done = today[key];
          return (
            <Pressable
              key={prayer.title}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done, disabled: !days.data }}
              accessibilityLabel={`${prayer.title} farzı`}
              disabled={!days.data}
              onPress={() => save.mutate({ ...today, [key]: !done })}
              style={styles.vakit}
            >
              <View style={[styles.vakitCircle, done && styles.vakitDone]}>
                {done ? <Ionicons name="checkmark" size={24} color={mobileTheme.colors.onAccent} /> : null}
              </View>
              <Text style={[styles.vakitLabel, done && styles.vakitLabelDone]}>{prayer.title}</Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Kur’an sekmesini aç"
        onPress={onOpenQuran}
        style={styles.heroFooter}
      >
        <Ionicons name="book-outline" size={18} color={mobileTheme.colors.accentSoft} />
        <Text style={styles.heroText}>
          {quran.data
            ? quran.data.currentJuzNumber > 0
              ? `Hatim %${percent} · ${quran.data.currentJuzNumber}. cüz · ${quran.data.lastPage}. sayfa`
              : "Kur’an hatmine başla"
            : "Hatim bilgisi yükleniyor…"}
        </Text>
        <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.accentSoft} />
      </Pressable>
      {save.isError ? (
        <Text style={styles.heroText}>{getMutationError(save.error, "Kaydedilemedi; işaret geri alındı.")}</Text>
      ) : null}
    </View>
  );
}

/** Haftalık namaz takibi: sütunlar kılınan farzı (0–5) gösterir; güne dokununca altında o günün tüm namazları. */
function PrayerWeekSection() {
  const todayKey = toDateKey(new Date());
  const thisWeek = weekStartOf(todayKey);
  const [weekStart, setWeekStart] = useState(thisWeek);
  const [selected, setSelected] = useState(todayKey);
  const startMonth = usePrayerMonth(monthOf(weekStart));
  const endMonth = usePrayerMonth(monthOf(addDaysToKey(weekStart, 6)));
  const save = useSavePrayerDay(monthOf(selected));
  const records = [...(startMonth.data ?? []), ...(startMonth.data === endMonth.data ? [] : (endMonth.data ?? []))];
  const week = prayerWeek(weekStart, records, todayKey);
  const summary = prayerWeekSummary(week);
  const day = dayRecord(records, selected);
  const toggle = (key: PrayerKey) => save.mutate({ ...day, [key]: !day[key] });
  // Haftanın kayıtları gelmeden işaretlenirse gün boş kayıtla ezilir; gelecek güne de namaz işaretlenmez.
  const canEdit = startMonth.data !== undefined && endMonth.data !== undefined && selected <= todayKey;
  const failedMonth = [startMonth, endMonth].find(month => month.isError && !month.data);

  const goToWeek = (offset: number) => {
    const next = addDaysToKey(weekStart, offset * 7);
    setWeekStart(next);
    setSelected(next === thisWeek ? todayKey : next);
  };

  return (
    <Card>
      <View style={styles.nav}>
        <IconButton icon="chevron-back" label="Önceki hafta" variant="plain" onPress={() => goToWeek(-1)} />
        <View style={styles.navCopy}>
          <Text style={styles.navTitle}>{weekTitle(weekStart, todayKey)}</Text>
          <Text style={styles.muted}>
            {failedMonth
              ? "Namaz kayıtları alınamadı"
              : !canEdit && selected <= todayKey
                ? "Yükleniyor…"
                : `${summary.fard}/${summary.possible} farz · ${summary.fullDays} gün beş vakit tam`}
          </Text>
        </View>
        <IconButton
          icon="chevron-forward"
          label="Sonraki hafta"
          variant="plain"
          disabled={weekStart >= thisWeek}
          onPress={() => goToWeek(1)}
        />
      </View>

      <WeekBars
        days={week.map(item => ({
          key: item.key,
          label: item.label,
          value: item.fard,
          reached: item.fard === fardKeys.length,
          isFuture: item.isFuture,
          accessibilityLabel: `${item.name}: beş vakitten ${item.fard} farz${item.total > item.fard ? `, ${item.total - item.fard} sünnet` : ""}`,
        }))}
        maximum={fardKeys.length}
        selected={selected}
        onSelect={setSelected}
      />

      <View style={styles.dayHeader}>
        <Text style={styles.dayTitle}>{selected === todayKey ? "Bugün" : formatDayTitle(selected)}</Text>
        <Text style={styles.muted}>{countDone(day, fardKeys)}/5 farz</Text>
      </View>
      <PrayerDayZenSection day={day} canEdit={canEdit} onToggle={toggle} />
      {save.isError ? (
        <StatusMessage
          status={{ tone: "error", text: getMutationError(save.error, "Kayıt kaydedilemedi; işaret geri alındı.") }}
        />
      ) : null}
      {failedMonth ? (
        <>
          <StatusMessage
            status={{
              tone: "error",
              text: getMutationError(
                failedMonth.error,
                "Namaz kayıtları alınamadı; bağlantını kontrol edip yeniden dene."
              ),
            }}
          />
          <Button
            label="Yeniden dene"
            variant="secondary"
            loading={startMonth.isFetching || endMonth.isFetching}
            onPress={() => {
              void startMonth.refetch();
              void endMonth.refetch();
            }}
          />
        </>
      ) : null}
    </Card>
  );
}

const styles = themedStyles(() => ({
  header: { flexDirection: "row", alignItems: "center", gap: 4, marginLeft: -12, marginBottom: -8 },
  title: { flex: 1, ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  hero: { gap: 14, padding: 16, borderRadius: mobileTheme.radius.lg, backgroundColor: mobileTheme.colors.primaryDeep },
  heroTop: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" },
  heroEyebrow: { ...mobileTheme.type.label, color: mobileTheme.colors.accentSoft },
  heroCount: { ...mobileTheme.type.heading, color: mobileTheme.colors.onPrimary, fontVariant: ["tabular-nums"] },
  vakits: { flexDirection: "row", justifyContent: "space-between" },
  vakit: { flex: 1, alignItems: "center", gap: 6, minHeight: mobileTheme.touchTarget.min },
  vakitCircle: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
    borderWidth: 2,
    borderColor: mobileTheme.colors.accentSoft,
  },
  vakitDone: { borderColor: mobileTheme.colors.accent, backgroundColor: mobileTheme.colors.accent },
  vakitLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.accentSoft },
  vakitLabelDone: { color: mobileTheme.colors.onPrimary, fontWeight: "700" },
  heroFooter: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.accentSoft,
  },
  heroText: { flex: 1, ...mobileTheme.type.label, color: mobileTheme.colors.accentSoft },
  nav: { flexDirection: "row", alignItems: "center", marginHorizontal: -8, marginTop: -4 },
  navCopy: { flex: 1, alignItems: "center", gap: 2 },
  navTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  dayHeader: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12, paddingTop: 4 },
  dayTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, textTransform: "capitalize" },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));
