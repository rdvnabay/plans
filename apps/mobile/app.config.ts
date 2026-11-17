import type { ConfigContext, ExpoConfig } from "expo/config";

/**
 * app.json'a ortam değerine bağlı eklentileri ekler. Google Sign-In eklentisi yalnız iOS URL şemasını yazar;
 * Android'de gerekmez. Şema tanımlı değilse eklenti eklenmez (Firebase moduna düşmesin diye).
 */
export default ({ config }: ConfigContext): ExpoConfig => {
  const iosUrlScheme = process.env.GOOGLE_IOS_URL_SCHEME?.trim();
  const plugins = [...(config.plugins ?? [])];
  if (iosUrlScheme) plugins.push(["@react-native-google-signin/google-signin", { iosUrlScheme }]);
  return { ...config, name: config.name ?? "Devam", slug: config.slug ?? "personalhub", plugins };
};
