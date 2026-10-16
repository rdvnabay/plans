import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { mobileTheme } from "@/theme";

export type Status = { tone: "success" | "error"; text: string } | null;

/** Form sonucu: ekran okuyucuya duyurulur, renk tek başına anlam taşımaz (ikon + metin). */
export function StatusMessage({ status }: { status: Status }) {
  if (!status) return null;
  const success = status.tone === "success";
  const color = success ? mobileTheme.colors.success : mobileTheme.colors.danger;
  return (
    <View accessibilityLiveRegion="polite" style={[styles.row, success ? styles.success : styles.error]}>
      <Ionicons name={success ? "checkmark-circle" : "alert-circle"} size={18} color={color} />
      <Text style={[styles.text, { color }]}>{status.text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.sm,
  },
  success: { backgroundColor: mobileTheme.colors.surfaceRaised },
  error: { backgroundColor: mobileTheme.colors.dangerSoft },
  text: { flex: 1, ...mobileTheme.type.label },
});
