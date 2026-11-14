import { useEffect, useMemo, useState } from "react";
import { AppState, Platform, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useFonts } from "expo-font";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { nativeFontFamilies } from "@personalhub/ui-tokens/native";
import { QueryClientProvider, focusManager } from "@tanstack/react-query";
import { connectOnlineManagerToNetInfo } from "@/api/onlineStatus";
import { createQueryClient } from "@/api/queryClient";
import { ReminderScheduler } from "@/features/notifications/ReminderScheduler";
import { QuickAddProvider } from "@/features/quick-add/QuickAddProvider";
import { AuthSessionProvider, useAuth } from "@/state/AuthSession";
import { MobilePreferencesProvider } from "@/state/MobilePreferences";
import { OnboardingProvider, useOnboarding } from "@/state/Onboarding";
import { ThemePreferencesProvider, useThemePreferences } from "@/state/ThemePreferences";
import { mobileTheme, themedStyles } from "@/theme";

connectOnlineManagerToNetInfo();
void SplashScreen.preventAutoHideAsync().catch(() => undefined);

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
  const [fontsLoaded, fontError] = useFonts({
    [nativeFontFamilies.regular]: require("../assets/fonts/PlusJakartaSans-Regular.ttf"),
    [nativeFontFamilies.medium]: require("../assets/fonts/PlusJakartaSans-Medium.ttf"),
    [nativeFontFamilies.semiBold]: require("../assets/fonts/PlusJakartaSans-SemiBold.ttf"),
    [nativeFontFamilies.bold]: require("../assets/fonts/PlusJakartaSans-Bold.ttf"),
    [nativeFontFamilies.extraBold]: require("../assets/fonts/PlusJakartaSans-ExtraBold.ttf"),
  });
  const fontsReady = fontsLoaded || Boolean(fontError);
  useAppFocusRefetch();

  return (
    <GestureHandlerRootView style={styles.root}>
      <QueryClientProvider client={queryClient}>
        <ThemePreferencesProvider>
          <AuthSessionProvider>
            <MobilePreferencesProvider>
              <OnboardingProvider>
                <ThemedStack fontsReady={fontsReady} />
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
function ThemedStack({ fontsReady }: { fontsReady: boolean }) {
  const { resolvedMode, themeKey } = useThemePreferences();
  const { status } = useAuth();
  const { ready: onboardingReady, required: onboardingRequired } = useOnboarding();

  const navTheme = useMemo(() => {
    void themeKey;
    const base = resolvedMode === "dark" ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: mobileTheme.colors.primary,
        background: mobileTheme.colors.background,
        card: mobileTheme.colors.surface,
        border: mobileTheme.colors.border,
        text: mobileTheme.colors.text,
      },
    };
  }, [resolvedMode, themeKey]);

  const appReady = fontsReady && status !== "loading" && onboardingReady;

  useEffect(() => {
    if (appReady) {
      void SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [appReady]);

  // Kayıtlı oturum SecureStore'dan ve yazı tipleri bellekten okunana kadar hiçbir ekran çizilmez.
  if (!appReady) return null;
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

const styles = themedStyles(() => ({
  root: { flex: 1 },
}));
