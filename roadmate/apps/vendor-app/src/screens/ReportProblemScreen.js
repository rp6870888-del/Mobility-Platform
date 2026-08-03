import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { Theme } from '../utils/theme';
import VendorHeader from '../components/VendorHeader';
import VendorInput from '../components/VendorInput';
import VendorButton from '../components/VendorButton';
import VendorCard from '../components/VendorCard';
import { supportService } from '../services/supportService';

const ticketCategories = [
  'Booking & Leads Issue',
  'Payouts & Settlement',
  'Account Verification',
  'App Bug / Technical Error',
  'Other Query',
];

export default function ReportProblemScreen({ navigation }) {
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState(ticketCategories[0]);
  const [description, setDescription] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState(null);

  const handleSubmit = async () => {
    if (!subject.trim()) {
      setError('Please enter a problem subject.');
      return;
    }
    if (!description.trim()) {
      setError('Please provide a detailed problem description.');
      return;
    }

    setError('');
    setLoading(true);
    const res = await supportService.submitTicket({
      subject: subject.trim(),
      category,
      description: description.trim(),
    });
    setLoading(false);

    if (res.success) {
      setSubmittedTicket(res);
    } else {
      setError(res.message);
    }
  };

  return (
    <View style={styles.container}>
      <VendorHeader
        title="Report a Problem"
        subtitle="Submit technical inquiry or partner ticket"
        onBack={() => navigation.goBack()}
      />

      <ScrollView style={styles.scrollBody} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        ) : null}

        <VendorCard elevated title="PROBLEM DETAILS">
          <VendorInput
            label="Subject *"
            placeholder="e.g. Lead notification sound not ringing"
            value={subject}
            onChangeText={(t) => {
              setSubject(t);
              setError('');
            }}
            icon={<Feather name="type" size={16} color={Theme.colors.primary} />}
          />

          {/* Category Dropdown */}
          <View style={styles.inputBox}>
            <Text style={styles.label}>Category *</Text>
            <TouchableOpacity
              onPress={() => setDropdownOpen(!dropdownOpen)}
              style={styles.dropdownTrigger}
              activeOpacity={0.75}
            >
              <Text style={styles.dropdownValue}>{category}</Text>
              <Ionicons name={dropdownOpen ? 'chevron-up' : 'chevron-down'} size={18} color={Theme.colors.textMuted} />
            </TouchableOpacity>

            {dropdownOpen && (
              <View style={styles.dropdownList}>
                {ticketCategories.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => {
                      setCategory(cat);
                      setDropdownOpen(false);
                    }}
                    style={styles.dropdownItem}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.dropdownItemText, category === cat ? styles.dropdownItemTextActive : null]}>
                      {cat}
                    </Text>
                    {category === cat && <Ionicons name="checkmark" size={16} color={Theme.colors.primary} />}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <VendorInput
            label="Description *"
            placeholder="Describe the issue you are experiencing..."
            value={description}
            onChangeText={(t) => {
              setDescription(t);
              setError('');
            }}
            multiline
            numberOfLines={4}
            icon={<Feather name="file-text" size={16} color={Theme.colors.primary} />}
          />

          <VendorButton
            title="Submit Support Ticket"
            onPress={handleSubmit}
            disabled={!subject.trim() || !description.trim() || loading}
            loading={loading}
            style={styles.submitBtn}
          />
        </VendorCard>
      </ScrollView>

      {/* Success Dialog Modal */}
      <Modal visible={Boolean(submittedTicket)} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.successCircle}>
              <Ionicons name="checkmark" size={36} color="#FFFFFF" />
            </View>

            <Text style={styles.successTitle}>Ticket Submitted!</Text>
            <Text style={styles.ticketIdText}>Ticket ID: {submittedTicket?.ticketId}</Text>
            <Text style={styles.modalMessage}>{submittedTicket?.message}</Text>

            <VendorButton
              title="Done"
              onPress={() => {
                setSubmittedTicket(null);
                navigation.goBack();
              }}
              style={{ width: '100%' }}
            />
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
  errorBanner: {
    backgroundColor: Theme.colors.dangerLight,
    borderColor: Theme.colors.dangerBorder,
    borderWidth: 1,
    borderRadius: Theme.borderRadius.large,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    color: Theme.colors.danger,
    textAlign: 'center',
  },
  inputBox: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: Theme.colors.textSecondary,
    marginBottom: 6,
  },
  dropdownTrigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    height: 50,
    borderRadius: Theme.borderRadius.xl,
    borderWidth: 1.5,
    borderColor: Theme.colors.border,
    backgroundColor: '#FFFFFF',
  },
  dropdownValue: {
    fontSize: 14,
    fontWeight: '600',
    color: Theme.colors.textPrimary,
  },
  dropdownList: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: Theme.colors.border,
    borderRadius: Theme.borderRadius.xl,
    marginTop: 6,
    overflow: 'hidden',
    ...Theme.shadows.sm,
  },
  dropdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderColor: Theme.colors.borderLight,
  },
  dropdownItemText: {
    fontSize: 13,
    color: Theme.colors.textSecondary,
  },
  dropdownItemTextActive: {
    fontWeight: '800',
    color: Theme.colors.primary,
  },
  submitBtn: {
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#FFFFFF',
    borderRadius: Theme.borderRadius.xxl,
    padding: 24,
    alignItems: 'center',
    ...Theme.shadows.md,
  },
  successCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Theme.colors.success,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    ...Theme.shadows.sm,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Theme.colors.textPrimary,
    marginBottom: 4,
  },
  ticketIdText: {
    fontSize: 13,
    fontWeight: '800',
    color: Theme.colors.primary,
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
  },
});
