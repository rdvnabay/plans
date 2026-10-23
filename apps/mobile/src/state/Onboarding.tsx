import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { moduleCatalog, type ModuleKey } from "@/features/modules";
import { authSession } from "@/auth/session";

const storageKey = "personalhub.mobile.onboarding.v1";
type StoredOnboarding = { complete: boolean; moduleKey: ModuleKey | null; dismissedTips: string[] };
const initialState: StoredOnboarding = { complete: false, moduleKey: null, dismissedTips: [] };

type OnboardingContextValue = {
  ready: boolean;
  required: boolean;
  moduleKey: ModuleKey | null;
  setModuleKey: (key: ModuleKey) => void;
  complete: () => Promise<void>;
  isTipDismissed: (key: string) => boolean;
  dismissTip: (key: string) => Promise<void>;
  clear: () => Promise<void>;
};
const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export async function clearOnboardingState(): Promise<void> {
  await AsyncStorage.removeItem(storageKey);
}

export function OnboardingProvider({ children }: PropsWithChildren) {
  const authStatus = useSyncExternalStore(authSession.subscribe, authSession.getSnapshot).status;
  const [ready, setReady] = useState(false);
  const [state, setState] = useState(initialState);
  const previousAuthStatus = useRef(authStatus);

  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(storageKey)
      .then(stored => {
        if (!stored) return;
        const parsed: unknown = JSON.parse(stored);
        if (!parsed || typeof parsed !== "object") return;
        const value = parsed as Partial<StoredOnboarding>;
        const next: StoredOnboarding = {
          complete: value.complete === true,
          moduleKey: moduleCatalog.some(module => module.key === value.moduleKey)
            ? (value.moduleKey as ModuleKey)
            : null,
          dismissedTips: Array.isArray(value.dismissedTips)
            ? value.dismissedTips.filter((tip): tip is string => typeof tip === "string")
            : [],
        };
        if (active) setState(next);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const wasSignedIn = previousAuthStatus.current === "user" || previousAuthStatus.current === "guest";
    if (wasSignedIn && authStatus === "signedOut") {
      setState(initialState);
      void clearOnboardingState();
    }
    previousAuthStatus.current = authStatus;
  }, [authStatus]);

  const persist = useCallback(async (next: StoredOnboarding) => {
    setState(next);
    await AsyncStorage.setItem(storageKey, JSON.stringify(next));
  }, []);
  const setModuleKey = useCallback((moduleKey: ModuleKey) => {
    setState(current => {
      const next = { ...current, moduleKey };
      void AsyncStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    });
  }, []);
  const complete = useCallback(() => persist({ ...state, complete: true }), [persist, state]);
  const isTipDismissed = useCallback((key: string) => state.dismissedTips.includes(key), [state.dismissedTips]);
  const dismissTip = useCallback(
    (key: string) => persist({ ...state, dismissedTips: [...new Set([...state.dismissedTips, key])] }),
    [persist, state]
  );
  const clear = useCallback(async () => {
    await clearOnboardingState();
    setState(initialState);
  }, []);
  const value = useMemo<OnboardingContextValue>(
    () => ({
      ready,
      required: ready && !state.complete,
      moduleKey: state.moduleKey,
      setModuleKey,
      complete,
      isTipDismissed,
      dismissTip,
      clear,
    }),
    [ready, state, setModuleKey, complete, isTipDismissed, dismissTip, clear]
  );
  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (!context) throw new Error("useOnboarding, OnboardingProvider içinde kullanılmalı.");
  return context;
}
