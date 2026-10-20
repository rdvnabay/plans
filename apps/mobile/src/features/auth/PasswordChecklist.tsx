import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { passwordRules } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";

/** Şifre koşulları canlı listesi; her satır ekran okuyucuya "tamam/eksik" olarak okunur. */
export function PasswordChecklist({ password }: { password: string }) {
  return (
    <View style={styles.rules}>
      {passwordRules(password).map(rule => (
        <View
          key={rule.key}
          style={styles.rule}
          accessible
          accessibilityLabel={`${rule.label}: ${rule.met ? "tamam" : "eksik"}`}
        >
          <Ionicons
            name={rule.met ? "checkmark-circle" : "ellipse-outline"}
            size={16}
            color={rule.met ? mobileTheme.colors.success : mobileTheme.colors.textMuted}
          />
          <Text style={[styles.ruleText, rule.met && styles.ruleMet]}>{rule.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = themedStyles(() => ({
  rules: { gap: 6 },
  rule: { flexDirection: "row", alignItems: "center", gap: 8 },
  ruleText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  ruleMet: { color: mobileTheme.colors.textSecondary },
}));
