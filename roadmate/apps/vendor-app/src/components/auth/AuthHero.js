import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { brandingConfig } from '../../utils/brandingConfig';

export default function AuthHero({
  title = brandingConfig.appName,
  subtitle = brandingConfig.portalTitle,
  tagline,
  onBack,
  iconName = 'storefront-outline',
}) {
  return (
    <View style={styles.heroContainer}>
      {/* Soft Ambient Decorative Circles */}
      <View style={styles.decorCircle1} />
      <View style={styles.decorCircle2} />

      {/* Top Bar for Back Navigation if present */}
      {onBack ? (
        <View style={styles.topBar}>
          <TouchableOpacity onPress={onBack} style={styles.backButton} activeOpacity={0.75}>
            <Feather name="arrow-left" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      ) : null}

      {/* Hero Branding Section */}
      <View style={styles.brandContent}>
        {/* Rounded Icon Badge */}
        <View style={styles.iconCircle}>
          <MaterialCommunityIcons name={iconName} size={32} color="#2563EB" />
        </View>

        {/* Branding Titles */}
        <Text style={styles.brandTitle}>{title}</Text>

        <View style={styles.portalTagPill}>
          <Text style={styles.portalTagText}>{subtitle.toUpperCase()}</Text>
        </View>

        {tagline ? <Text style={styles.taglineText}>{tagline}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroContainer: {
    width: '100%',
    backgroundColor: '#2F66E8', // Royal Blue matching Customer App
    paddingTop: 48,
    paddingBottom: 44,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  decorCircle1: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  decorCircle2: {
    position: 'absolute',
    bottom: -60,
    left: -60,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  topBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandContent: {
    alignItems: 'center',
    width: '100%',
    zIndex: 2,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  portalTagPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingVertical: 3,
    paddingHorizontal: 12,
    borderRadius: 999,
    marginTop: 6,
    marginBottom: 8,
  },
  portalTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#E0EAFF',
    letterSpacing: 1.2,
  },
  taglineText: {
    fontSize: 13,
    color: '#DBEAFE',
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 4,
    paddingHorizontal: 16,
    fontWeight: '500',
  },
});
