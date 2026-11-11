import type { ReactNode } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { IconButton } from "@/components/ui/IconButton";
import { mobileTheme, themedStyles } from "@/theme";

export type ScreenHeaderProps = {
  title: string;
  /** Başlığın üstündeki küçük satır (ör. tarih, kategori). */
  eyebrow?: string;
  /** Başlığın altındaki açıklama metni. */
  subtitle?: string;
  /** Başlığın sağındaki eylem (ör. profil, ekle, butonlar). */
  trailing?: ReactNode;
  /** Yığın ekranlarında geri düğmesi gösterir. */
  showBack?: boolean;
  /** Özel geri dönüş eylemi. Belirtilmezse router.back() veya anasayfaya döner. */
  onBack?: () => void;
  /**
   * Başlık yerleşim modu:
   * - "large": Ana sekmeler için (tarih üstte, büyük başlık, sağda aksiyon).
   * - "inline": Alt/Stack ekranlar için (sol geri tuşu + yan yana başlık + sağ aksiyon).
   * Belirtilmezse showBack true ise "inline", false ise "large" kullanılır.
   */
  variant?: "large" | "inline";
  /** Başlığa tıklandığında menü/seçici açmak için eylem. Verilirse başlığın yanına chevron ikonu eklenir. */
  onTitlePress?: () => void;
  /** Başlık tıklama erişilebilirlik ipucu. */
  titlePressHint?: string;
};

export function ScreenHeader({
  title,
  eyebrow,
  subtitle,
  trailing,
  showBack = false,
  onBack,
  variant,
  onTitlePress,
  titlePressHint,
}: ScreenHeaderProps) {
  const mode = variant ?? (showBack ? "inline" : "large");
  const handleBack = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace("/")));

  const renderTitleContent = (isInline: boolean) => {
    const titleStyle = isInline ? styles.inlineTitle : styles.largeTitle;
    if (onTitlePress) {
      return (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={title}
          accessibilityHint={titlePressHint}
          onPress={onTitlePress}
          hitSlop={6}
          style={({ pressed }) => [styles.titlePressable, pressed && styles.pressed]}
        >
          <Text accessibilityRole="header" numberOfLines={1} style={titleStyle}>
            {title}
          </Text>
          <Ionicons
            name="chevron-down"
            size={isInline ? 18 : 20}
            color={mobileTheme.colors.textSecondary}
          />
        </Pressable>
      );
    }
    return (
      <Text accessibilityRole="header" numberOfLines={isInline ? 1 : undefined} style={titleStyle}>
        {title}
      </Text>
    );
  };

  if (mode === "inline") {
    return (
      <View style={styles.inlineContainer}>
        <View style={styles.inlineLeft}>
          {showBack ? (
            <View style={styles.inlineBack}>
              <IconButton
                icon="arrow-back"
                label="Geri"
                variant="plain"
                onPress={handleBack}
              />
            </View>
          ) : null}
          <View style={styles.inlineCopy}>
            {eyebrow ? <Text style={styles.inlineEyebrow}>{eyebrow}</Text> : null}
            {renderTitleContent(true)}
            {subtitle ? (
              <Text numberOfLines={1} style={styles.inlineSubtitle}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>
        {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
      </View>
    );
  }

  return (
    <View style={styles.largeContainer}>
      {showBack ? (
        <View style={styles.largeBack}>
          <IconButton
            icon="arrow-back"
            label="Geri"
            variant="plain"
            onPress={handleBack}
          />
        </View>
      ) : null}
      <View style={styles.largeRow}>
        <View style={styles.largeCopy}>
          {eyebrow ? <Text style={styles.largeEyebrow}>{eyebrow}</Text> : null}
          {renderTitleContent(false)}
        </View>
        {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
      </View>
      {subtitle ? <Text style={styles.largeSubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  // Ortak Tıklanabilir Başlık
  titlePressable: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
  },
  pressed: {
    opacity: 0.7,
  },

  // Inline Mod (Kompakt / Stack)
  inlineContainer: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  inlineLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  inlineBack: {
    marginLeft: -10,
  },
  inlineCopy: {
    flex: 1,
    justifyContent: "center",
    gap: 2,
  },
  inlineEyebrow: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.primary,
    textTransform: "capitalize",
    fontWeight: "600",
  },
  inlineTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  inlineSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },

  // Large Mod (Geniş / Ana Sekmeler)
  largeContainer: {
    gap: 6,
  },
  largeBack: {
    marginLeft: -10,
    marginBottom: -4,
  },
  largeRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
  },
  largeCopy: {
    flex: 1,
    gap: 2,
  },
  largeEyebrow: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.primary,
    textTransform: "capitalize",
  },
  largeTitle: {
    ...mobileTheme.type.title,
    color: mobileTheme.colors.text,
    letterSpacing: -0.5,
  },
  largeSubtitle: {
    ...mobileTheme.type.body,
    color: mobileTheme.colors.textSecondary,
  },

  // Ortak Trailing
  trailing: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
}));
