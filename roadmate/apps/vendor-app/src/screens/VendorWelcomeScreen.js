import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PrimaryButton from '../components/auth/PrimaryButton';
import { brandingConfig } from '../utils/brandingConfig';

const { height: windowHeight } = Dimensions.get('window');

export default function VendorWelcomeScreen({ route, navigation }) {
  const { businessName = '', name = '' } = route.params || {};
  const [loading, setLoading] = useState(false);

  const displayTitle = businessName || name ? `Welcome, ${businessName || name}` : `Welcome to ${brandingConfig.portalTitle}`;

  const handleGoToDashboard = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      // Reset navigation stack to root Main (Vendor Dashboard)
      navigation.reset({
        index: 0,
        routes: [{ name: 'Main' }],
      });
    }, 600);
  };

  return (
    <View style={styles.container}>
      {/* Soft Blue Top Gradient Background Overlay */}
      <View style={styles.topGradientOverlay} />

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Flexible Spacer */}
        <View style={styles.topSpacer} />

        {/* PROMINENT EXPANDED WELCOME CARD (700px MAX WIDTH) */}
        <View style={styles.cardWrapper}>
          <View style={styles.welcomeCard}>
            {/* Success Icon Section with Soft Green Glow */}
            <View style={styles.iconWrapper}>
              <View style={styles.outerGlowCircle} />
              <View style={styles.greenCheckCircle}>
                <Ionicons name="checkmark" size={54} color="#FFFFFF" />
              </View>
            </View>

            {/* Typography Section */}
            <Text style={styles.title}>{displayTitle}</Text>
            <Text style={styles.subtitle}>
              You're all set! Your business dashboard is ready.
            </Text>

            {/* Verification Status Badge */}
            <View style={styles.statusBadge}>
              <Ionicons name="shield-checkmark" size={17} color="#15803D" />
              <Text style={styles.statusBadgeText}>Account Verified & Authenticated</Text>
            </View>

            {/* Prominent 60px CTA Button */}
            <PrimaryButton
              title="Go to Dashboard →"
              onPress={handleGoToDashboard}
              loading={loading}
              style={styles.dashboardBtn}
            />
          </View>
        </View>

        {/* Bottom Flexible Spacer & Footer */}
        <View style={styles.bottomSection}>
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Powered by {brandingConfig.appName} Partner Engine</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    position: 'relative',
  },
  topGradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 320,
    backgroundColor: '#EFF6FF',
    borderBottomLeftRadius: 48,
    borderBottomRightRadius: 48,
    opacity: 0.85,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 36,
    minHeight: windowHeight > 640 ? windowHeight : 640,
  },
  topSpacer: {
    flex: 1,
    minHeight: 20,
  },

  /* Card Sizing & Scale (700px Max-Width for Desktop) */
  cardWrapper: {
    width: '100%',
    maxWidth: 700,
    alignItems: 'center',
    zIndex: 10,
  },
  welcomeCard: {
    width: '100%',
    minHeight: 480,
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    paddingHorizontal: 52,
    paddingVertical: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DCE5F2',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.1,
    shadowRadius: 28,
    elevation: 6,
  },

  /* Expanded Hero Icon Section */
  iconWrapper: {
    width: 130,
    height: 130,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 28,
    position: 'relative',
  },
  outerGlowCircle: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(34, 197, 94, 0.16)',
  },
  greenCheckCircle: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: '#22C55E',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#22C55E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.32,
    shadowRadius: 18,
    elevation: 6,
  },

  /* Typography */
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#0F172A',
    marginBottom: 12,
    textAlign: 'center',
    letterSpacing: -0.5,
    lineHeight: 38,
  },
  subtitle: {
    fontSize: 16.5,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 25,
    fontWeight: '500',
    marginBottom: 22,
    maxWidth: 480,
  },

  /* Status Badge */
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 18,
    minHeight: 36,
    marginBottom: 32,
  },
  statusBadgeText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#15803D',
  },

  /* Button */
  dashboardBtn: {
    width: '100%',
    height: 60,
    borderRadius: 16,
  },

  /* Footer Section */
  bottomSection: {
    flex: 1,
    justifyContent: 'flex-end',
    minHeight: 40,
    paddingTop: 20,
  },
  footerRow: {
    alignItems: 'center',
  },
  footerText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
  },
});
