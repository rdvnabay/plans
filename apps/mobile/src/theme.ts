import { motion, nativeColors, nativeTypography, touchTarget } from "@personalhub/ui-tokens/native";

export const mobileTheme = {
  colors: nativeColors.light,
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 40 },
  radius: { sm: 12, md: 18, lg: 24, xl: 30, full: 999 },
  type: nativeTypography,
  touchTarget,
  motion,
  shadow: {
    card: {
      shadowColor: nativeColors.light.primaryDeep,
      shadowOpacity: 0.055,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 5 },
      elevation: 2,
    },
    raised: {
      shadowColor: nativeColors.light.primaryDeep,
      shadowOpacity: 0.16,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 6 },
      elevation: 8,
    },
  },
} as const;
