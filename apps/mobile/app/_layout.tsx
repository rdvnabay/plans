import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { mobileTheme } from "@/theme";
import { MobilePreferencesProvider } from "@/state/MobilePreferences";

export default function RootLayout() {
  return (
    <MobilePreferencesProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: mobileTheme.colors.background },
        headerTintColor: mobileTheme.colors.text,
        headerTitleStyle: { color: mobileTheme.colors.text, fontSize: 17, fontWeight: "700" },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: mobileTheme.colors.background },
        animation: "fade",
      }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </MobilePreferencesProvider>
  );
}
