export const mobileTheme = {
  colors: {
    background: "#F6F8F5",
    surface: "#FFFFFF",
    surfaceRaised: "#EFF5F0",
    surfaceSoft: "#E6F4EA",
    border: "#DCE6DE",
    text: "#15271D",
    textSecondary: "#596B60",
    textMuted: "#7E8D83",
    primary: "#16803D",
    primaryDeep: "#0F5F2E",
    primarySoft: "#E6F4EA",
    onPrimary: "#FFFFFF",
    warning: "#B45309",
    danger: "#B42318",
  },
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 40 },
  radius: { sm: 12, md: 18, lg: 24, xl: 30, full: 999 },
  shadow: {
    card: {
      shadowColor: "#153522",
      shadowOpacity: 0.055,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 5 },
      elevation: 2,
    },
  },
} as const;
