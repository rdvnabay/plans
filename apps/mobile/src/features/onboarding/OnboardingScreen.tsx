import { useEffect, useState } from "react";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { formatClock, logicalDayKey } from "@personalhub/shared";
import type { ModuleKey } from "@/features/modules";
import { moduleCatalog } from "@/features/modules";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { DayRangeStep, FocusStep, GoalStep } from "@/features/onboarding/OnboardingStepContent";
import { useCreateOnboardingGoal } from "@/features/onboarding/api";
import { planActions, useDayPlan } from "@/features/plan";
import { useOnboarding } from "@/state/Onboarding";
import { mobileTheme, themedStyles } from "@/theme";

const stepTitles = ["Neye odaklanmak istiyorsun?", "Gününü nasıl başlatıp bitiriyorsun?", "İlk hedefini belirle"];

export function OnboardingScreen() {
  const onboarding = useOnboarding();
  const [step, setStep] = useState(0);
  const [wake, setWake] = useState(7 * 60);
  const [sleep, setSleep] = useState(23 * 60);
  const [targetMinutes, setTargetMinutes] = useState(60);
  const [goalTitle, setGoalTitle] = useState("Haftalık hedef");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const createGoalMutation = useCreateOnboardingGoal();
  const moduleKey: ModuleKey = onboarding.moduleKey ?? "exams";
  const todayKey = logicalDayKey(new Date());
  const plan = useDayPlan(todayKey);

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(`Adım ${step + 1} / 3. ${stepTitles[step]}`);
  }, [step]);

  const finish = async () => {
    setSaving(true);
    setError(null);
    try {
      await onboarding.complete();
      router.replace("/(tabs)");
    } catch {
      setError("Başlangıç ayarların kaydedilemedi. Yeniden dene.");
    } finally {
      setSaving(false);
    }
  };

  const next = async () => {
    setError(null);
    if (step === 1) {
      const dateKey = logicalDayKey(new Date());
      if (wake >= sleep) {
        setError("Yatma saati uyanma saatinden sonra olmalı.");
        return;
      }
      try {
        await planActions.setDayRange(dateKey, formatClock(wake), formatClock(sleep));
      } catch {
        setError("Bugünün saat aralığı kaydedilemedi. Yeniden deneyebilir veya bu adımı atlayabilirsin.");
        return;
      }
    }
    setStep(current => current + 1);
  };

  const skip = () => {
    setError(null);
    if (step < 2) setStep(current => current + 1);
    else void finish();
  };

  const createGoal = async () => {
    const title = goalTitle.trim();
    if (!title) {
      setError("Hedefine kısa bir ad ver.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await createGoalMutation.mutateAsync({ moduleKey, title, periodType: "weekly", targetMinutes });
      await finish();
    } catch {
      setError("Hedefin kaydedilemedi. Bağlantını kontrol edip yeniden deneyebilir veya bu adımı atlayabilirsin.");
    } finally {
      setSaving(false);
    }
  };

  const selectedModule = moduleCatalog.find(entry => entry.key === moduleKey);
  return (
    <Screen>
      <ScreenHeader
        eyebrow={`Başlangıç · ${step + 1}/3`}
        title={stepTitles[step]}
        subtitle="İstediğin adımı atlayabilirsin."
      />
      <View
        accessibilityRole="progressbar"
        accessibilityLabel={`Başlangıç adımı ${step + 1} / 3`}
        style={styles.progressTrack}
      >
        <View style={[styles.progressFill, { width: `${((step + 1) / 3) * 100}%` }]} />
      </View>
      {step === 0 ? <FocusStep moduleKey={moduleKey} onSelect={onboarding.setModuleKey} /> : null}
      {step === 1 ? (
        <DayRangeStep wake={wake} sleep={sleep} onWakeChange={setWake} onSleepChange={setSleep} plan={plan} />
      ) : null}
      {step === 2 ? (
        <GoalStep
          moduleTitle={selectedModule?.title ?? "Seçtiğin alan"}
          title={goalTitle}
          targetMinutes={targetMinutes}
          onTitleChange={setGoalTitle}
          onTargetChange={setTargetMinutes}
        />
      ) : null}
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
      <View style={styles.actions}>
        {step > 0 ? (
          <Button
            label="Geri"
            variant="secondary"
            onPress={() => {
              setError(null);
              setStep(current => current - 1);
            }}
          />
        ) : null}
        {step === 2 ? (
          <Button label="Hedefi oluştur" onPress={() => void createGoal()} loading={saving} />
        ) : (
          <Button label="Devam et" onPress={() => void next()} />
        )}
        <Pressable accessibilityRole="button" onPress={skip} disabled={saving} style={styles.skip}>
          <Text style={styles.skipText}>Atla</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = themedStyles(() => ({
  progressTrack: {
    height: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  progressFill: { height: "100%", backgroundColor: mobileTheme.colors.primary },
  error: { ...mobileTheme.type.caption, color: mobileTheme.colors.danger },
  actions: { gap: 10, marginTop: "auto" },
  skip: { minHeight: mobileTheme.touchTarget.min, alignItems: "center", justifyContent: "center" },
  skipText: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
}));
