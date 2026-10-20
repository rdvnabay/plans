import { Ionicons } from "@expo/vector-icons";
import { onlineManager } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { Text, View } from "react-native";
import { OFFLINE_MESSAGE } from "@/api/errors";
import { mobileTheme, themedStyles } from "@/theme";

const subscribe = (listener: () => void) => onlineManager.subscribe(listener);
const getIsOnline = () => onlineManager.isOnline();

/** Çevrimdışıyken ekranın üstünde ince bant (ui-ux §11); duyuru `onlineStatus`'tan bir kez yapılır. */
export function OfflineBanner() {
  const isOnline = useSyncExternalStore(subscribe, getIsOnline);
  if (isOnline) return null;
  return (
    <View style={styles.banner}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Ionicons name="cloud-offline-outline" size={16} color={mobileTheme.colors.textSecondary} />
      </View>
      <Text style={styles.text}>{OFFLINE_MESSAGE}</Text>
    </View>
  );
}

const styles = themedStyles(() => ({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
    paddingHorizontal: mobileTheme.spacing.md,
    paddingVertical: mobileTheme.spacing.xs,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  text: { flex: 1, ...mobileTheme.type.label, color: mobileTheme.colors.text },
}));
