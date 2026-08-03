import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { Theme } from '../utils/theme';
import VendorHeader from '../components/VendorHeader';
import VendorCard from '../components/VendorCard';
import VendorButton from '../components/VendorButton';
import { supportService } from '../services/supportService';
import { brandingConfig } from '../utils/brandingConfig';

export default function HelpSupportScreen({ navigation }) {
  const faqs = supportService.getFaqs();
  const [expandedId, setExpandedId] = useState(null);

  const handleCallSupport = () => {
    Linking.openURL(`tel:${brandingConfig.supportPhone.replace(/[^0-9+]/g, '')}`).catch((err) =>
      console.log('Call error:', err)
    );
  };

  const handleEmailSupport = () => {
    Linking.openURL(`mailto:${brandingConfig.supportEmail}?subject=Partner Support Query`).catch(
      (err) => console.log('Mail error:', err)
    );
  };

  return (
    <View style={styles.container}>
      <VendorHeader
        title="Help & Support"
        subtitle="Partner care hotline, FAQs & ticket submission"
        onBack={() => navigation.goBack()}
      />

      <ScrollView style={styles.scrollBody} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Contact Support Action Buttons */}
        <VendorCard elevated title="PARTNER CARE HOTLINE">
          <View style={styles.contactRow}>
            <TouchableOpacity onPress={handleCallSupport} style={styles.contactBtn} activeOpacity={0.75}>
              <View style={styles.contactIconBox}>
                <Feather name="phone-call" size={18} color={Theme.colors.primary} />
              </View>
              <View style={styles.contactTextCol}>
                <Text style={styles.contactLabel}>Call Partner Care</Text>
                <Text style={styles.contactVal}>{brandingConfig.supportPhone}</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleEmailSupport} style={styles.contactBtn} activeOpacity={0.75}>
              <View style={styles.contactIconBox}>
                <Feather name="mail" size={18} color={Theme.colors.primary} />
              </View>
              <View style={styles.contactTextCol}>
                <Text style={styles.contactLabel}>Email Support</Text>
                <Text style={styles.contactVal}>{brandingConfig.supportEmail}</Text>
              </View>
            </TouchableOpacity>
          </View>
        </VendorCard>

        {/* Report a Problem Navigation Card */}
        <VendorCard elevated title="NEED ASSISTANCE?">
          <Text style={styles.reportDesc}>
            Having trouble with booking leads, payout settlement, or account verification? Submit a support ticket directly to our technical team.
          </Text>

          <VendorButton
            title="Report a Problem / Submit Ticket"
            onPress={() => navigation.navigate('ReportProblem')}
            icon={<Feather name="alert-circle" size={16} color="#FFFFFF" />}
            style={styles.reportBtn}
          />
        </VendorCard>

        {/* Expandable FAQs */}
        <VendorCard elevated title="FREQUENTLY ASKED QUESTIONS">
          {faqs.map((f, idx) => {
            const expanded = expandedId === f.id;
            return (
              <View key={f.id} style={[styles.faqRow, idx > 0 ? styles.borderTop : null]}>
                <TouchableOpacity
                  onPress={() => setExpandedId(expanded ? null : f.id)}
                  style={styles.faqHeader}
                  activeOpacity={0.75}
                >
                  <Text style={styles.faqQuestion}>{f.question}</Text>
                  <Ionicons
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color={Theme.colors.textMuted}
                  />
                </TouchableOpacity>

                {expanded && <Text style={styles.faqAnswer}>{f.answer}</Text>}
              </View>
            );
          })}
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
  contactRow: {
    gap: 10,
  },
  contactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Theme.colors.primaryLight,
    borderWidth: 1,
    borderColor: Theme.colors.primaryBorder,
    borderRadius: Theme.borderRadius.large,
    padding: 12,
  },
  contactIconBox: {
    width: 36,
    height: 36,
    borderRadius: Theme.borderRadius.medium,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contactTextCol: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Theme.colors.textSecondary,
  },
  contactVal: {
    fontSize: 13,
    fontWeight: '800',
    color: Theme.colors.primary,
    marginTop: 1,
  },
  reportDesc: {
    fontSize: 13,
    color: Theme.colors.textSecondary,
    lineHeight: 18,
    marginBottom: 14,
  },
  reportBtn: {
    width: '100%',
  },
  faqRow: {
    paddingVertical: 10,
  },
  borderTop: {
    borderTopWidth: 1,
    borderColor: Theme.colors.borderLight,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: Theme.colors.textPrimary,
    paddingRight: 10,
  },
  faqAnswer: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
    lineHeight: 18,
    marginTop: 8,
    backgroundColor: Theme.colors.background,
    padding: 10,
    borderRadius: Theme.borderRadius.medium,
  },
});
