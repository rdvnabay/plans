import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { evaluatePasswordStrength, PASSWORD_MIN_LENGTH } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";

/**
 * Modern şifre rehberi ve güç göstergesi (NIST SP 800-63B).
 * En az 10 karakter kuralını ve şifrenin anlık tahmin gücünü (Zayıf/Orta/Güçlü) 3 kademeli renkli çubukla gösterir.
 */
export function PasswordStrengthIndicator({ password }: { password: string }) {
  const strength = evaluatePasswordStrength(password);
  const isMinLengthMet = password.length >= PASSWORD_MIN_LENGTH;
  const hasInput = password.length > 0;

  const getMeterColor = (segmentIndex: number) => {
    if (!hasInput || strength.score < segmentIndex) {
      return mobileTheme.colors.border;
    }
    if (strength.level === "weak") {
      return mobileTheme.colors.danger;
    }
    if (strength.level === "medium") {
      return mobileTheme.colors.warning;
    }
    return mobileTheme.colors.success;
  };

  const getStrengthTextColor = () => {
    if (!hasInput) return mobileTheme.colors.textMuted;
    if (strength.level === "weak") return mobileTheme.colors.danger;
    if (strength.level === "medium") return mobileTheme.colors.warning;
    return mobileTheme.colors.success;
  };

  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="text"
      accessibilityLabel={`Şifre koşulu: En az ${PASSWORD_MIN_LENGTH} karakter ${
        isMinLengthMet ? "karşılandı" : "karşılanmadı"
      }. Tahmin gücü: ${hasInput ? strength.label : "belirsiz"}.`}
    >
      <View style={styles.topRow}>
        <View style={styles.ruleBadge}>
          <Ionicons
            name={isMinLengthMet ? "checkmark-circle" : "ellipse-outline"}
            size={15}
            color={isMinLengthMet ? mobileTheme.colors.success : mobileTheme.colors.textMuted}
          />
          <Text style={[styles.ruleText, isMinLengthMet && styles.ruleMet]}>En az {PASSWORD_MIN_LENGTH} karakter</Text>
        </View>

        {hasInput ? (
          <Text style={[styles.strengthText, { color: getStrengthTextColor() }]}>{strength.label}</Text>
        ) : null}
      </View>

      <View style={styles.meterTrack}>
        <View style={[styles.meterSegment, { backgroundColor: getMeterColor(1) }]} />
        <View style={[styles.meterSegment, { backgroundColor: getMeterColor(2) }]} />
        <View style={[styles.meterSegment, { backgroundColor: getMeterColor(3) }]} />
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: mobileTheme.spacing.sm,
    marginTop: mobileTheme.spacing.xxs,
    marginBottom: mobileTheme.spacing.xs,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  ruleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  ruleText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  ruleMet: {
    color: mobileTheme.colors.textSecondary,
  },
  strengthText: {
    ...mobileTheme.type.captionStrong,
  },
  meterTrack: {
    flexDirection: "row",
    gap: 6,
    height: 4,
  },
  meterSegment: {
    flex: 1,
    height: 4,
    borderRadius: mobileTheme.radius.xxs,
  },
}));
