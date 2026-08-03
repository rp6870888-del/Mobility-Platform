// Service layer for Vendor Document Vault management

let vendorDocuments = [
  {
    key: 'gst',
    title: 'GST Certificate',
    category: 'Tax & Registration',
    status: 'Verified', // Verified | Under Review | Action Required | Missing
    fileName: 'GST_27AABCS1429B1Z5.pdf',
    fileSize: '1.2 MB',
    uploadedAt: '2026-01-15',
    expiryDate: 'N/A',
    required: true,
    canDelete: false,
    description: 'Official Goods and Services Tax identification certificate',
  },
  {
    key: 'pan',
    title: 'PAN Card (Business / Owner)',
    category: 'Identity Verification',
    status: 'Verified',
    fileName: 'PAN_ABCDE1234F.jpg',
    fileSize: '850 KB',
    uploadedAt: '2026-01-15',
    expiryDate: 'N/A',
    required: true,
    canDelete: false,
    description: 'Permanent Account Number card for business tax compliance',
  },
  {
    key: 'aadhaar',
    title: 'Aadhaar-Linked Verification Reference',
    category: 'Identity Verification',
    status: 'Verified',
    fileName: 'Aadhaar_Ref_XXXX8901.pdf',
    fileSize: '620 KB',
    uploadedAt: '2026-01-16',
    expiryDate: 'N/A',
    required: true,
    canDelete: false,
    description: 'Government identity reference linked with shop owner UID',
  },
  {
    key: 'business_reg',
    title: 'Business Registration Certificate',
    category: 'License & Permit',
    status: 'Verified',
    fileName: 'MSME_Udyam_MH12093.pdf',
    fileSize: '2.1 MB',
    uploadedAt: '2026-02-01',
    expiryDate: '2029-02-01',
    required: true,
    canDelete: true,
    description: 'Udyam / MSME registration certificate for workshop operations',
  },
  {
    key: 'shop_act',
    title: 'Shop Act License / Gumasta',
    category: 'License & Permit',
    status: 'Under Review',
    fileName: 'ShopAct_MH_2026.pdf',
    fileSize: '1.8 MB',
    uploadedAt: '2026-07-10',
    expiryDate: '2027-07-10',
    required: false,
    canDelete: true,
    description: 'Municipal Shop Establishment License for commercial activity',
  },
  {
    key: 'address_proof',
    title: 'Workshop Electricity / Utility Bill',
    category: 'Address Proof',
    status: 'Verified',
    fileName: 'Electricity_Bill_June2026.pdf',
    fileSize: '940 KB',
    uploadedAt: '2026-06-05',
    expiryDate: '2026-09-05',
    required: true,
    canDelete: true,
    description: 'Recent commercial utility bill confirming physical premises',
  },
  {
    key: 'garage_photos',
    title: 'Garage & Service Center Photos',
    category: 'Premises Verification',
    status: 'Verified',
    fileName: 'Workshop_Entrance_Photos.zip',
    fileSize: '4.5 MB',
    uploadedAt: '2026-03-20',
    expiryDate: 'N/A',
    required: true,
    canDelete: true,
    description: 'High-res photos showing store banner, bay area, and equipment',
  },
];

const listeners = new Set();

const notifyListeners = () => {
  listeners.forEach((listener) => listener([...vendorDocuments]));
};

export const documentService = {
  getDocuments: () => [...vendorDocuments],

  uploadDocument: async (key, fileDetails = {}) => {
    // Simulate upload network request delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const index = vendorDocuments.findIndex((d) => d.key === key);
    const newDoc = {
      key,
      title: fileDetails.title || key,
      category: fileDetails.category || 'General Document',
      status: 'Under Review',
      fileName: fileDetails.fileName || `${key}_document.pdf`,
      fileSize: fileDetails.fileSize || '1.5 MB',
      uploadedAt: new Date().toISOString().split('T')[0],
      expiryDate: fileDetails.expiryDate || 'N/A',
      required: fileDetails.required !== false,
      canDelete: true,
      description: fileDetails.description || 'Uploaded document for verification',
    };

    if (index >= 0) {
      vendorDocuments[index] = { ...vendorDocuments[index], ...newDoc };
    } else {
      vendorDocuments.push(newDoc);
    }

    notifyListeners();
    return { success: true, document: vendorDocuments[index >= 0 ? index : vendorDocuments.length - 1] };
  },

  replaceDocument: async (key, fileDetails = {}) => {
    return documentService.uploadDocument(key, fileDetails);
  },

  deleteDocument: async (key) => {
    await new Promise((resolve) => setTimeout(resolve, 600));

    const target = vendorDocuments.find((d) => d.key === key);
    if (target && target.required && target.status === 'Verified') {
      return { success: false, message: 'Mandatory verified documents cannot be deleted. You can replace them.' };
    }

    vendorDocuments = vendorDocuments.filter((d) => d.key !== key);
    notifyListeners();
    return { success: true, message: 'Document deleted successfully.' };
  },

  subscribe: (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
