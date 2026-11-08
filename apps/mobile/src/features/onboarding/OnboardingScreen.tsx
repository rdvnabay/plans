import { useEffect, useState } from "react";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import type { ModuleKey } from "@/features/modules";
import { moduleCatalog } from "@/features/modules";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { FocusStep, GoalStep } from "@/features/onboarding/OnboardingStepContent";
import { useCreateOnboardingGoal } from "@/features/onboarding/api";
import { useOnboarding } from "@/state/Onboarding";
import { mobileTheme, themedStyles } from "@/theme";

const stepTitles = ["Neye odaklanmak istiyorsun?", "İlk hedefini belirle"];

export function OnboardingScreen() {
  const onboarding = useOnboarding();
  const [step, setStep] = useState(0);
  const [targetMinutes, setTargetMinutes] = useState(60);
  const [goalTitle, setGoalTitle] = useState("Haftalık hedef");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const createGoalMutation = useCreateOnboardingGoal();
  const moduleKey: ModuleKey = onboarding.moduleKey ?? "exams";

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(`Adım ${step + 1} / 2. ${stepTitles[step]}`);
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

  const next = () => {
    setError(null);
    setStep(current => current + 1);
  };

  const skip = () => {
    setError(null);
    if (step < 1) setStep(current => current + 1);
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
        eyebrow={`Başlangıç · ${step + 1}/2`}
        title={stepTitles[step]}
        subtitle="İstediğin adımı atlayabilirsin."
      />
      <View
        accessibilityRole="progressbar"
        accessibilityLabel={`Başlangıç adımı ${step + 1} / 2`}
        style={styles.progressTrack}
      >
        <View style={[styles.progressFill, { width: `${((step + 1) / 2) * 100}%` }]} />
      </View>
      {step === 0 ? <FocusStep moduleKey={moduleKey} onSelect={onboarding.setModuleKey} /> : null}
      {step === 1 ? (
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
        {step === 1 ? (
          <Button label="Hedefi oluştur" onPress={() => void createGoal()} loading={saving} />
        ) : (
          <Button label="Devam et" onPress={next} />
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
