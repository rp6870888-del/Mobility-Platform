import { Linking, Platform } from 'react-native';

export const towingNavigationService = {
  /**
   * Validate if the towing request contains valid location coordinates or address
   */
  hasValidLocation: (towingRequest) => {
    if (!towingRequest) return false;
    const hasCoords =
      typeof towingRequest.customerLatitude === 'number' &&
      typeof towingRequest.customerLongitude === 'number' &&
      !isNaN(towingRequest.customerLatitude) &&
      !isNaN(towingRequest.customerLongitude);

    const hasAddress =
      typeof towingRequest.customerAddress === 'string' &&
      towingRequest.customerAddress.trim().length > 0;

    return hasCoords || hasAddress;
  },

  /**
   * Check location permission (simulated or platform standard check)
   */
  checkLocationPermission: async () => {
    // Simulate location permission check
    await new Promise((resolve) => setTimeout(resolve, 300));
    return { granted: true };
  },

  /**
   * Deep-link to external map navigation (MapmyIndia / Google Maps / Apple Maps)
   */
  openExternalMap: async (towingRequest) => {
    if (!towingNavigationService.hasValidLocation(towingRequest)) {
      console.warn('[TowingNav] Missing request location data:', towingRequest);
      return { success: false, error: 'Customer location is currently unavailable.' };
    }

    const { customerLatitude, customerLongitude, customerAddress, customerName } = towingRequest;
    const label = encodeURIComponent(customerName ? `Customer Breakdown (${customerName})` : 'Breakdown Location');

    let mapUrl = '';

    if (customerLatitude && customerLongitude) {
      if (Platform.OS === 'ios') {
        mapUrl = `maps:0,0?q=${label}@${customerLatitude},${customerLongitude}`;
      } else if (Platform.OS === 'android') {
        mapUrl = `geo:${customerLatitude},${customerLongitude}?q=${customerLatitude},${customerLongitude}(${label})`;
      } else {
        // Web fallback
        mapUrl = `https://www.google.com/maps/dir/?api=1&destination=${customerLatitude},${customerLongitude}`;
      }
    } else if (customerAddress) {
      const encodedAddress = encodeURIComponent(customerAddress);
      mapUrl = Platform.select({
        ios: `maps:0,0?q=${encodedAddress}`,
        android: `geo:0,0?q=${encodedAddress}`,
        default: `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`,
      });
    }

    try {
      const canOpen = await Linking.canOpenURL(mapUrl);
      if (canOpen) {
        await Linking.openURL(mapUrl);
        return { success: true };
      } else {
        // Fallback to web Google Maps URL
        const webUrl = customerLatitude && customerLongitude
          ? `https://www.google.com/maps/dir/?api=1&destination=${customerLatitude},${customerLongitude}`
          : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(customerAddress)}`;
        await Linking.openURL(webUrl);
        return { success: true };
      }
    } catch (err) {
      console.error('[TowingNav] Error opening map URL:', err);
      return { success: false, error: 'Unable to open map application on this device.' };
    }
  },
};
