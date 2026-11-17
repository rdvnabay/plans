import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { mobileTheme, themedStyles } from "@/theme";

type StoreHowItWorksSheetProps = {
  visible: boolean;
  onClose: () => void;
};

const STEPS: readonly { icon: keyof typeof Ionicons.glyphMap; title: string; detail: string }[] = [
  {
    icon: "compass-outline",
    title: "1. Sana uygun programı seç",
    detail: "Yaşam alanı veya zorluk seviyesine göre filtrele, ayrıntıları incele.",
  },
  {
    icon: "calendar-outline",
    title: "2. Planına tek dokunuşla ekle",
    detail: "Program Akış ekranındaki Gün içinde listene program süresince eklenir.",
  },
  {
    icon: "checkmark-done-outline",
    title: "3. Kendi ritminde düzenle",
    detail: "İstediğin zaman saat atayabilir, tamamlayabilir ya da planından çıkarabilirsin.",
  },
];

/** "Nasıl çalışır?" bağlantısından açılan kısa rehber paneli. */
export function StoreHowItWorksSheet({ visible, onClose }: StoreHowItWorksSheetProps) {
  return (
    <Sheet visible={visible} title="Nasıl çalışır?" onClose={onClose}>
      <View style={styles.container}>
        <Text style={styles.lead}>
          Her hedef büyük bir adımla başlamaz. Küçük rutinlerle başlayıp zamanla kendi düzenini kurabilirsin.
        </Text>

        <View style={styles.steps}>
          {STEPS.map(step => (
            <View key={step.title} style={styles.stepRow}>
              <View style={styles.iconBox}>
                <Ionicons name={step.icon} size={20} color={mobileTheme.colors.primary} />
              </View>
              <View style={styles.stepCopy}>
                <Text style={styles.stepTitle}>{step.title}</Text>
                <Text style={styles.stepDetail}>{step.detail}</Text>
              </View>
            </View>
          ))}
        </View>

        <Button label="Anladım" onPress={onClose} />
      </View>
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: mobileTheme.spacing.md,
  },
  lead: {
    ...mobileTheme.type.body,
    color: mobileTheme.colors.textSecondary,
  },
  steps: {
    gap: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    padding: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  stepCopy: {
    flex: 1,
    gap: mobileTheme.spacing.xxs,
  },
  stepTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  stepDetail: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
}));
