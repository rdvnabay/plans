import { Pressable, Text, View } from "react-native";
import { useOnboarding } from "@/state/Onboarding";
import { mobileTheme, themedStyles } from "@/theme";

type FirstUseTipProps = { id: string; title: string; message: string };

export function FirstUseTip({ id, title, message }: FirstUseTipProps) {
  const { required, isTipDismissed, dismissTip } = useOnboarding();
  if (required || isTipDismissed(id)) return null;
  return (
    <View style={styles.card}>
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="İpucunu kapat"
        onPress={() => void dismissTip(id)}
        style={styles.close}
      >
        <Text style={styles.closeText}>Anladım</Text>
      </Pressable>
    </View>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 12,
    padding: 16,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  copy: { gap: 4 },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  message: { ...mobileTheme.type.body, color: mobileTheme.colors.textSecondary },
  close: { minHeight: mobileTheme.touchTarget.min, justifyContent: "center", alignSelf: "flex-start" },
  closeText: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep },
}));
