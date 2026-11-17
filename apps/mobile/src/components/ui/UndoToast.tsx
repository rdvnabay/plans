import { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { mobileTheme, themedStyles } from "@/theme";

export type UndoToastState = { id: string; message: string; onUndo?: () => void } | null;

type UndoToastProps = {
  toast: UndoToastState;
  onDismiss: () => void;
  /** Görünme süresi (ms). */
  duration?: number;
  /** Alt kenardan özel uzaklık (ör. FAB/dock üstü). Belirtilmezse güvenli alan + 16 kullanılır. */
  bottomOffset?: number;
};

/** Ekranın altında kısa bildirim; "Geri al" süresi dolunca kendiliğinden kapanır. */
export function UndoToast({ toast, onDismiss, duration = 5000, bottomOffset }: UndoToastProps) {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(onDismiss, duration);
    return () => clearTimeout(timer);
  }, [toast, onDismiss, duration]);

  if (!toast) return null;
  return (
    <View
      pointerEvents="box-none"
      style={[styles.host, { bottom: bottomOffset ?? insets.bottom + mobileTheme.spacing.md }]}
    >
      <View style={styles.toast} accessibilityLiveRegion="polite" accessibilityRole="alert">
        <Text style={styles.message}>{toast.message}</Text>
        {toast.onUndo ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              toast.onUndo?.();
              onDismiss();
            }}
            hitSlop={8}
            style={styles.action}
          >
            <Text style={styles.actionText}>Geri al</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  host: { position: "absolute", left: 16, right: 16, zIndex: 60, elevation: 12 },
  toast: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingLeft: 16,
    paddingRight: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primaryDeep,
    ...mobileTheme.shadow.raised,
  },
  message: { flex: 1, ...mobileTheme.type.label, color: mobileTheme.colors.accentSoft, paddingVertical: 10 },
  action: { minHeight: mobileTheme.touchTarget.min, justifyContent: "center", paddingHorizontal: 12 },
  actionText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.onPrimary, textDecorationLine: "underline" },
}));
