import { useEffect, useState } from "react";
import { AppState, Platform } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { QueryClient, QueryClientProvider, focusManager } from "@tanstack/react-query";
import { isTransientError } from "@/api/errors";
import { ReminderScheduler } from "@/features/notifications/ReminderScheduler";
import { QuickAddProvider } from "@/features/quick-add/QuickAddProvider";
import { AuthSessionProvider, useAuth } from "@/state/AuthSession";
import { MobilePreferencesProvider } from "@/state/MobilePreferences";
import { ThemePreferencesProvider, useThemePreferences } from "@/state/ThemePreferences";
import { mobileTheme } from "@/theme";

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      // Yalnız geçici hatalar bir kez daha denenir; zaman aşımı ve 4xx hemen gösterilir (QueryState "Yeniden dene").
      queries: { staleTime: 60_000, retry: (failureCount, error) => failureCount < 1 && isTransientError(error) },
    },
  });
}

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
    <QueryClientProvider client={queryClient}>
      <ThemePreferencesProvider>
        <AuthSessionProvider>
          <MobilePreferencesProvider>
            <ThemedStack />
          </MobilePreferencesProvider>
        </AuthSessionProvider>
      </ThemePreferencesProvider>
    </QueryClientProvider>
  );
}

/**
 * Yığın, durum çubuğu ve Hızlı ekle temaya abonedir; tema değişince yeni renklerle çizilir.
 * Oturum yoksa yalnız giriş ekranı erişilebilir (Stack.Protected); oturum açılınca ana sekmelere geçilir.
 */
function ThemedStack() {
  const { resolvedMode } = useThemePreferences();
  const { status } = useAuth();
  // Kayıtlı oturum SecureStore'dan okunana kadar hiçbir ekran çizilmez (giriş ekranı bir an bile yanıp sönmez).
  if (status === "loading") return null;
  const signedIn = status === "user" || status === "guest";

  return (
    <QuickAddProvider>
      <StatusBar style={resolvedMode === "dark" ? "light" : "dark"} />
      <ReminderScheduler signedIn={signedIn} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: mobileTheme.colors.background },
          animation: "slide_from_right",
        }}
      >
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="profile" />
          <Stack.Screen name="exams" />
          <Stack.Screen name="exam-mock" />
          <Stack.Screen name="library" />
          <Stack.Screen name="library-books" />
          <Stack.Screen name="sports" />
          <Stack.Screen name="language" />
          <Stack.Screen name="islam" />
          <Stack.Screen name="budget" />
          <Stack.Screen name="test-module" />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="sign-in" options={{ animation: "fade" }} />
        </Stack.Protected>
      </Stack>
    </QuickAddProvider>
  );
}
