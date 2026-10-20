import Constants from "expo-constants";

const DEFAULT_DEV_API_PORT = "5000";
const IPV4_PATTERN = /^\d{1,3}(\.\d{1,3}){3}$/;

const configuredBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim().replace(/\/$/, "");

/** Metro'nun yayın yaptığı makinenin IPv4 adresi; tünel/üretim derlemesinde boş döner. */
function readDevServerHost(): string | undefined {
  if (!__DEV__ || process.env.EXPO_PUBLIC_API_HOST_FROM_METRO === "false") return undefined;
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  return host && IPV4_PATTERN.test(host) ? host : undefined;
}

/** Android emülatörün bilgisayara özel adresi (10.0.2.2) kendi başına doğru olduğundan değiştirilmez. */
function isLocalNetworkHost(host: string): boolean {
  if (host === "10.0.2.2") return false;
  return host === "localhost" || /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host);
}

/**
 * Geliştirmede API aynı bilgisayarda koştuğu için yerel ağ adresi Metro'nun IP'siyle değiştirilir;
 * böylece Wi-Fi değişip bilgisayar yeni IP aldığında .env'i güncellemek gerekmez. Uzak (staging vb.)
 * adresler ve üretim derlemeleri olduğu gibi kalır.
 */
function resolveApiBaseUrl(): string | undefined {
  const devHost = readDevServerHost();
  if (!devHost) return configuredBaseUrl || undefined;
  if (!configuredBaseUrl) return `http://${devHost}:${DEFAULT_DEV_API_PORT}`;

  const match = /^(https?:\/\/)([^/:]+)(.*)$/.exec(configuredBaseUrl);
  if (!match || !isLocalNetworkHost(match[2])) return configuredBaseUrl;
  return `${match[1]}${devHost}${match[3]}`;
}

export const apiBaseUrl = resolveApiBaseUrl();
