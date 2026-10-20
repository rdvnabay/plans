import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Text } from "react-native";
import { nativeThemes } from "@personalhub/ui-tokens/native";
import { ThemePicker } from "@/features/profile/ThemePicker";
import { parseThemePreferences, ThemePreferencesProvider, useThemePreferences } from "@/state/ThemePreferences";
import { activeThemeKey, applyTheme, mobileTheme, themedStyles } from "@/theme";

const styles = themedStyles(() => ({ box: { backgroundColor: mobileTheme.colors.background } }));

afterEach(() => {
  applyTheme("clay", "light");
});

describe("themedStyles", () => {
  it("aynı stil tablosu aktif temaya göre değer döndürür", () => {
    expect(styles.box.backgroundColor).toBe(nativeThemes.clay.light.background);
    expect(applyTheme("ocean", "dark")).toBe(true);
    expect(activeThemeKey()).toBe("ocean-dark");
    expect(styles.box.backgroundColor).toBe(nativeThemes.ocean.dark.background);
    expect(mobileTheme.colors.primary).toBe(nativeThemes.ocean.dark.primary);
    expect(applyTheme("ocean", "dark")).toBe(false);
  });
});

describe("parseThemePreferences", () => {
  it("geçersiz değerlerde Kil + Sistem'e döner", () => {
    expect(parseThemePreferences(JSON.stringify({ themeId: "sage", mode: "dark" }))).toEqual({
      themeId: "sage",
      mode: "dark",
    });
    expect(parseThemePreferences(JSON.stringify({ themeId: "neon", mode: "dim" }))).toEqual({
      themeId: "clay",
      mode: "system",
    });
    expect(parseThemePreferences("{bozuk")).toEqual({ themeId: "clay", mode: "system" });
  });
});

function ActiveKey() {
  const { themeKey } = useThemePreferences();
  return <Text>{themeKey}</Text>;
}

describe("ThemePicker", () => {
  beforeEach(() => AsyncStorage.clear());

  it("tema ve modu anında uygular ve cihazda saklar", async () => {
    await render(
      <ThemePreferencesProvider>
        <ThemePicker />
        <ActiveKey />
      </ThemePreferencesProvider>
    );

    await fireEvent.press(await screen.findByRole("radio", { name: /^Adaçayı/ }));
    await fireEvent.press(screen.getByRole("tab", { name: "Koyu" }));

    expect(screen.getByText("sage-dark")).toBeOnTheScreen();
    expect(mobileTheme.colors.background).toBe(nativeThemes.sage.dark.background);
    await waitFor(async () =>
      expect(JSON.parse((await AsyncStorage.getItem("personalhub.mobile.theme.v1")) ?? "{}")).toEqual({
        themeId: "sage",
        mode: "dark",
      })
    );
  });

  it("kayıtlı tercihle açılır", async () => {
    await AsyncStorage.setItem("personalhub.mobile.theme.v1", JSON.stringify({ themeId: "lavender", mode: "light" }));
    await render(
      <ThemePreferencesProvider>
        <ActiveKey />
      </ThemePreferencesProvider>
    );
    expect(await screen.findByText("lavender-light")).toBeOnTheScreen();
  });
});
