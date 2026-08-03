// State management for Vendor Profile details
let currentVendorProfile = {
  id: 'VEND-90812',
  businessLogo: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?q=80&w=200&auto=format&fit=crop',
  coverPhoto: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?q=80&w=800&auto=format&fit=crop',
  businessName: 'Speed Auto Garage',
  ownerName: 'Rushikesh Patil',
  email: 'speedauto@gmail.com',
  contactNumber: '+91 98765 43210',
  alternateNumber: '+91 98765 00000',
  category: 'Garage & Breakdown Recovery',
  address: 'Plot 42, Industrial Area, Near Highway Ring Road',
  city: 'Jalgaon',
  state: 'Maharashtra',
  pinCode: '425001',
  gstNumber: '27AABCS1429B1Z5',
  experienceYears: '8 Years',
  description: 'Authorized multi-brand car & bike repair center specializing in engine overhaul, AC repair, brake tuning, denting-painting, and 24/7 highway breakdown towing support.',
  workingDays: 'Monday – Saturday',
  openingTime: '09:00 AM',
  closingTime: '08:00 PM',
  googleMapsLocation: 'https://maps.google.com/?q=21.0077,75.5626',
  rating: 4.8,
  totalReviews: 124,
  verificationStatus: 'Verified', // Verified | Pending | Rejected | Under Review
  servicesOffered: [
    'Engine Overhaul',
    'Brake Service',
    'AC Repair',
    'Wheel Alignment',
    'Oil Change',
    '24/7 Breakdown Recovery',
  ],
};

const listeners = new Set();

export const vendorProfileService = {
  getProfile: () => {
    return { ...currentVendorProfile };
  },

  updateProfile: (updatedData) => {
    currentVendorProfile = {
      ...currentVendorProfile,
      ...updatedData,
    };
    listeners.forEach((listener) => listener(currentVendorProfile));
    return { success: true, profile: { ...currentVendorProfile } };
  },

  subscribe: (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
