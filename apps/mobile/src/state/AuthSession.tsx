import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type PropsWithChildren,
} from "react";
import { AppState } from "react-native";
import { clearQueryCache, startQueryPersistence } from "@/api/queryClient";
import { authSession, type AuthSnapshot, type AuthStatus } from "@/auth/session";
import { signOutOfGoogle } from "@/auth/google";
import { clearExamPreferences } from "@/features/exams/examPreferences";
import { clearAllMockDrafts } from "@/features/exams/mockDraft";
import { clearLibraryPreferences } from "@/features/library/libraryPreferences";
import { clearPlanStore, refreshPlansFromServer } from "@/features/plan/planStore";
import { clearRecentLogs } from "@/features/quick-add/recentLogs";
import { clearSportsPreferences } from "@/features/sports/api";
import { focusTimerActions } from "@/features/today/focusTimerStore";
import { clearOnboardingState } from "@/state/Onboarding";
import { clearAccountScopedMobilePreferences } from "@/state/mobilePreferencesStorage";

type AuthContextValue = AuthSnapshot & {
  signIn: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  signInWithGoogle: (idToken: string) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  resetPassword: (email: string, code: string, newPassword: string) => Promise<void>;
  continueAsGuest: () => Promise<void>;
  signOut: () => Promise<void>;
  signOutEverywhere: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const isSignedIn = (status: AuthStatus) => status === "user" || status === "guest";

/**
 * Alanların cihazda tuttuğu, hesaba ait kayıtları siler (MSEC-05): son kayıtlar, sınav ve kitap tercihleri, deneme
 * taslakları, spor programı ve onboarding durumu. Çıkışta çağrılır; silme hatası yukarı iletilir, silinemezse çıkış tamamlanmamış sayılır
 * ve sonraki oturumdan önce yeniden denenir (#223). Bildirim tercihleri içerik taşımayan cihaz ayarıdır ve kalır;
 * kurulu bildirimleri ReminderScheduler oturum kapanınca kaldırır.
 */
async function clearDeviceRecords(): Promise<void> {
  await Promise.all([
    clearRecentLogs(),
    clearExamPreferences(),
    clearAllMockDrafts(),
    clearLibraryPreferences(),
    clearSportsPreferences(),
    clearOnboardingState(),
    clearAccountScopedMobilePreferences(),
  ]);
}

/**
 * Oturum durumunu arayüze taşır. Çıkışta (elle ya da süre dolunca) sorgu önbelleği bellekten ve cihazdan temizlenir;
 * böylece aynı cihazda başka hesapla girildiğinde önceki kullanıcının verisi bir an bile görünmez. Açılışta cihazdaki
 * sorgu kopyası yalnız kayıtlı oturum varsa geri yüklenir; bu bitene kadar durum "loading" kalır, ekran çizilmez.
 */
export function AuthSessionProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();
  const snapshot = useSyncExternalStore(authSession.subscribe, authSession.getSnapshot);
  const [cacheReady, setCacheReady] = useState(false);

  useEffect(() => {
    authSession.setSignedOutHandler(async () => {
      // Sorgu önbelleği (bellek ve cihaz) ile plan verisi silinir: sonraki hesap görmesin (MSEC-05), ona gönderilmesin.
      // Plan silmesi hata verirse çıkış tamamlanmamış sayılır; sonraki açılış ya da giriş önce onu yeniden dener.
      focusTimerActions.clear();
      await Promise.all([clearQueryCache(queryClient), clearPlanStore(), clearDeviceRecords()]);
    });
    let active = true;
    let stopPersisting: (() => void) | undefined;
    void authSession
      .hydrate()
      .then(() => {
        const signedIn = isSignedIn(authSession.getSnapshot().status);
        return startQueryPersistence(queryClient, signedIn);
      })
      .then(stop => {
        if (!active) return stop();
        stopPersisting = stop;
        setCacheReady(true);
      });
    return () => {
      active = false;
      stopPersisting?.();
      authSession.setSignedOutHandler(null);
    };
  }, [queryClient]);

  const signedIn = isSignedIn(snapshot.status);
  useEffect(() => {
    if (!signedIn) return;
    // Oturum açılınca ve uygulama her öne geldiğinde bekleyen plan değişiklikleri gönderilir,
    // açık günler sunucudan tazelenir (başka cihazdaki değişiklikler görünür).
    refreshPlansFromServer();
    const subscription = AppState.addEventListener("change", state => {
      if (state === "active") refreshPlansFromServer();
    });
    return () => subscription.remove();
  }, [signedIn]);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...snapshot,
      status: cacheReady ? snapshot.status : "loading",
      signIn: authSession.signIn,
      register: authSession.register,
      signInWithGoogle: authSession.signInWithGoogle,
      requestPasswordReset: authSession.requestPasswordReset,
      resetPassword: authSession.resetPassword,
      async continueAsGuest() {
        await clearQueryCache(queryClient);
        await authSession.continueAsGuest();
      },
      async signOut() {
        await authSession.signOut();
        await signOutOfGoogle();
      },
      async signOutEverywhere() {
        await authSession.signOutEverywhere();
        await signOutOfGoogle();
      },
    }),
    [snapshot, cacheReady, queryClient]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth, AuthSessionProvider içinde kullanılmalı.");
  return context;
}
