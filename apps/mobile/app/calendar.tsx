import { Redirect, useLocalSearchParams } from "expo-router";

/** Eski Takvim sekmesi kaldırıldı; doğrudan ya da derin bağlantıyla gelinirse birleşik Akış ekranına döner. */
export default function CalendarRedirect() {
  const { dateKey } = useLocalSearchParams<{ dateKey?: string }>();
  return <Redirect href={typeof dateKey === "string" ? { pathname: "/", params: { dateKey } } : "/"} />;
}
