import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Theme } from '../utils/theme';
import VendorHeader from '../components/VendorHeader';
import VendorCard from '../components/VendorCard';
import { settingsService } from '../services/settingsService';

export default function PrivacySettingsScreen({ navigation }) {
  const [settings, setSettings] = useState(settingsService.getPrivacySettings());
  const [savedBanner, setSavedBanner] = useState(false);

  const toggleSetting = (key) => {
    const next = { ...settings, [key]: !settings[key] };
    setSettings(next);
    settingsService.updatePrivacySettings(next);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 1500);
  };

  const options = [
    { key: 'showPhone', title: 'Show Business Phone Number', desc: 'Display phone number on public customer search' },
    { key: 'showEmail', title: 'Show Business Email', desc: 'Allow customers to view partner business email' },
    { key: 'shareLocation', title: 'Share Real-Time Location', desc: 'Show precise garage GPS location for nearby customers' },
    { key: 'allowCustomerContact', title: 'Allow Direct Customer WhatsApp', desc: 'Enable instant WhatsApp button on visitor listings' },
  ];

  return (
    <View style={styles.container}>
      <VendorHeader
        title="Privacy Settings"
        subtitle="Manage public visibility & contact permissions"
        onBack={() => navigation.goBack()}
      />

      <ScrollView style={styles.scrollBody} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {savedBanner ? (
          <View style={styles.savedBanner}>
            <Feather name="shield" size={16} color={Theme.colors.primary} />
            <Text style={styles.savedText}>Privacy preferences updated!</Text>
          </View>
        ) : null}

        <VendorCard elevated title="PUBLIC VISIBILITY & CONTACT">
          {options.map((opt, idx) => (
            <View key={opt.key} style={[styles.row, idx > 0 ? styles.borderTop : null]}>
              <View style={styles.textCol}>
                <Text style={styles.optTitle}>{opt.title}</Text>
                <Text style={styles.optDesc}>{opt.desc}</Text>
              </View>

              <Switch
                value={settings[opt.key]}
                onValueChange={() => toggleSetting(opt.key)}
                trackColor={{ false: Theme.colors.border, true: Theme.colors.primaryBorder }}
                thumbColor={settings[opt.key] ? Theme.colors.primary : '#FFFFFF'}
              />
            </View>
          ))}
        </VendorCard>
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
  savedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Theme.colors.primaryLight,
    borderColor: Theme.colors.primaryBorder,
    borderWidth: 1,
    borderRadius: Theme.borderRadius.large,
    padding: 10,
    marginBottom: 14,
  },
  savedText: {
    fontSize: 12,
    fontWeight: '700',
    color: Theme.colors.primary,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  borderTop: {
    borderTopWidth: 1,
    borderColor: Theme.colors.borderLight,
  },
  textCol: {
    flex: 1,
    paddingRight: 12,
  },
  optTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Theme.colors.textPrimary,
  },
  optDesc: {
    fontSize: 11,
    color: Theme.colors.textMuted,
    marginTop: 2,
  },
});
