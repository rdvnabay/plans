import { Ionicons } from "@expo/vector-icons";
import { AccessibilityInfo, Pressable, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

type DeleteConfirmRowProps = {
  /** Onay sorusunda ve duyuruda geçen ad ("“Koşu” silinsin mi?"). */
  title: string;
  /** "Sil" düğmesinin erişilebilir etiketi ("Koşu kaydını sil"). */
  label: string;
  onCancel: () => void;
  onConfirm: () => void;
  style?: StyleProp<ViewStyle>;
};

/** Satır içi silme onayı: satırın yerini alır; "Vazgeç" satırı geri getirir, "Sil" silip ekran okuyucuya duyurur. */
export function DeleteConfirmRow({ title, label, onCancel, onConfirm, style }: DeleteConfirmRowProps) {
  return (
    <View style={[styles.row, style]} accessibilityLiveRegion="polite">
      <Ionicons name="trash-outline" size={20} color={mobileTheme.colors.danger} style={styles.icon} />
      <Text numberOfLines={2} style={styles.text}>
        “{title}” silinsin mi?
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onCancel}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <Text style={styles.cancelText}>Vazgeç</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() => {
          onConfirm();
          AccessibilityInfo.announceForAccessibility(`${title} silindi`);
        }}
        style={({ pressed }) => [styles.button, styles.deleteButton, pressed && styles.pressed]}
      >
        <Text style={styles.deleteText}>Sil</Text>
      </Pressable>
    </View>
  );
}

const styles = themedStyles(() => ({
  row: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 16,
    paddingRight: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.dangerSoft,
  },
  icon: { marginRight: 2 },
  text: { flex: 1, ...mobileTheme.type.label, color: mobileTheme.colors.text },
  button: {
    minHeight: mobileTheme.touchTarget.min,
    minWidth: 64,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
  },
  deleteButton: { backgroundColor: mobileTheme.colors.danger },
  pressed: { opacity: 0.7 },
  cancelText: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  deleteText: { ...mobileTheme.type.label, color: mobileTheme.colors.onPrimary },
}));
