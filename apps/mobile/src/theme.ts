import { StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from "react-native";
import {
  motion,
  nativeThemes,
  nativeTypography,
  touchTarget,
  type NativeColorScheme,
  type ThemeId,
} from "@personalhub/ui-tokens/native";

export type ColorMode = "light" | "dark";

/**
 * Aktif tema. Tema seçimi (ThemePreferences) değişince `applyTheme` çağrılır; `mobileTheme.colors` ve
 * `themedStyles` ile tanımlanan stiller bir sonraki çizimde yeni paleti kullanır.
 */
let active: { id: ThemeId; mode: ColorMode; colors: NativeColorScheme } = {
  id: "clay",
  mode: "light",
  colors: nativeThemes.clay.light,
};

function shadowsFor(colors: NativeColorScheme, mode: ColorMode) {
  // Koyu yüzeylerde gölge görünmez; derinlik yüzey açıklığıyla verilir, gölge yalnız Android yükseltisi kadar kalır.
  const color = mode === "dark" ? colors.background : colors.primaryDeep;
  return {
    card: {
      shadowColor: color,
      shadowOpacity: mode === "dark" ? 0 : 0.055,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 5 },
      elevation: 2,
    },
    raised: {
      shadowColor: color,
      shadowOpacity: mode === "dark" ? 0.4 : 0.16,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 6 },
      elevation: 8,
    },
  } as const;
}

let shadows = shadowsFor(active.colors, active.mode);

/** Temayı etkinleştirir; değiştiyse `true` döner. */
export function applyTheme(id: ThemeId, mode: ColorMode): boolean {
  if (active.id === id && active.mode === mode) return false;
  active = { id, mode, colors: nativeThemes[id][mode] };
  shadows = shadowsFor(active.colors, mode);
  return true;
}

export function activeThemeKey(): string {
  return `${active.id}-${active.mode}`;
}

export const mobileTheme = {
  get colors(): NativeColorScheme {
    return active.colors;
  },
  get mode(): ColorMode {
    return active.mode;
  },
  get themeId(): ThemeId {
    return active.id;
  },
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 40 },
  radius: { sm: 12, md: 18, lg: 24, xl: 30, full: 999 },
  type: nativeTypography,
  touchTarget,
  motion,
  get shadow() {
    return shadows;
  },
};

/** Stil tablosunun biçimi; React Native'in katı tip API'si `StyleSheet.NamedStyles`'ı dışa aktarmıyor. */
type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

/**
 * Temaya duyarlı stil tablosu. `StyleSheet.create` gibi kullanılır; tablo her tema için bir kez üretilip saklanır
 * ve `styles.x` erişimi o anki temanın değerini döndürür. Fabrika içinde `mobileTheme.colors` serbestçe kullanılabilir.
 */
export function themedStyles<T extends NamedStyles<T>>(factory: () => T & NamedStyles<T>): T {
  const cache = new Map<string, T>();
  const resolve = (): T => {
    const key = activeThemeKey();
    let styles = cache.get(key);
    if (!styles) {
      styles = StyleSheet.create(factory());
      cache.set(key, styles);
    }
    return styles;
  };
  return new Proxy({} as T, {
    get: (_target, property) => resolve()[property as keyof T],
    has: (_target, property) => property in resolve(),
    ownKeys: () => Reflect.ownKeys(resolve() as object),
    getOwnPropertyDescriptor: (_target, property) => {
      const descriptor = Object.getOwnPropertyDescriptor(resolve(), property);
      return descriptor ? { ...descriptor, configurable: true } : undefined;
    },
  });
}
