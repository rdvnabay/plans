import type { PropsWithChildren } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { mobileTheme } from "@/theme";

export function ModuleHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return <View style={styles.header}><Text style={styles.kicker}>PERSONALHUB</Text><Text style={styles.title}>{title}</Text><Text style={styles.subtitle}>{subtitle}</Text></View>;
}
export function SectionTitle({ children }: PropsWithChildren) { return <Text style={styles.sectionTitle}>{children}</Text>; }
export function Panel({ children }: PropsWithChildren) { return <View style={styles.panel}>{children}</View>; }
export function BodyText({ children, muted = false }: PropsWithChildren<{ muted?: boolean }>) { return <Text style={[styles.body, muted && styles.muted]}>{children}</Text>; }
export function Field(props: React.ComponentProps<typeof TextInput> & { label: string }) {
  const { label, style, ...inputProps } = props;
  return <View style={styles.field}><Text style={styles.label}>{label}</Text><TextInput {...inputProps} placeholderTextColor={mobileTheme.colors.textMuted} style={[styles.input, style]} /></View>;
}
export function Action({ label, onPress, disabled = false, secondary = false }: { label: string; onPress: () => void; disabled?: boolean; secondary?: boolean }) {
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.action, secondary && styles.secondaryAction, pressed && styles.pressed, disabled && styles.disabled]}><Text style={[styles.actionText, secondary && styles.secondaryText]}>{label}</Text></Pressable>;
}
export function Choice({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress} style={[styles.choice, selected && styles.selectedChoice]}><Text style={[styles.choiceText, selected && styles.selectedChoiceText]}>{label}</Text></Pressable>;
}
export function InlineError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <View style={styles.error}><Ionicons name="alert-circle-outline" size={18} color={mobileTheme.colors.danger} /><Text style={styles.errorText}>{message}</Text>{onRetry && <Pressable onPress={onRetry}><Text style={styles.retry}>Yenile</Text></Pressable>}</View>;
}
export function Loading() { return <View style={styles.loading}><ActivityIndicator color={mobileTheme.colors.primary} /><Text style={styles.muted}>Yükleniyor…</Text></View>; }
export function Metric({ label, value }: { label: string; value: string }) { return <View style={styles.metric}><Text style={styles.metricValue}>{value}</Text><Text style={styles.metricLabel}>{label}</Text></View>; }
export function Row({ children }: PropsWithChildren) { return <View style={styles.row}>{children}</View>; }
export function Divider() { return <View style={styles.divider} />; }

const styles = StyleSheet.create({
  header: { gap: 7, paddingTop: 6, paddingBottom: 4 }, kicker: { color: mobileTheme.colors.primary, fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  title: { color: mobileTheme.colors.text, fontSize: 31, lineHeight: 37, fontWeight: "800", letterSpacing: -0.7 }, subtitle: { color: mobileTheme.colors.textSecondary, fontSize: 14, lineHeight: 21 },
  sectionTitle: { color: mobileTheme.colors.text, fontSize: 16, fontWeight: "700", marginBottom: 2 }, panel: { gap: 14, padding: 18, borderRadius: mobileTheme.radius.lg, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.surface, ...mobileTheme.shadow.card },
  body: { color: mobileTheme.colors.text, fontSize: 14, lineHeight: 21 }, muted: { color: mobileTheme.colors.textMuted, fontSize: 13 }, field: { flex: 1, minWidth: 110, gap: 7 }, label: { color: mobileTheme.colors.textSecondary, fontSize: 12, fontWeight: "600" },
  input: { minHeight: 48, borderWidth: 1, borderColor: mobileTheme.colors.border, borderRadius: mobileTheme.radius.md, paddingHorizontal: 14, color: mobileTheme.colors.text, backgroundColor: mobileTheme.colors.background, fontSize: 15 },
  action: { minHeight: 50, paddingHorizontal: 18, borderRadius: mobileTheme.radius.md, backgroundColor: mobileTheme.colors.primary, alignItems: "center", justifyContent: "center" }, secondaryAction: { backgroundColor: mobileTheme.colors.surfaceRaised, borderWidth: 1, borderColor: mobileTheme.colors.border }, actionText: { color: mobileTheme.colors.onPrimary, fontSize: 14, fontWeight: "700" }, secondaryText: { color: mobileTheme.colors.text }, pressed: { opacity: 0.76 }, disabled: { opacity: 0.5 },
  choice: { minHeight: 42, justifyContent: "center", paddingHorizontal: 14, borderRadius: mobileTheme.radius.full, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.surface }, choiceText: { color: mobileTheme.colors.textSecondary, fontSize: 13, fontWeight: "600" }, selectedChoice: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft }, selectedChoiceText: { color: mobileTheme.colors.primaryDeep },
  error: { flexDirection: "row", alignItems: "center", gap: 10, padding: 14, borderRadius: mobileTheme.radius.md, backgroundColor: "#FEF2F0" }, errorText: { color: mobileTheme.colors.textSecondary, flex: 1, fontSize: 13, lineHeight: 19 }, retry: { color: mobileTheme.colors.primary, fontWeight: "700", fontSize: 13 }, loading: { padding: 24, alignItems: "center", gap: 10 },
  metric: { flex: 1, minWidth: 80, padding: 15, borderRadius: mobileTheme.radius.md, backgroundColor: mobileTheme.colors.surfaceRaised, gap: 5 }, metricValue: { color: mobileTheme.colors.text, fontSize: 19, fontWeight: "800", letterSpacing: -0.4 }, metricLabel: { color: mobileTheme.colors.textMuted, fontSize: 11 }, row: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 10 }, divider: { height: 1, backgroundColor: mobileTheme.colors.border },
});
