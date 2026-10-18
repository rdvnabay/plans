import type { ReactNode } from "react";
import { router } from "expo-router";
import { Text, View } from "react-native";
import { IconButton } from "@/components/ui/IconButton";
import { mobileTheme, themedStyles } from "@/theme";

type ScreenHeaderProps = {
  title: string;
  /** Başlığın üstündeki küçük satır (ör. tarih). */
  eyebrow?: string;
  subtitle?: string;
  /** Başlığın sağındaki eylem (ör. profil, ekle). */
  trailing?: ReactNode;
  /** Yığın ekranlarında geri düğmesi gösterir. */
  showBack?: boolean;
};

export function ScreenHeader({ title, eyebrow, subtitle, trailing, showBack = false }: ScreenHeaderProps) {
  return (
    <View style={styles.container}>
      {showBack ? (
        <View style={styles.back}>
          <IconButton
            icon="arrow-back"
            label="Geri"
            variant="plain"
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
          />
        </View>
      ) : null}
      <View style={styles.row}>
        <View style={styles.copy}>
          {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
        </View>
        {trailing}
      </View>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: { gap: 6 },
  back: { marginLeft: -12, marginBottom: -4 },
  row: { flexDirection: "row", alignItems: "flex-end", gap: 12 },
  copy: { flex: 1, gap: 2 },
  eyebrow: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.primary,
    textTransform: "capitalize",
  },
  title: { ...mobileTheme.type.title, color: mobileTheme.colors.text, letterSpacing: -0.5 },
  subtitle: { ...mobileTheme.type.body, color: mobileTheme.colors.textSecondary },
}));
