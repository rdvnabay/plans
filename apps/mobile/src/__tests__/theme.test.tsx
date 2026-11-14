import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Text } from "react-native";
import { nativeThemes } from "@personalhub/ui-tokens/native";
import { ThemePicker } from "@/features/profile/ThemePicker";
import { parseThemePreferences, ThemePreferencesProvider, useThemePreferences } from "@/state/ThemePreferences";
import { activeThemeKey, applyTheme, mobileTheme, themedStyles } from "@/theme";

const styles = themedStyles(() => ({ box: { backgroundColor: mobileTheme.colors.background } }));

afterEach(() => {
  applyTheme("cobalt", "light");
});

describe("themedStyles", () => {
  it("aynı stil tablosu aktif temaya göre değer döndürür", () => {
    expect(styles.box.backgroundColor).toBe(nativeThemes.cobalt.light.background);
    expect(applyTheme("parchment", "dark")).toBe(true);
    expect(activeThemeKey()).toBe("parchment-dark");
    expect(styles.box.backgroundColor).toBe(nativeThemes.parchment.dark.background);
    expect(mobileTheme.colors.primary).toBe(nativeThemes.parchment.dark.primary);
    expect(applyTheme("parchment", "dark")).toBe(false);
  });
});

describe("parseThemePreferences", () => {
  it("geçersiz değerlerde Kobalt + Sistem'e döner ve eski tek modları Monokrom'a geçirir", () => {
    expect(parseThemePreferences(JSON.stringify({ themeId: "parchment", mode: "dark" }))).toEqual({
      themeId: "parchment",
      mode: "dark",
    });
    expect(parseThemePreferences(JSON.stringify({ themeId: "monoLight", mode: "system" }))).toEqual({
      themeId: "monochrome",
      mode: "light",
    });
    expect(parseThemePreferences(JSON.stringify({ themeId: "monoDark", mode: "light" }))).toEqual({
      themeId: "monochrome",
      mode: "dark",
    });
    expect(parseThemePreferences(JSON.stringify({ themeId: "neon", mode: "dim" }))).toEqual({
      themeId: "cobalt",
      mode: "system",
    });
    expect(parseThemePreferences("{bozuk")).toEqual({ themeId: "cobalt", mode: "system" });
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

    await fireEvent.press(await screen.findByRole("radio", { name: /^Parşömen/ }));
    await fireEvent.press(screen.getByRole("tab", { name: "Koyu" }));

    expect(screen.getByText("parchment-dark")).toBeOnTheScreen();
    expect(mobileTheme.colors.background).toBe(nativeThemes.parchment.dark.background);
    await waitFor(async () =>
      expect(JSON.parse((await AsyncStorage.getItem("personalhub.mobile.theme.v1")) ?? "{}")).toEqual({
        themeId: "parchment",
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
