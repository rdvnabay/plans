import type { PropsWithChildren, ReactNode } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconButton } from "@/components/ui/IconButton";
import { mobileTheme, themedStyles } from "@/theme";

type SheetProps = PropsWithChildren<{
  visible: boolean;
  title?: string;
  onClose: () => void;
  header?: ReactNode;
  showClose?: boolean;
}>;

/** Alttan açılan panel: başparmak bölgesinde düzenleme ve hızlı formlar için. */
export function Sheet({ visible, title = "", onClose, header, showClose = true, children }: SheetProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <View style={styles.root}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Paneli kapat"
          onPress={onClose}
          style={styles.scrim}
        />
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.avoider}>
          <View
            accessibilityViewIsModal
            style={[
              styles.sheet,
              {
                marginTop: Math.max(insets.top, 24) + 16,
                paddingBottom: Math.max(insets.bottom, 16),
              },
            ]}
          >
            <View style={styles.handle} />
            {header !== undefined ? (
              header
            ) : (
              <View style={styles.header}>
                <Text accessibilityRole="header" style={styles.title}>
                  {title}
                </Text>
                {showClose ? (
                  <IconButton icon="close" label="Kapat" variant="plain" onPress={onClose} />
                ) : null}
              </View>
            )}
            <ScrollView
              style={styles.scroll}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.content}
            >
              {children}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = themedStyles(() => ({
  root: { flex: 1, justifyContent: "flex-end" },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: mobileTheme.colors.scrim },
  // KAV must occupy the available window height so Android can resize it when the keyboard opens.
  // The sheet then stays above the keyboard and its content remains scrollable.
  avoider: { flex: 1, justifyContent: "flex-end" },
  scroll: { flexShrink: 1 },
  sheet: {
    flexShrink: 1,
    maxHeight: "90%",
    paddingHorizontal: 20,
    paddingTop: 10,
    borderTopLeftRadius: mobileTheme.radius.xl,
    borderTopRightRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.background,
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    marginBottom: 8,
    borderRadius: 2,
    backgroundColor: mobileTheme.colors.border,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 36,
    marginBottom: 4,
  },
  title: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  content: { gap: 16, paddingBottom: 8 },
}));
