// State management for Notification, Privacy, and Language settings
let notificationSettings = {
  bookingRequests: true,
  statusUpdates: true,
  customerMessages: true,
  verificationUpdates: true,
  serviceAlerts: true,
  promotions: false,
};

let privacySettings = {
  showPhone: true,
  showEmail: true,
  shareLocation: true,
  allowCustomerContact: true,
};

let currentLanguage = 'English'; // English | Marathi | Hindi

export const settingsService = {
  getNotificationSettings: () => ({ ...notificationSettings }),
  updateNotificationSettings: (newSettings) => {
    notificationSettings = { ...notificationSettings, ...newSettings };
    return { success: true, settings: notificationSettings };
  },

  getPrivacySettings: () => ({ ...privacySettings }),
  updatePrivacySettings: (newSettings) => {
    privacySettings = { ...privacySettings, ...newSettings };
    return { success: true, settings: privacySettings };
  },

  getLanguage: () => currentLanguage,
  updateLanguage: (lang) => {
    currentLanguage = lang;
    return { success: true, language: currentLanguage };
  },
};
