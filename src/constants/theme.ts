/**
 * Premium Design System for GateKeeper AI
 * Professional Security SaaS Theme
 */

export const Colors = {
  // Primary Brand Colors
  primary: '#1a73e8', // Google Blue - Professional & Trustworthy
  primaryDark: '#1557b0',
  primaryLight: '#4285f4',
  
  // Accent Colors
  accent: '#34a853', // Success/Active
  warning: '#fbbc04',
  error: '#ea4335',
  
  // Neutral Colors
  background: '#f8f9fa',
  surface: '#ffffff',
  surfaceElevated: '#ffffff',
  
  // Text Colors
  textPrimary: '#202124',
  textSecondary: '#5f6368',
  textTertiary: '#80868b',
  textDisabled: '#dadce0',
  
  // Border Colors
  border: '#e8eaed',
  borderLight: '#f1f3f4',
  divider: '#dadce0',
  
  // Status Colors
  success: '#34a853',
  successLight: '#e8f5e9',
  info: '#1a73e8',
  infoLight: '#e8f0fe',
  warningLight: '#fef7e0',
  errorLight: '#fce8e6',
};

export const Typography = {
  // Font Families
  fontFamily: {
    regular: 'System',
    medium: 'System',
    bold: 'System',
  },
  
  // Font Sizes
  fontSize: {
    xs: 10,
    sm: 12,
    base: 14,
    md: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 28,
    '4xl': 32,
  },
  
  // Font Weights
  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  
  // Line Heights
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  full: 9999,
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
  },
};

export const Theme = {
  colors: Colors,
  typography: Typography,
  spacing: Spacing,
  borderRadius: BorderRadius,
  shadows: Shadows,
};
