import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Modal, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Theme } from '../utils/theme';
import VendorHeader from '../components/VendorHeader';
import VendorInput from '../components/VendorInput';
import VendorButton from '../components/VendorButton';
import VendorCard from '../components/VendorCard';
import { vendorProfileService } from '../services/vendorProfileService';

export default function EditBusinessProfileScreen({ navigation }) {
  const current = vendorProfileService.getProfile();

  const [businessName, setBusinessName] = useState(current.businessName || '');
  const [ownerName, setOwnerName] = useState(current.ownerName || '');
  const [email, setEmail] = useState(current.email || '');
  const [contactNumber, setContactNumber] = useState(current.contactNumber || '');
  const [alternateNumber, setAlternateNumber] = useState(current.alternateNumber || '');
  const [category, setCategory] = useState(current.category || '');
  const [address, setAddress] = useState(current.address || '');
  const [city, setCity] = useState(current.city || '');
  const [state, setState] = useState(current.state || '');
  const [pinCode, setPinCode] = useState(current.pinCode || '');
  const [gstNumber, setGstNumber] = useState(current.gstNumber || '');
  const [experienceYears, setExperienceYears] = useState(current.experienceYears || '');
  const [description, setDescription] = useState(current.description || '');
  const [workingDays, setWorkingDays] = useState(current.workingDays || '');
  const [openingTime, setOpeningTime] = useState(current.openingTime || '');
  const [closingTime, setClosingTime] = useState(current.closingTime || '');
  const [googleMapsLocation, setGoogleMapsLocation] = useState(current.googleMapsLocation || '');

  const [loading, setLoading] = useState(false);
  const [successBanner, setSuccessBanner] = useState(false);
  const [discardModalVisible, setDiscardModalVisible] = useState(false);

  const handleSave = () => {
    if (!businessName.trim() || !ownerName.trim() || !contactNumber.trim()) {
      Alert.alert('Validation Error', 'Please fill in Business Name, Owner Name, and Contact Number.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      vendorProfileService.updateProfile({
        businessName: businessName.trim(),
        ownerName: ownerName.trim(),
        email: email.trim(),
        contactNumber: contactNumber.trim(),
        alternateNumber: alternateNumber.trim(),
        category: category.trim(),
        address: address.trim(),
        city: city.trim(),
        state: state.trim(),
        pinCode: pinCode.trim(),
        gstNumber: gstNumber.trim(),
        experienceYears: experienceYears.trim(),
        description: description.trim(),
        workingDays: workingDays.trim(),
        openingTime: openingTime.trim(),
        closingTime: closingTime.trim(),
        googleMapsLocation: googleMapsLocation.trim(),
      });

      setLoading(false);
      setSuccessBanner(true);

      setTimeout(() => {
        setSuccessBanner(false);
        navigation.goBack();
      }, 1200);
    }, 1000);
  };

  const handleCancel = () => {
    setDiscardModalVisible(true);
  };

  return (
    <View style={styles.container}>
      <VendorHeader
        title="Edit Business Profile"
        subtitle="Update public storefront information"
        onBack={handleCancel}
      />

      <ScrollView style={styles.scrollBody} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {successBanner ? (
          <View style={styles.successBanner}>
            <Feather name="check-circle" size={18} color={Theme.colors.success} />
            <Text style={styles.successBannerText}>Business profile updated successfully!</Text>
          </View>
        ) : null}

        <VendorCard elevated title="BASIC DETAILS">
          <VendorInput
            label="Business Name *"
            value={businessName}
            onChangeText={setBusinessName}
            icon={<Feather name="briefcase" size={16} color={Theme.colors.primary} />}
          />

          <VendorInput
            label="Owner Name *"
            value={ownerName}
            onChangeText={setOwnerName}
            icon={<Feather name="user" size={16} color={Theme.colors.primary} />}
          />

          <VendorInput
            label="Category *"
            value={category}
            onChangeText={setCategory}
            icon={<Feather name="tag" size={16} color={Theme.colors.primary} />}
          />

          <VendorInput
            label="Years of Experience"
            value={experienceYears}
            onChangeText={setExperienceYears}
            icon={<Feather name="award" size={16} color={Theme.colors.primary} />}
          />
        </VendorCard>

        <VendorCard elevated title="CONTACT & TAX INFO">
          <VendorInput
            label="Primary Contact Number *"
            value={contactNumber}
            onChangeText={setContactNumber}
            keyboardType="phone-pad"
            icon={<Feather name="phone" size={16} color={Theme.colors.primary} />}
          />

          <VendorInput
            label="Alternate Contact Number"
            value={alternateNumber}
            onChangeText={setAlternateNumber}
            keyboardType="phone-pad"
            icon={<Feather name="phone-call" size={16} color={Theme.colors.primary} />}
          />

          <VendorInput
            label="Email Address *"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            icon={<Feather name="mail" size={16} color={Theme.colors.primary} />}
          />

          <VendorInput
            label="GST Number"
            value={gstNumber}
            onChangeText={setGstNumber}
            autoCapitalize="characters"
            icon={<Feather name="file-text" size={16} color={Theme.colors.primary} />}
          />
        </VendorCard>

        <VendorCard elevated title="LOCATION & ADDRESS">
          <VendorInput
            label="Full Address *"
            value={address}
            onChangeText={setAddress}
            multiline
            numberOfLines={2}
            icon={<Feather name="map-pin" size={16} color={Theme.colors.primary} />}
          />

          <VendorInput
            label="City *"
            value={city}
            onChangeText={setCity}
            icon={<Feather name="navigation" size={16} color={Theme.colors.primary} />}
          />

          <VendorInput
            label="State *"
            value={state}
            onChangeText={setState}
            icon={<Feather name="map" size={16} color={Theme.colors.primary} />}
          />

          <VendorInput
            label="PIN Code *"
            value={pinCode}
            onChangeText={setPinCode}
            keyboardType="numeric"
            icon={<Feather name="hash" size={16} color={Theme.colors.primary} />}
          />

          <VendorInput
            label="Google Maps Location Link"
            value={googleMapsLocation}
            onChangeText={setGoogleMapsLocation}
            placeholder="https://maps.google.com/?q=..."
            icon={<Feather name="globe" size={16} color={Theme.colors.primary} />}
          />
        </VendorCard>

        <VendorCard elevated title="TIMINGS & DESCRIPTION">
          <VendorInput
            label="Working Days"
            value={workingDays}
            onChangeText={setWorkingDays}
            placeholder="e.g. Monday – Saturday"
            icon={<Feather name="calendar" size={16} color={Theme.colors.primary} />}
          />

          <VendorInput
            label="Opening Time"
            value={openingTime}
            onChangeText={setOpeningTime}
            placeholder="e.g. 09:00 AM"
            icon={<Feather name="clock" size={16} color={Theme.colors.primary} />}
          />

          <VendorInput
            label="Closing Time"
            value={closingTime}
            onChangeText={setClosingTime}
            placeholder="e.g. 08:00 PM"
            icon={<Feather name="clock" size={16} color={Theme.colors.primary} />}
          />

          <VendorInput
            label="Business Description"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            icon={<Feather name="file-text" size={16} color={Theme.colors.primary} />}
          />
        </VendorCard>

        {/* Action Buttons: Save & Cancel */}
        <View style={styles.actionRow}>
          <VendorButton
            title="Cancel"
            variant="secondary"
            onPress={handleCancel}
            disabled={loading}
            style={styles.halfBtn}
          />

          <VendorButton
            title="Save Changes"
            onPress={handleSave}
            loading={loading}
            disabled={loading}
            style={styles.halfBtn}
          />
        </View>
      </ScrollView>

      {/* Discard Unsaved Changes Modal */}
      <Modal visible={discardModalVisible} transparent animationType="fade" onRequestClose={() => setDiscardModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.discardCard}>
            <Feather name="alert-triangle" size={28} color={Theme.colors.warning} style={{ marginBottom: 12 }} />
            <Text style={styles.modalTitle}>Discard Unsaved Changes?</Text>
            <Text style={styles.modalSub}>Any modifications made to your business profile will be lost.</Text>

            <View style={styles.modalBtnRow}>
              <TouchableOpacity onPress={() => setDiscardModalVisible(false)} style={styles.stayBtn}>
                <Text style={styles.stayText}>Stay</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setDiscardModalVisible(false);
                  navigation.goBack();
                }}
                style={styles.discardBtn}
              >
                <Text style={styles.discardText}>Discard</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Theme.colors.successLight,
    borderColor: Theme.colors.successBorder,
    borderWidth: 1,
    borderRadius: Theme.borderRadius.large,
    padding: 12,
    marginBottom: 16,
  },
  successBannerText: {
    fontSize: 13,
    fontWeight: '700',
    color: Theme.colors.successDark,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  halfBtn: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  discardCard: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#FFFFFF',
    borderRadius: Theme.borderRadius.xxl,
    padding: 22,
    alignItems: 'center',
    ...Theme.shadows.md,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Theme.colors.textPrimary,
    marginBottom: 6,
  },
  modalSub: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  stayBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: Theme.borderRadius.large,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    alignItems: 'center',
  },
  stayText: {
    fontSize: 13,
    fontWeight: '700',
    color: Theme.colors.textSecondary,
  },
  discardBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: Theme.borderRadius.large,
    backgroundColor: Theme.colors.danger,
    alignItems: 'center',
  },
  discardText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
