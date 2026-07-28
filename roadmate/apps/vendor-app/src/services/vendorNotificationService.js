
















let mockNotificationStore = {
  reviews: true,
  listings: true,
  tips: true,
  subscription: true,
  verification: true,
  announcements: true,
  general: true
};

export const fetchNotificationPreferences = async () => {
  return { ...mockNotificationStore };
};

export const updateNotificationPreferences = async (
prefs) =>
{
  mockNotificationStore = {
    ...mockNotificationStore,
    ...prefs
  };
  return { ...mockNotificationStore };
};