import axios from 'axios';







const API_URL = 'http://localhost:5000/api/services/settings';

let mockSettingsStore = {
  workingRadius: 15,
  languagesSpoken: ['English', 'Hindi', 'Marathi'],
  supportedVehicleTypes: ['Hatchback', 'Sedan', 'SUV', 'EV', '2-Wheeler']
};

export const fetchBusinessSettings = async (vendorId) => {
  try {
    const res = await axios.get(API_URL);
    if (res.data?.success && res.data?.data?.businessConfig) {
      mockSettingsStore = res.data.data.businessConfig;
      return mockSettingsStore;
    }
  } catch (e) {

    // Offline
  }return mockSettingsStore;
};

export const updateBusinessSettings = async (
settings) =>
{
  mockSettingsStore = {
    ...mockSettingsStore,
    ...settings
  };

  try {
    await axios.put(API_URL, { businessConfig: mockSettingsStore });
  } catch (e) {

    // Offline
  }
  return { success: true, data: mockSettingsStore };
};