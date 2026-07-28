import axios from 'axios';




















const API_URL = 'http://localhost:5000/api/services/settings';

let mockPreferencesStore = {
  currency: 'INR (₹)',
  timeZone: 'Asia/Kolkata (IST)',
  language: 'English',
  dateFormat: 'DD/MM/YYYY',
  themeMode: 'Light'
};

let mockPrivacyStore = {
  businessVisibility: true,
  displayContactNumber: true,
  displayWhatsApp: true,
  displayEmail: true,
  displayAddress: true,
  displayBusinessHours: true
};

export const fetchPreferences = async () => {
  return mockPreferencesStore;
};

export const updatePreferences = async (
prefs) =>
{
  mockPreferencesStore = {
    ...mockPreferencesStore,
    ...prefs
  };
  return mockPreferencesStore;
};

export const fetchPrivacySettings = async () => {
  try {
    const res = await axios.get(API_URL);
    if (res.data?.success && res.data?.data?.privacy) {
      mockPrivacyStore = res.data.data.privacy;
      return mockPrivacyStore;
    }
  } catch (e) {

    // Offline
  }return mockPrivacyStore;
};

export const updatePrivacySettings = async (
privacy) =>
{
  mockPrivacyStore = {
    ...mockPrivacyStore,
    ...privacy
  };

  try {
    await axios.put(API_URL, { privacy: mockPrivacyStore });
  } catch (e) {

    // Offline
  }
  return mockPrivacyStore;
};