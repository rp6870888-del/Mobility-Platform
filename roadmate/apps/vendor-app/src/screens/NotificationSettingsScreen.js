import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Theme } from '../utils/theme';
import VendorHeader from '../components/VendorHeader';
import VendorCard from '../components/VendorCard';
import { settingsService } from '../services/settingsService';

export default function NotificationSettingsScreen({ navigation }) {
  const [settings, setSettings] = useState(settingsService.getNotificationSettings());
  const [savedBanner, setSavedBanner] = useState(false);

  const toggleSetting = (key) => {
    const next = { ...settings, [key]: !settings[key] };
    setSettings(next);
    settingsService.updateNotificationSettings(next);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 1500);
  };

  const options = [
    { key: 'bookingRequests', title: 'New Booking Requests', desc: 'Instant soundboard & lead push alerts' },
    { key: 'statusUpdates', title: 'Booking Status Updates', desc: 'Alerts when customers update service status' },
    { key: 'customerMessages', title: 'Customer Messages', desc: 'Direct chat & enquiry notifications' },
    { key: 'verificationUpdates', title: 'Verification Updates', desc: 'Alerts when document verification status changes' },
    { key: 'serviceAlerts', title: 'Service Listing Updates', desc: 'Urgent breakdown recovery & service listing updates' },
    { key: 'promotions', title: 'System Announcements', desc: 'Partner updates & RoadMate platform features' },
  ];

  return (
    <View style={styles.container}>
      <VendorHeader
        title="Notification Settings"
        subtitle="Manage instant alert sounds & push notifications"
        onBack={() => navigation.goBack()}
      />

      <ScrollView style={styles.scrollBody} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {savedBanner ? (
          <View style={styles.savedBanner}>
            <Feather name="check-circle" size={16} color={Theme.colors.success} />
            <Text style={styles.savedText}>Notification preferences saved!</Text>
          </View>
        ) : null}

        <VendorCard elevated title="ALERT PREFERENCES">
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
    backgroundColor: Theme.colors.successLight,
    borderColor: Theme.colors.successBorder,
    borderWidth: 1,
    borderRadius: Theme.borderRadius.large,
    padding: 10,
    marginBottom: 14,
  },
  savedText: {
    fontSize: 12,
    fontWeight: '700',
    color: Theme.colors.successDark,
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
