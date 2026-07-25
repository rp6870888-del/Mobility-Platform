import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Theme } from '../utils/theme';
import VendorHeader from '../components/VendorHeader';
import VendorCard from '../components/VendorCard';
import { brandingConfig } from '../utils/brandingConfig';

export default function AboutAppScreen({ navigation }) {
  const handleOpenLink = (url) => {
    Linking.openURL(url).catch((err) => console.log('Link error:', err));
  };

  return (
    <View style={styles.container}>
      <VendorHeader
        title="About App"
        subtitle="Platform edition & partner licensing"
        onBack={() => navigation.goBack()}
      />

      <ScrollView style={styles.scrollBody} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Main Branding Header Card */}
        <View style={styles.brandHeroCard}>
          <View style={styles.brandIconCircle}>
            <Feather name="shield" size={32} color={Theme.colors.primary} />
          </View>
          <Text style={styles.brandAppName}>{brandingConfig.appName}</Text>
          <Text style={styles.brandPortalTitle}>{brandingConfig.portalTitle}</Text>
          <View style={styles.versionPill}>
            <Text style={styles.versionPillText}>Version {brandingConfig.version}</Text>
          </View>
        </View>

        {/* Platform Overview */}
        <VendorCard elevated title="PLATFORM OVERVIEW">
          <Text style={styles.descriptionText}>{brandingConfig.description}</Text>
        </VendorCard>

        {/* Legal & Policy Links */}
        <VendorCard elevated title="LEGAL & POLICIES">
          <TouchableOpacity
            onPress={() => handleOpenLink(brandingConfig.termsUrl)}
            style={styles.linkRow}
            activeOpacity={0.75}
          >
            <View style={styles.linkLeft}>
              <Feather name="file-text" size={16} color={Theme.colors.primary} />
              <Text style={styles.linkText}>Terms of Partner Service</Text>
            </View>
            <Feather name="external-link" size={14} color={Theme.colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleOpenLink(brandingConfig.privacyUrl)}
            style={[styles.linkRow, styles.borderTop]}
            activeOpacity={0.75}
          >
            <View style={styles.linkLeft}>
              <Feather name="lock" size={16} color={Theme.colors.primary} />
              <Text style={styles.linkText}>Privacy Policy</Text>
            </View>
            <Feather name="external-link" size={14} color={Theme.colors.textMuted} />
          </TouchableOpacity>
        </VendorCard>

        {/* Copyright Footer Card */}
        <View style={styles.copyrightCard}>
          <Text style={styles.copyrightText}>{brandingConfig.copyright}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  brandHeroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Theme.borderRadius.xxl,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Theme.colors.border,
    marginBottom: 16,
    ...Theme.shadows.sm,
  },
  brandIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Theme.colors.primaryLight,
    borderWidth: 1.5,
    borderColor: Theme.colors.primaryBorder,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  brandAppName: {
    fontSize: 22,
    fontWeight: '800',
    color: Theme.colors.textPrimary,
  },
  brandPortalTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: Theme.colors.textSecondary,
    marginTop: 2,
    marginBottom: 10,
  },
  versionPill: {
    backgroundColor: Theme.colors.primaryLight,
    borderWidth: 1,
    borderColor: Theme.colors.primaryBorder,
    borderRadius: Theme.borderRadius.round,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  versionPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: Theme.colors.primary,
  },
  descriptionText: {
    fontSize: 13,
    color: Theme.colors.textSecondary,
    lineHeight: 20,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  borderTop: {
    borderTopWidth: 1,
    borderColor: Theme.colors.borderLight,
  },
  linkLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '700',
    color: Theme.colors.textPrimary,
  },
  copyrightCard: {
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 8,
  },
  copyrightText: {
    fontSize: 11,
    color: Theme.colors.textMuted,
    textAlign: 'center',
  },
});
