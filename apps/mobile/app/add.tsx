import { Redirect } from "expo-router";

/** Ortadaki "Ekle" sekmesi bir ekran değil, Hızlı ekle panelini açar; doğrudan bağlantıyla gelinirse Bugün'e döner. */
export default function AddPlaceholder() {
  return <Redirect href="/" />;
}
