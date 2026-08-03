import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Theme } from '../utils/theme';
import VendorHeader from '../components/VendorHeader';
import VendorCard from '../components/VendorCard';
import { brandingConfig } from '../utils/brandingConfig';

export default function AccountSettingsScreen({ navigation }) {
  const settingsOptions = [
    { key: 'ChangePassword', title: 'Change Password', desc: 'Update account login password', icon: 'lock' },
    { key: 'NotificationSettings', title: 'Notification Settings', desc: 'Booking leads, sound alerts & messages', icon: 'bell' },
    { key: 'PrivacySettings', title: 'Privacy Settings', desc: 'Phone, email & location visibility', icon: 'shield' },
    { key: 'HelpSupport', title: 'Help & Support', desc: 'FAQs, contact hotline & report problem', icon: 'help-circle' },
    { key: 'AboutApp', title: 'About the App', desc: `${brandingConfig.appName} ${brandingConfig.portalTitle}`, icon: 'info' },
  ];

  return (
    <View style={styles.container}>
      <VendorHeader
        title="Account Settings"
        subtitle="Preferences, security & app configuration"
        onBack={() => navigation.goBack()}
      />

      <ScrollView style={styles.scrollBody} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <VendorCard elevated title="SECURITY & PREFERENCES">
          {settingsOptions.map((opt, idx) => (
            <TouchableOpacity
              key={opt.key}
              style={[styles.row, idx > 0 ? styles.borderTop : null]}
              onPress={() => navigation.navigate(opt.key)}
              activeOpacity={0.75}
            >
              <View style={styles.leftCol}>
                <View style={styles.iconCircle}>
                  <Feather name={opt.icon} size={16} color={Theme.colors.primary} />
                </View>
                <View>
                  <Text style={styles.optionTitle}>{opt.title}</Text>
                  <Text style={styles.optionDesc}>{opt.desc}</Text>
                </View>
              </View>
              <Feather name="chevron-right" size={16} color={Theme.colors.textMuted} />
            </TouchableOpacity>
          ))}
        </VendorCard>

        {/* App Version Info Footer Card */}
        <View style={styles.versionCard}>
          <Feather name="layers" size={16} color={Theme.colors.primary} />
          <Text style={styles.versionText}>
            App Version: <Text style={styles.versionBold}>v{brandingConfig.version}</Text>
          </Text>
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  borderTop: {
    borderTopWidth: 1,
    borderColor: Theme.colors.borderLight,
  },
  leftCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: Theme.borderRadius.medium,
    backgroundColor: Theme.colors.primaryLight,
    borderWidth: 1,
    borderColor: Theme.colors.primaryBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Theme.colors.textPrimary,
  },
  optionDesc: {
    fontSize: 11,
    color: Theme.colors.textMuted,
    marginTop: 2,
  },
  versionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Theme.colors.border,
    borderRadius: Theme.borderRadius.xl,
    padding: 14,
    marginTop: 12,
    ...Theme.shadows.sm,
  },
  versionText: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
  },
  versionBold: {
    fontWeight: '800',
    color: Theme.colors.primary,
  },
});
