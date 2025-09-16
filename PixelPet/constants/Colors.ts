// constants/colors.ts
const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: '#3d2b1f',
    textSecondary: '#666',
    background: '#fff9ed',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,


    // Colors from your styles
    primary: '#f2c14e',      // Button background
    secondary: '#5cadad',   // statusbar
    buttonText: '#3d2b1f',   // Button text color
    headerText: '#3d2b1f',      // Header text
    subheaderText: '#3d2b1f',   // Subheader text
    statusText: '#3d2b1f',      // Status text
    petContainerBg: 'transparent', // Changed from '#D5E5F2' to match your commented out line
    placeholderBg: '#fff29e', // Placeholder background

  },
  dark: {
    text: '#ECEDEE',
    textSecondary: '#9BA1A6',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,

    // Dark mode versions of your colors
    primary: '#d9a93e',      // Darker version of button color
    buttonText: '#e0d6c9',   // Lighter button text for dark mode
    headerText: '#ECEDEE',   // Header text (same as main text)
    subheaderText: '#9BA1A6', // Subheader text
    statusText: '#ECEDEE',   // Status text
    petContainerBg: '#1a2d3d', // Dark mode equivalent
    placeholderBg: '#d280b2', // Darker placeholder
  },
};