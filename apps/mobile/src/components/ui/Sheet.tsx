import { useEffect, useState, type PropsWithChildren, type ReactNode } from "react";
import {
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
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

/** Klavye açıldığında panel ile klavye arasında bırakılan emniyet marjini (WhatsApp benzeri nefes payı). */
const KEYBOARD_GAP = 12;

/** Alttan açılan panel: başparmak bölgesinde düzenleme ve hızlı formlar için. */
export function Sheet({ visible, title = "", onClose, header, showClose = true, children }: SheetProps) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    if (!visible) return;

    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, e => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
      setKeyboardHeight(0);
    };
  }, [visible]);

  const activeKeyboardHeight = visible ? keyboardHeight : 0;
  const isKeyboardOpen = activeKeyboardHeight > 0;
  const keyboardLift = isKeyboardOpen ? activeKeyboardHeight + KEYBOARD_GAP : 0;
  const topOffset = Math.max(insets.top, 24) + 56;
  const sheetMaxHeight = isKeyboardOpen ? Math.max(200, windowHeight - keyboardLift - topOffset) : "75%";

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
        <View style={[styles.avoider, { paddingBottom: keyboardLift }]}>
          <View
            accessibilityViewIsModal
            style={[
              styles.sheet,
              {
                marginTop: topOffset,
                maxHeight: sheetMaxHeight,
                paddingBottom: isKeyboardOpen ? 16 : Math.max(insets.bottom, 12),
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
                {showClose ? <IconButton icon="close" label="Kapat" variant="plain" onPress={onClose} /> : null}
              </View>
            )}
            <ScrollView
              style={styles.scroll}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              automaticallyAdjustKeyboardInsets
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.content}
            >
              {children}
            </ScrollView>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = themedStyles(() => ({
  root: { flex: 1, justifyContent: "flex-end" },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: mobileTheme.colors.scrim },
  avoider: { flex: 1, justifyContent: "flex-end" },
  scroll: { flexShrink: 1 },
  sheet: {
    flexShrink: 1,
    paddingHorizontal: 18,
    paddingTop: 8,
    borderTopLeftRadius: mobileTheme.radius.xl,
    borderTopRightRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.background,
  },
  handle: {
    alignSelf: "center",
    width: 36,
    height: 4,
    marginBottom: 6,
    borderRadius: 2,
    backgroundColor: mobileTheme.colors.border,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 32,
    marginBottom: 2,
  },
  title: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  content: { gap: 12, paddingBottom: 16 },
}));
