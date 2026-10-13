import { useCallback, useEffect, useState } from "react";
import { Switch, StyleSheet, Text, View } from "react-native";
import type { UserModulesResponse } from "@personalhub/api-client";
import { Screen } from "@/components/Screen";
import { BodyText, InlineError, Loading, ModuleHeader, Panel, SectionTitle } from "@/components/ModulePrimitives";
import { MobileApiError, mobileApi } from "@/api/client";
import { mobileTheme } from "@/theme";

export default function SettingsScreen() {
  const [modules, setModules] = useState<UserModulesResponse | null>(null); const [timeZone, setTimeZone] = useState("Europe/Istanbul"); const [error, setError] = useState(""); const [loading, setLoading] = useState(true); const [message, setMessage] = useState("");
  const load = useCallback(async () => { setLoading(true); setError(""); try { const [moduleResponse, preferenceResponse] = await Promise.all([mobileApi.getUserModules(), mobileApi.getUserPreferences()]); setModules(moduleResponse.data); setTimeZone(preferenceResponse.data.timeZoneId); } catch (e) { setError(e instanceof MobileApiError ? e.message : "Ayarlar yüklenemedi."); } finally { setLoading(false); } }, []);
  useEffect(() => { void load(); }, [load]);
  const toggle = async (key: string, enabled: boolean) => { if (!modules) return; const previous = modules; const preferences = modules.preferences.map(p => p.key === key ? { ...p, isEnabled: enabled } : p); setModules({ ...modules, preferences }); try { await mobileApi.updateUserModules(preferences.filter(p => p.isEnabled).map(p => p.key)); setMessage("Modül tercihleri kaydedildi."); } catch (e) { setModules(previous); setMessage(e instanceof MobileApiError ? e.message : "Modül ayarı kaydedilemedi."); } };
  const setZone = async (zone: string) => { const previous = timeZone; setTimeZone(zone); try { const response = await mobileApi.updateTimeZone(zone); setTimeZone(response.data.timeZoneId); setMessage("Saat dilimi güncellendi."); } catch (e) { setTimeZone(previous); setMessage(e instanceof MobileApiError ? e.message : "Saat dilimi kaydedilemedi."); } };
  return <Screen><ModuleHeader title="Ayarlar" subtitle="Çalışma alanını ve yerel saat tercihlerini yönet." />
    {error ? <InlineError message={error} onRetry={() => void load()} /> : loading || !modules ? <Loading /> : <>
      <Panel><SectionTitle>Çalışma alanı modülleri</SectionTitle><BodyText muted>Kullanmadığın modülleri gizleyebilir, daha sonra yeniden açabilirsin.</BodyText>{modules.catalog.map(module => { const enabled = modules.preferences.find(p => p.key === module.key)?.isEnabled ?? module.enabledByDefault; return <View style={styles.moduleRow} key={module.key}><View style={styles.copy}><Text style={styles.moduleName}>{module.name}</Text><Text style={styles.description}>{module.description}</Text></View><Switch value={enabled} onValueChange={value => void toggle(module.key, value)} trackColor={{ false: mobileTheme.colors.border, true: mobileTheme.colors.primary }} thumbColor={mobileTheme.colors.text} /></View>; })}</Panel>
      <Panel><SectionTitle>Saat dilimi</SectionTitle><BodyText muted>Seans ve günlük rapor tarihleri için kullanılır.</BodyText>{["Europe/Istanbul", "UTC"].map(zone => <View key={zone} style={styles.zoneRow}><Text style={styles.zoneText}>{zone === "Europe/Istanbul" ? "Türkiye · UTC+3" : "UTC"}</Text><Switch value={timeZone === zone} onValueChange={value => { if (value) void setZone(zone); }} trackColor={{ false: mobileTheme.colors.border, true: mobileTheme.colors.primary }} thumbColor={mobileTheme.colors.text} /></View>)}</Panel>
      {message ? <BodyText muted>{message}</BodyText> : null}
    </>}
  </Screen>;
}
const styles = StyleSheet.create({ moduleRow: { minHeight: 62, flexDirection: "row", alignItems: "center", gap: 12, borderBottomWidth: 1, borderBottomColor: mobileTheme.colors.border }, copy: { flex: 1 }, moduleName: { color: mobileTheme.colors.text, fontSize: 13, fontWeight: "600" }, description: { color: mobileTheme.colors.textMuted, fontSize: 10, marginTop: 4 }, zoneRow: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: mobileTheme.colors.border }, zoneText: { color: mobileTheme.colors.textSecondary, fontSize: 13 } });
