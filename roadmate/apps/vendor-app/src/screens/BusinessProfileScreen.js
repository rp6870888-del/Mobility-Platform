import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Linking } from 'react-native';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Theme } from '../utils/theme';
import VendorHeader from '../components/VendorHeader';
import VendorCard from '../components/VendorCard';
import VendorButton from '../components/VendorButton';
import { vendorProfileService } from '../services/vendorProfileService';

export default function BusinessProfileScreen({ navigation }) {
  const [profile, setProfile] = useState(vendorProfileService.getProfile());

  useEffect(() => {
    const unsubscribe = vendorProfileService.subscribe((updated) => {
      setProfile(updated);
    });
    return () => unsubscribe();
  }, []);

  const handleOpenMap = () => {
    if (profile.googleMapsLocation) {
      Linking.openURL(profile.googleMapsLocation).catch((err) =>
        console.log('Error opening maps:', err)
      );
    }
  };

  return (
    <View style={styles.container}>
      <VendorHeader
        title="Business Profile"
        subtitle="Public storefront & verified business credentials"
        onBack={() => navigation.goBack()}
      />

      <ScrollView style={styles.scrollBody} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Cover Photo & Logo Header Card */}
        <View style={styles.coverCard}>
          <Image source={{ uri: profile.coverPhoto }} style={styles.coverImage} resizeMode="cover" />
          
          <View style={styles.headerInfoOverlay}>
            <View style={styles.logoCircle}>
              <Image source={{ uri: profile.businessLogo }} style={styles.logoImage} resizeMode="cover" />
            </View>

            <View style={styles.titleBlock}>
              <View style={styles.nameBadgeRow}>
                <Text style={styles.businessTitle}>{profile.businessName}</Text>
                <View style={styles.verifiedBadge}>
                  <Ionicons name="checkmark-circle" size={14} color={Theme.colors.success} />
                  <Text style={styles.verifiedText}>{profile.verificationStatus}</Text>
                </View>
              </View>

              <Text style={styles.categorySub}>{profile.category}</Text>

              {/* Rating & Reviews */}
              <View style={styles.ratingRow}>
                <Ionicons name="star" size={14} color="#F59E0B" />
                <Text style={styles.ratingScore}>{profile.rating}</Text>
                <Text style={styles.ratingCount}>({profile.totalReviews} customer reviews)</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Action Button: Edit Profile */}
        <VendorButton
          title="Edit Business Profile"
          onPress={() => navigation.navigate('EditBusinessProfile')}
          icon={<Feather name="edit-3" size={16} color="#FFFFFF" />}
          style={styles.editBtn}
        />

        {/* Basic Business Details */}
        <VendorCard elevated title="BUSINESS IDENTIFICATION">
          <View style={styles.infoList}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Owner Name</Text>
              <Text style={styles.infoValue}>{profile.ownerName}</Text>
            </View>
            <View style={[styles.infoRow, styles.borderTop]}>
              <Text style={styles.infoLabel}>Business Email</Text>
              <Text style={styles.infoValue}>{profile.email}</Text>
            </View>
            <View style={[styles.infoRow, styles.borderTop]}>
              <Text style={styles.infoLabel}>Primary Contact</Text>
              <Text style={styles.infoValue}>{profile.contactNumber}</Text>
            </View>
            {profile.alternateNumber ? (
              <View style={[styles.infoRow, styles.borderTop]}>
                <Text style={styles.infoLabel}>Alternate Contact</Text>
                <Text style={styles.infoValue}>{profile.alternateNumber}</Text>
              </View>
            ) : null}
            <View style={[styles.infoRow, styles.borderTop]}>
              <Text style={styles.infoLabel}>GST Number</Text>
              <Text style={styles.infoValue}>{profile.gstNumber}</Text>
            </View>
            <View style={[styles.infoRow, styles.borderTop]}>
              <Text style={styles.infoLabel}>Years of Experience</Text>
              <Text style={styles.infoValue}>{profile.experienceYears}</Text>
            </View>
          </View>
        </VendorCard>

        {/* Location & Address */}
        <VendorCard elevated title="GARAGE LOCATION">
          <Text style={styles.addressText}>{profile.address}</Text>
          <Text style={styles.cityText}>{profile.city}, {profile.state} – {profile.pinCode}</Text>

          <TouchableOpacity onPress={handleOpenMap} style={styles.mapButton} activeOpacity={0.75}>
            <Feather name="map-pin" size={16} color={Theme.colors.primary} />
            <Text style={styles.mapButtonText}>View Location on Google Maps ↗</Text>
          </TouchableOpacity>
        </VendorCard>

        {/* Operating Hours & Description */}
        <VendorCard elevated title="WORKING HOURS & ABOUT">
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Working Days</Text>
            <Text style={styles.infoValue}>{profile.workingDays}</Text>
          </View>
          <View style={[styles.infoRow, styles.borderTop]}>
            <Text style={styles.infoLabel}>Timings</Text>
            <Text style={styles.infoValue}>{profile.openingTime} – {profile.closingTime}</Text>
          </View>

          <View style={styles.descBox}>
            <Text style={styles.descTitle}>About Business</Text>
            <Text style={styles.descText}>{profile.description}</Text>
          </View>
        </VendorCard>

        {/* Services Offered */}
        <VendorCard elevated title="SERVICES OFFERED">
          <View style={styles.servicesPillsRow}>
            {profile.servicesOffered.map((service, idx) => (
              <View key={idx} style={styles.servicePill}>
                <Ionicons name="checkmark-circle" size={14} color={Theme.colors.primary} />
                <Text style={styles.servicePillText}>{service}</Text>
              </View>
            ))}
          </View>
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
  coverCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Theme.borderRadius.xxl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Theme.colors.border,
    marginBottom: 16,
    ...Theme.shadows.sm,
  },
  coverImage: {
    width: '100%',
    height: 120,
  },
  headerInfoOverlay: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    overflow: 'hidden',
    marginTop: -32,
    backgroundColor: '#FFFFFF',
    ...Theme.shadows.md,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  titleBlock: {
    flex: 1,
  },
  nameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  businessTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Theme.colors.textPrimary,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Theme.colors.successLight,
    borderColor: Theme.colors.successBorder,
    borderWidth: 1,
    borderRadius: Theme.borderRadius.round,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  verifiedText: {
    fontSize: 10,
    fontWeight: '800',
    color: Theme.colors.successDark,
  },
  categorySub: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
    marginTop: 2,
    fontWeight: '600',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  ratingScore: {
    fontSize: 12,
    fontWeight: '800',
    color: Theme.colors.textPrimary,
  },
  ratingCount: {
    fontSize: 11,
    color: Theme.colors.textMuted,
  },
  editBtn: {
    marginBottom: 16,
  },
  infoList: {
    gap: 2,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  borderTop: {
    borderTopWidth: 1,
    borderColor: Theme.colors.borderLight,
  },
  infoLabel: {
    fontSize: 13,
    color: Theme.colors.textSecondary,
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '800',
    color: Theme.colors.textPrimary,
  },
  addressText: {
    fontSize: 14,
    fontWeight: '700',
    color: Theme.colors.textPrimary,
    marginBottom: 2,
  },
  cityText: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
    marginBottom: 12,
  },
  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Theme.colors.primaryLight,
    borderWidth: 1,
    borderColor: Theme.colors.primaryBorder,
    borderRadius: Theme.borderRadius.large,
    paddingVertical: 10,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  mapButtonText: {
    fontSize: 13,
    fontWeight: '800',
    color: Theme.colors.primary,
  },
  descBox: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: Theme.colors.borderLight,
  },
  descTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: Theme.colors.textPrimary,
    marginBottom: 4,
  },
  descText: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
    lineHeight: 18,
  },
  servicesPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  servicePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Theme.colors.primaryLight,
    borderWidth: 1,
    borderColor: Theme.colors.primaryBorder,
    borderRadius: Theme.borderRadius.round,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  servicePillText: {
    fontSize: 12,
    fontWeight: '700',
    color: Theme.colors.primary,
  },
});
