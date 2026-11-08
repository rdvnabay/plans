import { useState } from "react";
import { router } from "expo-router";
import { Text, View } from "react-native";
import type { PrayerTrackingDayDto } from "@personalhub/api-client";
import { addDaysToKey, fromDateKey, toDateKey } from "@personalhub/shared";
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
  usePrayerMonth,
  useSavePrayerDay,
  type PrayerKey,
} from "@/features/islam/api";
import { prayerWeek, prayerWeekSummary, weekStartOf, weekTitle } from "@/features/islam/prayerStats";
import { QuranSection } from "@/features/islam/QuranSection";
import { PrayerDayZenSection } from "@/features/islam/PrayerDayZenSection";
import {
  IslamDailyAyahCard,
  IslamDailyPrayersRingCard,
  IslamDailyQuranGoalCard,
  IslamEsmaDuaCard,
  IslamHijriCalendarCard,
  IslamPrayerCountdownCard,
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
 * İslami gelişim: üstte vakit geri sayımı ve günün 5 vakti eda kartı;
 * altta Namaz (haftalık takip + gün ayrıntısı) ve Kur'an sekmeleri.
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
      <IslamDailyPrayersRingCard />
      <SegmentedControl options={tabs} value={tab} onChange={setTab} />
      {tab === "prayer" && (
        <>
          <IslamStatTilesCard />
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
  nav: { flexDirection: "row", alignItems: "center", marginHorizontal: -8, marginTop: -4 },
  navCopy: { flex: 1, alignItems: "center", gap: 2 },
  navTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  dayHeader: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12, paddingTop: 4 },
  dayTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, textTransform: "capitalize" },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));
