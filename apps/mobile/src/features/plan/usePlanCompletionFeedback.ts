import { useCallback } from "react";
import * as Haptics from "expo-haptics";
import { useMobilePreferences } from "@/state/MobilePreferences";

/** Plays a light confirmation tick when a plan is marked complete, if the user has enabled haptics. */
export function usePlanCompletionFeedback(): () => void {
  const { hapticsEnabled } = useMobilePreferences();
  return useCallback(() => {
    if (hapticsEnabled) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
  }, [hapticsEnabled]);
}
