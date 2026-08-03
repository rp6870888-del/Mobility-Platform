import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Theme } from '../utils/theme';
import VendorHeader from '../components/VendorHeader';
import VendorInput from '../components/VendorInput';
import VendorButton from '../components/VendorButton';
import VendorCard from '../components/VendorCard';

export default function ChangePasswordScreen({ navigation }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handlePasswordChange = () => {
    if (!currentPassword) {
      setError('Please enter your current password.');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setError('');
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);

      setTimeout(() => {
        setSuccess(false);
        navigation.goBack();
      }, 1500);
    }, 1000);
  };

  return (
    <View style={styles.container}>
      <VendorHeader
        title="Change Password"
        subtitle="Update partner account security credentials"
        onBack={() => navigation.goBack()}
      />

      <ScrollView style={styles.scrollBody} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {success ? (
          <View style={styles.successBanner}>
            <Feather name="check-circle" size={18} color={Theme.colors.success} />
            <Text style={styles.successText}>Password updated successfully!</Text>
          </View>
        ) : null}

        <VendorCard elevated title="SECURITY CREDENTIALS">
          <VendorInput
            label="Current Password *"
            placeholder="Enter current password"
            value={currentPassword}
            onChangeText={(t) => {
              setCurrentPassword(t);
              setError('');
            }}
            secureTextEntry
            icon={<Feather name="key" size={16} color={Theme.colors.primary} />}
          />

          <VendorInput
            label="New Password *"
            placeholder="Enter new password"
            value={newPassword}
            onChangeText={(t) => {
              setNewPassword(t);
              setError('');
            }}
            secureTextEntry
            icon={<Feather name="lock" size={16} color={Theme.colors.primary} />}
          />

          <VendorInput
            label="Confirm New Password *"
            placeholder="Re-enter new password"
            value={confirmPassword}
            onChangeText={(t) => {
              setConfirmPassword(t);
              setError('');
            }}
            secureTextEntry
            icon={<Feather name="lock" size={16} color={Theme.colors.primary} />}
            error={error}
          />

          <VendorButton
            title="Update Password"
            onPress={handlePasswordChange}
            disabled={!currentPassword || !newPassword || !confirmPassword || loading}
            loading={loading}
            style={styles.submitBtn}
          />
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
  successText: {
    fontSize: 13,
    fontWeight: '700',
    color: Theme.colors.successDark,
  },
  submitBtn: {
    marginTop: 8,
  },
});
