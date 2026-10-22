import { useEffect, useState } from "react";
import { router } from "expo-router";
import { Text, View } from "react-native";
import { addDaysToKey, getWeekDateKeys, toDateKey } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Screen } from "@/components/Screen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import {
  useNotificationPreferences,
  useUpdateNotificationPreferences,
} from "@/features/notifications/notificationPreferences";
import { ensureDayPlanLoaded, useDayPlans } from "@/features/plan/planStore";
import { mobileTheme, themedStyles } from "@/theme";
import { GoalsStep } from "./GoalsStep";
import { NextWeekStep } from "./NextWeekStep";
import { PreviousWeekStep } from "./PreviousWeekStep";

const STEP_COUNT = 3;

export function WeeklyReviewScreen() {
  const todayKey = toDateKey(new Date());
  const thisWeek = getWeekDateKeys(todayKey);
  const previousWeek = getWeekDateKeys(addDaysToKey(thisWeek[0], -7));
  const nextWeek = getWeekDateKeys(addDaysToKey(thisWeek[0], 7));
  const planKeys = [...previousWeek, ...nextWeek];
  const planKeysKey = planKeys.join("|");
  const plans = useDayPlans(planKeys);
  const [loadedPlanKeys, setLoadedPlanKeys] = useState<string | null>(null);
  const plansReady = loadedPlanKeys === planKeysKey;
  const [step, setStep] = useState(0);
  const preferences = useNotificationPreferences();
  const updatePreferences = useUpdateNotificationPreferences();
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.all(planKeysKey.split("|").map(key => ensureDayPlanLoaded(key))).finally(() => {
      if (active) setLoadedPlanKeys(planKeysKey);
    });
    return () => {
      active = false;
    };
  }, [planKeysKey]);

  const dismiss = async () => {
    const current = preferences.data;
    if (!current || updatePreferences.isPending) return;
    setSaveError(false);
    try {
      await updatePreferences.mutateAsync({
        ...current,
        weeklyReview: { ...current.weeklyReview, dismissedWeekStart: thisWeek[0] },
      });
      if (router.canGoBack()) router.back();
      else router.replace("/");
    } catch {
      setSaveError(true);
    }
  };

  return (
    <Screen>
      <ScreenHeader eyebrow="Pazartesi–Pazar" title="Haftalık gözden geçirme" showBack />
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={`${STEP_COUNT} adımdan ${step + 1}.`}
        accessibilityValue={{ min: 1, max: STEP_COUNT, now: step + 1 }}
        style={styles.progressTrack}
      >
        <View style={[styles.progressFill, { width: `${((step + 1) / STEP_COUNT) * 100}%` }]} />
      </View>
      {!plansReady ? <Text style={styles.muted}>Planların yükleniyor…</Text> : null}
      {plansReady && step === 0 ? <PreviousWeekStep dateKeys={previousWeek} plans={plans} /> : null}
      {plansReady && step === 1 ? <NextWeekStep dateKeys={nextWeek} plans={plans} /> : null}
      {step === 2 ? <GoalsStep /> : null}
      {saveError ? <Text style={styles.error}>Kaydedilemedi. Yeniden dene.</Text> : null}
      <View style={styles.actions}>
        {step > 0 ? <Button label="Geri" variant="secondary" onPress={() => setStep(value => value - 1)} /> : null}
        {step < STEP_COUNT - 1 ? (
          <Button label="Devam" onPress={() => setStep(value => value + 1)} disabled={!plansReady} />
        ) : (
          <Button
            label="Gözden geçirmeyi bitir"
            onPress={() => void dismiss()}
            disabled={!preferences.data || updatePreferences.isPending}
          />
        )}
      </View>
      <Button
        label="Şimdi değil"
        variant="secondary"
        onPress={() => void dismiss()}
        disabled={!preferences.data || updatePreferences.isPending}
      />
    </Screen>
  );
}

const styles = themedStyles(() => ({
  progressTrack: {
    height: 6,
    borderRadius: mobileTheme.radius.full,
    overflow: "hidden",
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  progressFill: { height: "100%", backgroundColor: mobileTheme.colors.primary },
  actions: { flexDirection: "row", gap: 8, marginTop: 8 },
  muted: { ...mobileTheme.type.label, color: mobileTheme.colors.textMuted },
  error: { ...mobileTheme.type.label, color: mobileTheme.colors.danger },
}));
