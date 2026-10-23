import AsyncStorage from "@react-native-async-storage/async-storage";

type ReminderEngagement = {
  startedAt: string;
  lastRespondedAt: string | null;
};

const storageKey = "personalhub.mobile.notificationEngagement.v1";

function parseEngagement(raw: string | null): ReminderEngagement | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<ReminderEngagement>;
    if (typeof value.startedAt !== "string" || !Number.isFinite(Date.parse(value.startedAt))) return null;
    if (value.lastRespondedAt !== null && value.lastRespondedAt !== undefined) {
      if (typeof value.lastRespondedAt !== "string" || !Number.isFinite(Date.parse(value.lastRespondedAt))) return null;
    }
    return { startedAt: value.startedAt, lastRespondedAt: value.lastRespondedAt ?? null };
  } catch {
    return null;
  }
}

/** Initializes local pacing state on the first day proactive reminders are scheduled. */
export async function getReminderCadenceAnchor(now: Date): Promise<Date> {
  try {
    const engagement = parseEngagement(await AsyncStorage.getItem(storageKey));
    if (engagement) return new Date(engagement.lastRespondedAt ?? engagement.startedAt);
    await AsyncStorage.setItem(storageKey, JSON.stringify({ startedAt: now.toISOString(), lastRespondedAt: null }));
  } catch {
    // If local storage is unavailable, use the current time and keep reminders available for this run.
  }
  return now;
}

/** A tap on a proactive reminder restarts the quiet period for reduced cadence. */
export async function recordReminderResponse(now: Date): Promise<void> {
  try {
    const engagement = parseEngagement(await AsyncStorage.getItem(storageKey));
    await AsyncStorage.setItem(
      storageKey,
      JSON.stringify({ startedAt: engagement?.startedAt ?? now.toISOString(), lastRespondedAt: now.toISOString() })
    );
  } catch {
    // A storage error must not prevent the reminder from opening its destination.
  }
}

export async function resetReminderEngagement(): Promise<void> {
  try {
    await AsyncStorage.removeItem(storageKey);
  } catch {
    // The next enabled session can overwrite stale pacing state.
  }
}
