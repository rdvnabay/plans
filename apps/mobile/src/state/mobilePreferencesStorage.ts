import AsyncStorage from "@react-native-async-storage/async-storage";

const preferencesStorageKey = "personalhub.mobile.preferences.v1";
const hapticsStorageKey = "personalhub.mobile.haptics.v1";

export type LocalMobilePreferences = {
  enabledModules?: unknown;
  timeZone?: unknown;
  hapticsEnabled?: unknown;
};

function parsePreferences(raw: string | null): LocalMobilePreferences | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as LocalMobilePreferences) : null;
  } catch {
    return null;
  }
}

export async function loadLocalMobilePreferences(): Promise<LocalMobilePreferences | null> {
  const [rawPreferences, storedHaptics] = await Promise.all([
    AsyncStorage.getItem(preferencesStorageKey),
    AsyncStorage.getItem(hapticsStorageKey),
  ]);
  const preferences = parsePreferences(rawPreferences);
  if (storedHaptics === null && typeof preferences?.hapticsEnabled === "boolean") {
    await AsyncStorage.setItem(hapticsStorageKey, String(preferences.hapticsEnabled));
  }
  return {
    ...preferences,
    hapticsEnabled: storedHaptics === "true" ? true : storedHaptics === "false" ? false : preferences?.hapticsEnabled,
  };
}

export function saveLocalModulePreferences(enabledModules: readonly string[], timeZone: string): Promise<void> {
  return AsyncStorage.setItem(preferencesStorageKey, JSON.stringify({ enabledModules, timeZone }));
}

export function saveLocalHapticsPreference(enabled: boolean): Promise<void> {
  return AsyncStorage.setItem(hapticsStorageKey, String(enabled));
}

/** Remove old account-scoped module and timezone values at sign-out; haptics remains a device preference. */
export function clearAccountScopedMobilePreferences(): Promise<void> {
  return AsyncStorage.removeItem(preferencesStorageKey);
}
