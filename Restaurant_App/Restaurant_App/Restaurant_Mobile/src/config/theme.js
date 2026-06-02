import { DefaultTheme } from "react-native-paper";

export const colors = {
  // Primary Colors
  primary: "#0091ea",
  secondary: "#6c757d",
  success: "#1cbb8c",
  info: "#17a2b8",
  warning: "#fcb92c",
  danger: "#dc3545",
  light: "#f5f7fb",
  dark: "#212529",

  // Gray Scale
  gray100: "#f8f9fa",
  gray200: "#e9ecef",
  gray300: "#dee2e6",
  gray400: "#ced4da",
  gray500: "#adb5bd",
  gray600: "#6c757d",
  gray700: "#495057",
  gray800: "#343a40",
  gray900: "#212529",

  // Special Colors
  accent: "#0091ea",
  black: "#000",
  white: "#fff",
  textColor: "#333",

  // Sidebar Colors
  sidebarBg: "#222E3C",
  sidebarLinkBg: "#222E3C",
  sidebarLinkColor: "rgba(233, 236, 239, 0.5)",
  sidebarLinkHoverColor: "rgba(233, 236, 239, 0.75)",
  sidebarLinkActiveColor: "#e9ecef",

  // Payment & Cart Colors
  paymentColor: "#990009",
  cartButtonBg: "rgb(199, 125, 77)",

  // Social Media Colors
  facebook: "#3b5998",
  twitter: "#1da1f2",
  google: "#dc4e41",
  youtube: "#f00",
  vimeo: "#1ab7ea",
  dribbble: "#ea4c89",
  github: "#181717",
  instagram: "#e4405f",
  pinterest: "#bd081c",
  flickr: "#0063dc",
  bitbucket: "#0052cc",
};

// Create a Paper theme that uses Montserrat fonts
export const paperTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    accent: colors.accent,
    background: colors.light,
    surface: colors.white,
    error: colors.danger,
    text: colors.textColor,
    onSurface: colors.textColor,
    disabled: colors.gray500,
    placeholder: colors.gray600,
    backdrop: "rgba(0, 0, 0, 0.5)",
    notification: colors.accent,
  },
  fonts: {
    displayLarge: { fontFamily: "Montserrat_400Regular" },
    displayMedium: { fontFamily: "Montserrat_400Regular" },
    displaySmall: { fontFamily: "Montserrat_400Regular" },

    headlineLarge: { fontFamily: "Montserrat_700Bold" },
    headlineMedium: { fontFamily: "Montserrat_700Bold" },
    headlineSmall: { fontFamily: "Montserrat_700Bold" },

    titleLarge: { fontFamily: "Montserrat_600SemiBold" },
    titleMedium: { fontFamily: "Montserrat_600SemiBold" },
    titleSmall: { fontFamily: "Montserrat_600SemiBold" },

    bodyLarge: { fontFamily: "Montserrat_400Regular" },
    bodyMedium: { fontFamily: "Montserrat_400Regular" },
    bodySmall: { fontFamily: "Montserrat_400Regular" },

    labelLarge: { fontFamily: "Montserrat_500Medium" },
    labelMedium: { fontFamily: "Montserrat_500Medium" },
    labelSmall: { fontFamily: "Montserrat_500Medium" },

    regular: { fontFamily: "Montserrat_400Regular" },
    medium: { fontFamily: "Montserrat_500Medium" },
    light: { fontFamily: "Montserrat_300Light" },
    thin: { fontFamily: "Montserrat_100Thin" },
  },
  roundness: 8,
};

export const theme = {
  colors,
  paperTheme,
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 16,
    xl: 24,
  },
  typography: {
    fontFamily: {
      regular: "Montserrat_400Regular",
      medium: "Montserrat_500Medium",
      bold: "Montserrat_700Bold",
      light: "Montserrat_300Light",
      thin: "Montserrat_100Thin",
      semibold: "Montserrat_600SemiBold",
      extrabold: "Montserrat_800ExtraBold",
      black: "Montserrat_900Black",
    },
    fontSize: {
      xs: 12,
      sm: 14,
      md: 16,
      lg: 18,
      xl: 20,
      xxl: 24,
      h1: 32,
      h2: 28,
      h3: 24,
      h4: 20,
    },
  },
  textStyles: {
    h1: {
      fontFamily: "Montserrat_700Bold",
      fontSize: 32,
      lineHeight: 40,
    },
    h2: {
      fontFamily: "Montserrat_700Bold",
      fontSize: 28,
      lineHeight: 36,
    },
    h3: {
      fontFamily: "Montserrat_600SemiBold",
      fontSize: 24,
      lineHeight: 32,
    },
    h4: {
      fontFamily: "Montserrat_600SemiBold",
      fontSize: 20,
      lineHeight: 28,
    },
    h5: {
      fontFamily: "Montserrat_500Medium",
      fontSize: 18,
      lineHeight: 26,
    },
    body1: {
      fontFamily: "Montserrat_400Regular",
      fontSize: 16,
      lineHeight: 24,
    },
    body2: {
      fontFamily: "Montserrat_400Regular",
      fontSize: 14,
      lineHeight: 20,
    },
    button: {
      fontFamily: "Montserrat_600SemiBold",
      fontSize: 14,
      lineHeight: 20,
    },
    caption: {
      fontFamily: "Montserrat_400Regular",
      fontSize: 12,
      lineHeight: 16,
    },
  },
};
