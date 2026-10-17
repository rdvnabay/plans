import { Text, TextInput, View, type TextInputProps } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

type TextFieldProps = Omit<TextInputProps, "style"> & {
  label: string;
  error?: string;
  /** Büyük ve ortalanmış değer (ör. tutar girişi). */
  emphasized?: boolean;
};

export function TextField({ label, error, emphasized = false, ...inputProps }: TextFieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={mobileTheme.colors.textMuted}
        {...inputProps}
        style={[styles.input, emphasized && styles.emphasized, error ? styles.inputError : null]}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  field: { gap: 8 },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  input: {
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    color: mobileTheme.colors.text,
    ...mobileTheme.type.body,
  },
  emphasized: { minHeight: 64, textAlign: "center", ...mobileTheme.type.title, fontVariant: ["tabular-nums"] },
  inputError: { borderColor: mobileTheme.colors.danger },
  error: { ...mobileTheme.type.caption, color: mobileTheme.colors.danger },
}));
