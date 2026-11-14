import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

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

const styles = themedStyles(() => ({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.sm,
  },
  success: { backgroundColor: mobileTheme.colors.successSoft },
  error: { backgroundColor: mobileTheme.colors.dangerSoft },
  text: { flex: 1, ...mobileTheme.type.label },
}));
