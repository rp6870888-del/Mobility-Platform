import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { Theme } from '../utils/theme';

export default function VendorButton({
  title,
  onPress,
  variant = 'primary', // primary | secondary | outline | danger | success
  disabled = false,
  loading = false,
  icon = null,
  style,
  textStyle,
}) {
  const getButtonStyle = () => {
    if (disabled) return styles.disabledBtn;
    switch (variant) {
      case 'secondary':
      case 'outline':
        return styles.secondaryBtn;
      case 'danger':
        return styles.dangerBtn;
      case 'success':
        return styles.successBtn;
      case 'primary':
      default:
        return styles.primaryBtn;
    }
  };

  const getTextStyle = () => {
    if (disabled) return styles.disabledText;
    switch (variant) {
      case 'secondary':
      case 'outline':
        return styles.secondaryText;
      case 'danger':
        return styles.dangerText;
      case 'success':
        return styles.successText;
      case 'primary':
      default:
        return styles.primaryText;
    }
  };

  return (
    <TouchableOpacity
      disabled={disabled || loading}
      onPress={onPress}
      style={[styles.baseBtn, getButtonStyle(), style]}
      activeOpacity={0.88}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variant === 'secondary' || variant === 'outline' ? Theme.colors.primary : '#FFFFFF'} />
      ) : (
        <View style={styles.contentRow}>
          {icon && <View style={styles.iconBox}>{icon}</View>}
          <Text style={[styles.baseText, getTextStyle(), textStyle]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  baseBtn: {
    width: '100%',
    height: 52,
    borderRadius: Theme.borderRadius.large,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  iconBox: {
    marginRight: 2,
  },
  baseText: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  primaryBtn: {
    backgroundColor: Theme.colors.primary,
    ...Theme.shadows.sm,
  },
  primaryText: {
    color: '#FFFFFF',
  },
  secondaryBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: Theme.colors.primary,
  },
  secondaryText: {
    color: Theme.colors.primary,
    fontWeight: '800',
  },
  dangerBtn: {
    backgroundColor: Theme.colors.dangerLight,
    borderWidth: 1,
    borderColor: Theme.colors.dangerBorder,
  },
  dangerText: {
    color: Theme.colors.danger,
  },
  successBtn: {
    backgroundColor: Theme.colors.success,
    ...Theme.shadows.sm,
  },
  successText: {
    color: '#FFFFFF',
  },
  disabledBtn: {
    backgroundColor: '#E2E8F0',
    elevation: 0,
  },
  disabledText: {
    color: '#94A3B8',
  },
});
