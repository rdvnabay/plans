import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "@/components/Screen";
import { BodyText, Loading, ModuleHeader, Panel, SectionTitle } from "@/components/ModulePrimitives";
import { mobileModules, useMobilePreferences } from "@/state/MobilePreferences";
import { mobileTheme } from "@/theme";

export default function SettingsScreen() {
  const { ready, enabledModules, timeZone, setModuleEnabled, setTimeZone } = useMobilePreferences();
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const toggleModule = async (key: string) => {
    setMessage("");
    setSavingKey(key);
    try {
      await setModuleEnabled(key, !enabledModules.has(key));
      setMessage("Modül tercihi bu cihazda kaydedildi.");
    } catch {
      setMessage("Tercih kaydedilemedi. Yeniden deneyebilirsin.");
    } finally {
      setSavingKey(null);
    }
  };

  const selectTimeZone = async (zone: string) => {
    setMessage("");
    setSavingKey("timezone");
    try {
      await setTimeZone(zone);
      setMessage("Saat dilimi bu cihazda kaydedildi.");
    } catch {
      setMessage("Saat dilimi kaydedilemedi. Yeniden deneyebilirsin.");
    } finally {
      setSavingKey(null);
    }
  };

  return <Screen>
    <ModuleHeader title="Profil" subtitle="Uygulama alanlarını ve yerel tercihlerini düzenle." />
    {!ready ? <Loading /> : <>
      <Panel>
        <View style={styles.sectionHeading}>
          <View style={styles.sectionIcon}><Ionicons name="grid-outline" size={18} color={mobileTheme.colors.primary} /></View>
          <View style={styles.headingCopy}><SectionTitle>Çalışma alanı modülleri</SectionTitle><BodyText muted>Kullanmadığın alanları gizleyebilirsin.</BodyText></View>
        </View>
        <View style={styles.moduleList}>
          {mobileModules.map(module => {
            const checked = enabledModules.has(module.key);
            const saving = savingKey === module.key;
            return <Pressable
              key={module.key}
              accessibilityRole="checkbox"
              accessibilityState={{ checked, disabled: saving }}
              accessibilityLabel={`${module.name}. ${module.description}`}
              disabled={savingKey !== null}
              onPress={() => void toggleModule(module.key)}
              style={({ pressed }) => [styles.moduleRow, pressed && styles.pressed, saving && styles.saving]}
            >
              <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                {saving ? <ActivityIndicator size="small" color={checked ? mobileTheme.colors.onPrimary : mobileTheme.colors.primary} /> : checked ? <Ionicons name="checkmark" size={16} color={mobileTheme.colors.onPrimary} /> : null}
              </View>
              <View style={styles.moduleCopy}>
                <Text style={styles.moduleName}>{module.name}</Text>
                <Text style={styles.description}>{module.description}</Text>
              </View>
            </Pressable>;
          })}
        </View>
        <BodyText muted>Seçimlerin bu telefonda saklanır. Kapattığın alanların kayıtları korunur.</BodyText>
      </Panel>

      <Panel>
        <View style={styles.sectionHeading}>
          <View style={styles.sectionIcon}><Ionicons name="time-outline" size={18} color={mobileTheme.colors.primary} /></View>
          <View style={styles.headingCopy}><SectionTitle>Saat dilimi</SectionTitle><BodyText muted>Gün ve çalışma kayıtlarında kullanılır.</BodyText></View>
        </View>
        {[{ id: "Europe/Istanbul", label: "Türkiye · UTC+3" }, { id: "UTC", label: "UTC" }].map(zone => (
          <View key={zone.id} style={styles.zoneRow}>
            <Text style={styles.zoneText}>{zone.label}</Text>
            <Switch
              accessibilityLabel={`${zone.label} saat dilimini seç`}
              value={timeZone === zone.id}
              disabled={savingKey !== null}
              onValueChange={value => { if (value) void selectTimeZone(zone.id); }}
              trackColor={{ false: mobileTheme.colors.border, true: mobileTheme.colors.primary }}
              thumbColor={timeZone === zone.id ? mobileTheme.colors.onPrimary : mobileTheme.colors.surface}
            />
          </View>
        ))}
      </Panel>
      {message ? <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text> : null}
    </>}
  </Screen>;
}

const styles = StyleSheet.create({
  sectionHeading: { flexDirection: "row", alignItems: "center", gap: 11 },
  sectionIcon: { width: 38, height: 38, alignItems: "center", justifyContent: "center", borderRadius: 13, backgroundColor: mobileTheme.colors.primarySoft },
  headingCopy: { flex: 1 },
  moduleList: { marginTop: 2 },
  moduleRow: { minHeight: 72, flexDirection: "row", alignItems: "center", gap: 13, borderBottomWidth: 1, borderBottomColor: mobileTheme.colors.border },
  checkbox: { width: 25, height: 25, alignItems: "center", justifyContent: "center", borderRadius: 8, borderWidth: 1.5, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.surface },
  checkboxChecked: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primary },
  moduleCopy: { flex: 1, gap: 4 },
  moduleName: { color: mobileTheme.colors.text, fontSize: 14, fontWeight: "700" },
  description: { color: mobileTheme.colors.textMuted, fontSize: 12, lineHeight: 17 },
  pressed: { opacity: 0.65 },
  saving: { opacity: 0.75 },
  zoneRow: { minHeight: 52, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: mobileTheme.colors.border },
  zoneText: { color: mobileTheme.colors.textSecondary, fontSize: 14 },
  message: { color: mobileTheme.colors.primaryDeep, fontSize: 12, fontWeight: "600", textAlign: "center" },
});
