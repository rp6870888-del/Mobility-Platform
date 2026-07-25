// Shared UI style token variables for Roadmate Vendor App (Matching Customer App Premium Blue Theme)
export const Theme = {
  colors: {
    // Primary Blue Palette
    primary: '#2563EB', // Primary Blue
    primaryHover: '#1D4ED8', // Primary Blue Hover / Pressed
    primaryLight: '#EFF6FF', // Secondary Background / Soft Blue tint
    lightBlue: '#DBEAFE', // Light Blue border / tint
    primaryBorder: '#BFDBFE',
    primaryGlow: 'rgba(37, 99, 235, 0.12)',

    // Background & Surfaces
    background: '#F8FAFC',
    secondaryBackground: '#EFF6FF',
    surface: '#FFFFFF',
    cardBackground: '#FFFFFF',
    border: '#E2E8F0',
    borderLight: '#F1F5F9',
    inputBorder: '#E2E8F0',
    inputFocusBorder: '#2563EB',

    // Text Colors
    textPrimary: '#111827',
    textSecondary: '#64748B',
    textMuted: '#94A3B8',

    // Status Colors
    success: '#22C55E',
    successDark: '#16A34A',
    successLight: '#F0FDF4',
    successBorder: '#BBF7D0',

    danger: '#EF4444',
    dangerDark: '#DC2626',
    dangerLight: '#FEF2F2',
    dangerBorder: '#FECACA',

    warning: '#F59E0B',
    warningDark: '#D97706',
    warningLight: '#FEF3C7',
    warningBorder: '#FDE68A',
  },

  borderRadius: {
    small: 8,
    medium: 12,
    large: 16,
    xl: 20,
    xxl: 24,
    round: 9999,
  },

  shadows: {
    sm: {
      shadowColor: '#2563EB',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 6,
      elevation: 2,
    },
    md: {
      shadowColor: '#2563EB',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.07,
      shadowRadius: 16,
      elevation: 4,
    },
    lg: {
      shadowColor: '#2563EB',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.12,
      shadowRadius: 24,
      elevation: 8,
    },
  },
};
