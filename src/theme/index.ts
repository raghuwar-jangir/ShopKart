export const COLORS = {
  primary: '#f97316',
  primaryLight: '#fff7ed',
  primaryDark: '#ea580c',

  white: '#ffffff',
  background: '#f1f5f9', // page background (light gray)
  surface: '#ffffff', // card background

  text: '#1e293b', // main text — very dark blue-gray
  textMuted: '#64748b', // secondary text
  textHint: '#94a3b8', // placeholder / disabled

  border: '#e2e8f0', // subtle borders

  success: '#16a34a',
  successLight: '#dcfce7',
  danger: '#ef4444',
  dangerLight: '#fee2e2',

  ratingYellow: '#f59e0b',
  overlay: 'rgba(0,0,0,0.4)',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const FONT_SIZE = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const FONT_WEIGHT = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const SHADOW = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3, // Android shadow
  },
};
