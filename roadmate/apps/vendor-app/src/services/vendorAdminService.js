













const mockAdminStore = {
  moderationStatus: 'APPROVED',
  verificationStatus: 'APPROVED',
  documentVerification: {
    shopLicense: 'VERIFIED',
    gstCertificate: 'VERIFIED'
  },
  suspensionNotice: null,
  adminNotes: 'Vendor verified and approved for full customer platform visibility.',
  lastAuditedDate: '2026-07-20'
};

export const fetchAdminModerationStatus = async (
vendorId) =>
{
  return mockAdminStore;
};

export const submitDocumentForAdminReview = async (
docType,
fileUri) =>
{
  mockAdminStore.documentVerification[docType] = 'PENDING';
  mockAdminStore.verificationStatus = 'PENDING';
  mockAdminStore.adminNotes = `Document ${docType} submitted for admin audit.`;
  return mockAdminStore;
};

export const requestReverification = async (vendorId) => {
  mockAdminStore.moderationStatus = 'PENDING';
  mockAdminStore.adminNotes = 'Re-verification request submitted to Admin Moderation team.';
  return true;
};