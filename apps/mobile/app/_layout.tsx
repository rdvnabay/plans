import { useEffect, useState } from "react";
import { AppState, Platform } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { QueryClient, QueryClientProvider, focusManager } from "@tanstack/react-query";
import { QuickAddProvider } from "@/features/quick-add/QuickAddProvider";
import { MobilePreferencesProvider } from "@/state/MobilePreferences";
import { mobileTheme } from "@/theme";

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: 60_000, retry: 1 },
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
      <MobilePreferencesProvider>
        <QuickAddProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: mobileTheme.colors.background },
              animation: "slide_from_right",
            }}
          >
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
          </Stack>
        </QuickAddProvider>
      </MobilePreferencesProvider>
    </QueryClientProvider>
  );
}
