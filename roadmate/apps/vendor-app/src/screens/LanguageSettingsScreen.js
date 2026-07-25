import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { Theme } from '../utils/theme';
import VendorHeader from '../components/VendorHeader';
import VendorCard from '../components/VendorCard';
import { settingsService } from '../services/settingsService';

export default function LanguageSettingsScreen({ navigation }) {
  const [selectedLang, setSelectedLang] = useState(settingsService.getLanguage());

  const languages = [
    { code: 'English', nativeName: 'English', sub: 'Default app language' },
    { code: 'Marathi', nativeName: 'मराठी (Marathi)', sub: 'regional language' },
    { code: 'Hindi', nativeName: 'हिन्दी (Hindi)', sub: 'national language' },
  ];

  const handleSelect = (langCode) => {
    setSelectedLang(langCode);
    settingsService.updateLanguage(langCode);
  };

  return (
    <View style={styles.container}>
      <VendorHeader
        title="Language Preferences"
        subtitle="Select your preferred application display language"
        onBack={() => navigation.goBack()}
      />

      <ScrollView style={styles.scrollBody} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <VendorCard elevated title="SUPPORTED LANGUAGES">
          {languages.map((lang, idx) => {
            const active = selectedLang === lang.code;
            return (
              <TouchableOpacity
                key={lang.code}
                onPress={() => handleSelect(lang.code)}
                style={[styles.row, idx > 0 ? styles.borderTop : null]}
                activeOpacity={0.75}
              >
                <View>
                  <Text style={[styles.langName, active ? styles.langActive : null]}>
                    {lang.nativeName}
                  </Text>
                  <Text style={styles.langSub}>{lang.sub}</Text>
                </View>

                {active && <Ionicons name="checkmark-circle" size={20} color={Theme.colors.primary} />}
              </TouchableOpacity>
            );
          })}
        </VendorCard>

        <View style={styles.infoBox}>
          <Feather name="info" size={14} color={Theme.colors.primary} />
          <Text style={styles.infoText}>
            Selected language preference is saved to your account session. Translation dictionary structure is ready for upcoming localization updates.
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
  },
  borderTop: {
    borderTopWidth: 1,
    borderColor: Theme.colors.borderLight,
  },
  langName: {
    fontSize: 15,
    fontWeight: '700',
    color: Theme.colors.textPrimary,
  },
  langActive: {
    color: Theme.colors.primary,
    fontWeight: '800',
  },
  langSub: {
    fontSize: 11,
    color: Theme.colors.textMuted,
    marginTop: 2,
  },
  infoBox: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: Theme.colors.primaryLight,
    borderWidth: 1,
    borderColor: Theme.colors.primaryBorder,
    borderRadius: Theme.borderRadius.large,
    padding: 12,
    marginTop: 16,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: Theme.colors.textSecondary,
    lineHeight: 17,
  },
});
