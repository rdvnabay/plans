import { useEffect, useMemo, useState } from "react";
import { AppState, Platform, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { QueryClientProvider, focusManager } from "@tanstack/react-query";
import { connectOnlineManagerToNetInfo } from "@/api/onlineStatus";
import { createQueryClient } from "@/api/queryClient";
import { ReminderScheduler } from "@/features/notifications/ReminderScheduler";
import { QuickAddProvider } from "@/features/quick-add/QuickAddProvider";
import { AuthSessionProvider, useAuth } from "@/state/AuthSession";
import { MobilePreferencesProvider } from "@/state/MobilePreferences";
import { OnboardingProvider, useOnboarding } from "@/state/Onboarding";
import { ThemePreferencesProvider, useThemePreferences } from "@/state/ThemePreferences";
import { mobileTheme } from "@/theme";

connectOnlineManagerToNetInfo();

/** Uygulama öne geldiğinde sorguları tazele (TanStack Query'nin pencere odağı karşılığı). */
function useAppFocusRefetch() {
  useEffect(() => {
    if (Platform.OS === "web") return undefined;
    const subscription = AppState.addEventListener("change", status => focusManager.setFocused(status === "active"));
    return () => subscription.remove();
  }, []);
}

export default function RootLayout() {
  const [queryClient] = useState(createQueryClient);
  useAppFocusRefetch();

  return (
    <GestureHandlerRootView style={styles.root}>
      <QueryClientProvider client={queryClient}>
        <ThemePreferencesProvider>
          <AuthSessionProvider>
            <MobilePreferencesProvider>
              <OnboardingProvider>
                <ThemedStack />
              </OnboardingProvider>
            </MobilePreferencesProvider>
          </AuthSessionProvider>
        </ThemePreferencesProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

/**
 * Yığın, durum çubuğu ve Hızlı ekle temaya abonedir; tema değişince yeni renklerle çizilir.
 * Oturum yoksa yalnız giriş ekranı erişilebilir (Stack.Protected); oturum açılınca ana sekmelere geçilir.
 */
function ThemedStack() {
  const { resolvedMode } = useThemePreferences();
  const { status } = useAuth();
  const { ready: onboardingReady, required: onboardingRequired } = useOnboarding();

  const navTheme = useMemo(() => {
    const base = resolvedMode === "dark" ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: mobileTheme.colors.background,
        card: mobileTheme.colors.surface,
        border: mobileTheme.colors.border,
        text: mobileTheme.colors.text,
      },
    };
  }, [resolvedMode]);

  // Kayıtlı oturum SecureStore'dan okunana kadar hiçbir ekran çizilmez (giriş ekranı bir an bile yanıp sönmez).
  if (status === "loading" || !onboardingReady) return null;
  const signedIn = status === "user";

  return (
    <View style={[styles.root, { backgroundColor: mobileTheme.colors.background }]}>
      <ThemeProvider value={navTheme}>
        <QuickAddProvider>
          <StatusBar style={resolvedMode === "dark" ? "light" : "dark"} />
          <ReminderScheduler signedIn={signedIn} />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: mobileTheme.colors.background },
              animation: "fade",
            }}
          >
            <Stack.Protected guard={signedIn && onboardingRequired}>
              <Stack.Screen name="onboarding" options={{ animation: "fade" }} />
            </Stack.Protected>
            <Stack.Protected guard={signedIn && !onboardingRequired}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="profile" />
              <Stack.Screen name="exams" />
              <Stack.Screen name="courses" />
              <Stack.Screen name="exam-mock" />
              <Stack.Screen name="library" />
              <Stack.Screen name="library-books" />
              <Stack.Screen name="sports" />
              <Stack.Screen name="language" />
              <Stack.Screen name="islam" />
              <Stack.Screen name="budget" />
              <Stack.Screen name="calendar" />
              <Stack.Screen name="add" />
            </Stack.Protected>
            <Stack.Protected guard={!signedIn}>
              <Stack.Screen name="sign-in" options={{ animation: "fade" }} />
            </Stack.Protected>
          </Stack>
        </QuickAddProvider>
      </ThemeProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
