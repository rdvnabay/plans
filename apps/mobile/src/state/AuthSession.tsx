import { useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type PropsWithChildren } from "react";
import { AppState } from "react-native";
import { authSession, type AuthSnapshot } from "@/auth/session";
import { signOutOfGoogle } from "@/auth/google";
import { clearPlanStore, refreshPlansFromServer } from "@/features/plan/planStore";
import { focusTimerActions } from "@/features/today/focusTimerStore";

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

/**
 * Oturum durumunu arayüze taşır. Çıkışta (elle ya da süre dolunca) sorgu önbelleği temizlenir; böylece
 * aynı cihazda başka hesapla girildiğinde önceki kullanıcının verisi bir an bile görünmez.
 */
export function AuthSessionProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();
  const snapshot = useSyncExternalStore(authSession.subscribe, authSession.getSnapshot);

  useEffect(() => {
    authSession.setSignedOutHandler(() => {
      queryClient.clear();
      // Plan verisi cihazda tutulur; sonraki hesap görmesin ve ona gönderilmesin diye silinir.
      void clearPlanStore();
      focusTimerActions.clear();
    });
    void authSession.hydrate();
    return () => authSession.setSignedOutHandler(null);
  }, [queryClient]);

  const signedIn = snapshot.status === "user" || snapshot.status === "guest";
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
      signIn: authSession.signIn,
      register: authSession.register,
      signInWithGoogle: authSession.signInWithGoogle,
      requestPasswordReset: authSession.requestPasswordReset,
      resetPassword: authSession.resetPassword,
      async continueAsGuest() {
        queryClient.clear();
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
    [snapshot, queryClient]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth, AuthSessionProvider içinde kullanılmalı.");
  return context;
}
