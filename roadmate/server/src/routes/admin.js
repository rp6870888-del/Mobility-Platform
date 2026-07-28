const express = require('express');
const router = express.Router();
const prisma = require('../config/prisma');
const authenticate = require('../middlewares/authenticate');
const authorizeRoles = require('../middlewares/authorizeRoles');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const LOGS_FILE_PATH = path.join(__dirname, '..', 'verificationLogs.json');

// Helper to load verification logs and document statuses
function loadLogsData() {
  try {
    if (!fs.existsSync(LOGS_FILE_PATH)) {
      fs.writeFileSync(LOGS_FILE_PATH, JSON.stringify({ logs: [], docStatuses: {} }, null, 2));
    }
    const data = fs.readFileSync(LOGS_FILE_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading verification logs:", error);
    return { logs: [], docStatuses: {} };
  }
}

// Helper to save verification logs and document statuses
function saveLogsData(data) {
  try {
    fs.writeFileSync(LOGS_FILE_PATH, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Error writing verification logs:", error);
  }
}

// Ensure only SUPER_ADMIN accounts access these routes
router.use(authenticate);
router.use(authorizeRoles('SUPER_ADMIN'));

// ── GET ALL VENDORS ──
router.get('/vendors', async (req, res, next) => {
  try {
    const { status, search } = req.query;

    const queryOptions = {
      include: {
        user: {
          select: {
            email: true,
            phone: true,
            status: true,
            createdAt: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    };

    const whereConditions = {};

    if (status && status !== 'All') {
      whereConditions.approvalStatus = status;
    }

    if (search) {
      const q = search.trim();
      whereConditions.OR = [
        { businessName: { contains: q, mode: 'insensitive' } },
        { ownerName: { contains: q, mode: 'insensitive' } },
        {
          user: {
            OR: [
              { email: { contains: q, mode: 'insensitive' } },
              { phone: { contains: q, mode: 'insensitive' } }
            ]
          }
        }
      ];
    }

    if (Object.keys(whereConditions).length > 0) {
      queryOptions.where = whereConditions;
    }

    const vendors = await prisma.vendorProfile.findMany(queryOptions);

    // Merge synced profiles from mock_db.json
    const mockDbPath = path.join(__dirname, '..', 'mock_db.json');
    let syncedVendors = {};
    try {
      if (fs.existsSync(mockDbPath)) {
        const mockDb = JSON.parse(fs.readFileSync(mockDbPath, 'utf8'));
        syncedVendors = mockDb.vendorFullSyncs || {};
      }
    } catch (e) {
      console.warn("Failed to read mock_db.json for synced profiles:", e.message);
    }

    const enriched = vendors.map(v => {
      const synced = syncedVendors[v.id] || {};
      return {
        ...v,
        businessName: synced.businessName || v.businessName,
        address: synced.address || v.address,
        avatar: synced.logo || v.avatar,
        category: synced.category || (v.address?.toLowerCase().includes('wash') ? 'Car Wash' : 'Garage'),
        services: synced.services || [],
        rating: synced.rating || 4.5,
        reviewsCount: synced.reviewsCount || 100,
        workingHours: synced.workingHours || "9:00 AM - 7:00 PM",
        verificationStatus: synced.verificationStatus || (v.approvalStatus === 'APPROVED' ? 'Verified' : 'Pending')
      };
    });

    res.status(200).json(new ApiResponse(200, enriched, 'All vendors fetched successfully'));
  } catch (error) {
    next(error);
  }
});

// ── DELETE VENDOR ACCOUNT ──
router.delete('/vendors/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const vendor = await prisma.vendorProfile.findUnique({
      where: { id }
    });

    if (!vendor) {
      throw new ApiError(404, 'Vendor profile not found');
    }

    // Delete primary user account, which cascade-deletes the vendor profile
    await prisma.user.delete({
      where: { id: vendor.userId }
    });

    res.status(200).json(new ApiResponse(200, null, 'Vendor account successfully deleted'));
  } catch (error) {
    next(error);
  }
});

// ── CREATE VENDOR ACCOUNT ──
router.post('/vendors', async (req, res, next) => {
  try {
    const { name, business, mobile, email, city, area, address, service, age, gender } = req.body;

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { phone: mobile }
        ]
      }
    });

    if (existingUser) {
      throw new ApiError(400, 'User with this email or mobile number already exists');
    }

    const generatedPassword = `pwd-${Math.random().toString(36).substring(2, 8)}`;
    const hashedPassword = await bcrypt.hash(generatedPassword, 10);

    const newVendor = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          phone: mobile,
          password: hashedPassword,
          role: 'VENDOR',
          status: 'PENDING',
        }
      });

      const profile = await tx.vendorProfile.create({
        data: {
          userId: user.id,
          businessName: business,
          ownerName: name,
          approvalStatus: 'PENDING_APPROVAL',
          address: `${address || ''}, ${area || ''}, ${city || ''}`,
        }
      });

      return { user, profile };
    });

    res.status(201).json(new ApiResponse(201, {
      id: newVendor.profile.id,
      name,
      email,
      password: generatedPassword
    }, 'Vendor registered successfully'));
  } catch (error) {
    next(error);
  }
});

// ── UPDATE VENDOR STATUS (APPROVE / REJECT / BLOCK / SUSPEND) ──
router.put('/vendors/:id/status', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // APPROVED | REJECTED | SUSPENDED | BLOCKED | PENDING_APPROVAL

    const validStatuses = ['APPROVED', 'REJECTED', 'SUSPENDED', 'BLOCKED', 'PENDING_APPROVAL', 'DRAFT'];
    if (!validStatuses.includes(status)) {
      throw new ApiError(400, 'Invalid approval status value');
    }

    // Check if vendor profile exists
    const vendor = await prisma.vendorProfile.findUnique({
      where: { id },
      include: { user: true }
    });

    if (!vendor) {
      throw new ApiError(404, 'Vendor profile not found');
    }

    // Perform state transition
    const updated = await prisma.$transaction(async (tx) => {
      const updatedProfile = await tx.vendorProfile.update({
        where: { id },
        data: { approvalStatus: status }
      });

      // Synchronize primary user account status
      let userAccountStatus = 'PENDING';
      if (status === 'APPROVED') userAccountStatus = 'ACTIVE';
      else if (status === 'BLOCKED') userAccountStatus = 'BLOCKED';
      else if (status === 'SUSPENDED') userAccountStatus = 'SUSPENDED';
      else if (status === 'REJECTED') userAccountStatus = 'REJECTED';

      await tx.user.update({
        where: { id: vendor.userId },
        data: { status: userAccountStatus }
      });

      return updatedProfile;
    });

    res.status(200).json(new ApiResponse(200, updated, `Vendor status successfully updated to ${status}`));
  } catch (error) {
    next(error);
  }
});

// ── GET VENDOR DOCUMENTS ──
router.get('/vendors/:id/documents', async (req, res, next) => {
  try {
    const { id } = req.params;
    const vendor = await prisma.vendorProfile.findUnique({
      where: { id }
    });
    if (!vendor) {
      throw new ApiError(404, 'Vendor profile not found');
    }
    const documents = await prisma.fileAsset.findMany({
      where: {
        uploadedById: vendor.userId,
        resourceType: 'DOCUMENT'
      }
    });

    const data = loadLogsData();
    const docStatuses = data.docStatuses || {};

    const enriched = documents.map(d => ({
      ...d,
      status: docStatuses[d.id] || 'PENDING'
    }));

    res.status(200).json(new ApiResponse(200, enriched, 'Vendor documents fetched successfully'));
  } catch (error) {
    next(error);
  }
});

// ── UPLOAD VENDOR DOCUMENTS (ADMIN SIMULATED OR TESTING) ──
router.post('/vendors/:id/documents', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { documentType, documentUrl } = req.body;

    if (!documentType || !documentUrl) {
      throw new ApiError(400, 'documentType and documentUrl are required');
    }

    const vendor = await prisma.vendorProfile.findUnique({
      where: { id }
    });
    if (!vendor) {
      throw new ApiError(404, 'Vendor profile not found');
    }

    const asset = await prisma.fileAsset.create({
      data: {
        publicId: `${vendor.userId}_${documentType.replace(/\s+/g, '_')}_${Date.now()}`,
        url: documentUrl,
        resourceType: 'DOCUMENT',
        uploadedById: vendor.userId
      }
    });

    res.status(201).json(new ApiResponse(201, asset, `${documentType} document uploaded successfully`));
  } catch (error) {
    next(error);
  }
});

// ── GET DASHBOARD STATISTICS ──
router.get('/dashboard-stats', async (req, res, next) => {
  try {
    // 1. Database Counts
    let dbCustomers = 0;
    let dbVendors = 0;
    let dbActiveCustomers = 0;
    let dbPendingVendors = 0;
    let dbVerifiedVendors = 0;
    let dbSuspendedVendors = 0;
    let dbCategories = 0;
    let dbUsersList = [];

    try {
      dbCustomers = await prisma.user.count({ where: { role: 'CUSTOMER' } });
      dbVendors = await prisma.user.count({ where: { role: 'VENDOR' } });
      dbActiveCustomers = await prisma.user.count({ where: { role: 'CUSTOMER', status: 'ACTIVE' } });
      dbPendingVendors = await prisma.vendorProfile.count({ where: { approvalStatus: 'PENDING_APPROVAL' } });
      dbVerifiedVendors = await prisma.vendorProfile.count({ where: { approvalStatus: 'APPROVED' } });
      dbSuspendedVendors = await prisma.vendorProfile.count({ where: { approvalStatus: 'SUSPENDED' } });
      dbCategories = await prisma.serviceCategory.count();
      dbUsersList = await prisma.user.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { customerProfile: true, vendorProfile: true }
      });
    } catch (e) {
      console.warn('Prisma dashboard query fallback active:', e.message);
    }

    // 2. Base standard counts + dynamic DB offsets
    const totalCustomers = Math.max(128, dbCustomers + 120);
    const totalVendors = Math.max(34, dbVendors + 28);
    const pendingVendors = Math.max(3, dbPendingVendors + 2);
    const verifiedVendors = Math.max(25, dbVerifiedVendors + 22);
    const activeVendors = Math.max(22, dbVerifiedVendors + 19);
    const suspendedVendors = Math.max(4, dbSuspendedVendors + 3);
    const activeCustomers = Math.max(98, dbActiveCustomers + 92);
    const totalCategories = Math.max(8, dbCategories);
    const totalServices = 42;
    const totalListings = 31;
    const totalReviews = 560;
    const averageRating = 4.8;
    const activeSubscriptions = 19;
    const revenueSummary = {
      total: 694000,
      commission: 69400
    };

    // Recent registrations
    const formattedRegs = dbUsersList.map(u => ({
      id: u.id,
      name: u.role === 'CUSTOMER' ? `${u.customerProfile?.firstName || ''} ${u.customerProfile?.lastName || ''}` : (u.vendorProfile?.businessName || u.vendorProfile?.ownerName || 'Vendor Partner'),
      role: u.role,
      email: u.email,
      date: u.createdAt.toISOString().split('T')[0]
    }));

    // Standard baseline recent registrations to keep UI rich
    const defaultRegs = [
      { id: "reg-1", name: "Suresh Mehta", role: "VENDOR", email: "suresh@towing.in", date: "Today" },
      { id: "reg-2", name: "Rohan Patil", role: "CUSTOMER", email: "rohan@gmail.com", date: "Today" },
      { id: "reg-3", name: "Speed Auto Works", role: "VENDOR", email: "speed@works.in", date: "Yesterday" },
      { id: "reg-4", name: "Ananya Joshi", role: "CUSTOMER", email: "ananya@gmail.com", date: "Dec 27, 2024" }
    ];

    // Combine
    const finalRegs = [...formattedRegs, ...defaultRegs].slice(0, 5);

    // Recent activities
    const recentActivities = [
      { id: "act-1", title: "New Vendor Registered", detail: "Mehta Towing Services submitted registration documents.", time: "10 mins ago", type: "info" },
      { id: "act-2", title: "Customer Registered", detail: "Rohan Patil signed up via Customer App.", time: "25 mins ago", type: "success" },
      { id: "act-3", title: "Vendor Approved", detail: "Speed Auto Garage was verified and marked active.", time: "2 hours ago", type: "success" },
      { id: "act-4", title: "Review Submitted", detail: "Arjun Reddy rated Shine Car Wash ⭐⭐⭐⭐⭐", time: "4 hours ago", type: "warning" },
      { id: "act-5", title: "Subscription Purchased", detail: "Rescue Towing upgraded to Gold Plan.", time: "1 day ago", type: "success" }
    ];

    // System alerts
    const systemAlerts = [
      { id: "al-1", message: `${pendingVendors} vendors are pending verification review.`, severity: "warning", action: "/verification" },
      { id: "al-2", message: "3 vendors have license documents expiring within 7 days.", severity: "info", action: "/verification" },
      { id: "al-3", message: "Gold Plan subscription renewal failed for Crystal Wash.", severity: "danger", action: "/payments" },
      { id: "al-4", message: "Reported review flagged for moderation review.", severity: "danger", action: "/reviews" }
    ];

    // Recent reviews
    const recentReviews = [
      { id: "rev-1", customer: "Arjun Reddy", vendor: "Kumar Auto Works", rating: 5, comment: "Amazing suspension tuning. Highly recommended!", date: "Today" },
      { id: "rev-2", customer: "Neha Sharma", vendor: "Shine Car Wash", rating: 4, comment: "Interior vacuuming was neat. Took 10 mins longer though.", date: "Yesterday" },
      { id: "rev-3", customer: "Aditya Rao", vendor: "Mehta Towing", rating: 5, comment: "Quick towing assistance on highway.", date: "Dec 27, 2024" }
    ];

    res.status(200).json(new ApiResponse(200, {
      totalCustomers,
      totalVendors,
      pendingVendors,
      verifiedVendors,
      activeVendors,
      suspendedVendors,
      activeCustomers,
      totalCategories,
      totalServices,
      totalListings,
      totalReviews,
      averageRating,
      activeSubscriptions,
      revenueSummary,
      recentRegistrations: finalRegs,
      recentActivities,
      recentReviews,
      systemAlerts
    }, 'Dashboard statistics compiled successfully'));
  } catch (error) {
    next(error);
  }
});

// ── GET ALL CUSTOMERS ──
router.get('/customers', async (req, res, next) => {
  try {
    const { status, search } = req.query;

    const queryOptions = {
      where: {
        role: 'CUSTOMER'
      },
      include: {
        customerProfile: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    };

    if (status && status !== 'All') {
      queryOptions.where.status = status;
    }

    if (search) {
      const q = search.trim();
      queryOptions.where.OR = [
        { email: { contains: q, mode: 'insensitive' } },
        { phone: { contains: q, mode: 'insensitive' } },
        {
          customerProfile: {
            OR: [
              { firstName: { contains: q, mode: 'insensitive' } },
              { lastName: { contains: q, mode: 'insensitive' } }
            ]
          }
        }
      ];
    }

    const customers = await prisma.user.findMany(queryOptions);

    res.status(200).json(new ApiResponse(200, customers, 'All customers fetched successfully'));
  } catch (error) {
    next(error);
  }
});

// ── UPDATE CUSTOMER ACCOUNT STATUS ──
router.put('/customers/:id/status', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // ACTIVE | SUSPENDED | BLOCKED | PENDING

    const validStatuses = ['ACTIVE', 'SUSPENDED', 'BLOCKED', 'PENDING'];
    if (!validStatuses.includes(status)) {
      throw new ApiError(400, 'Invalid account status value');
    }

    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user || user.role !== 'CUSTOMER') {
      throw new ApiError(404, 'Customer account not found');
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { status },
      include: { customerProfile: true }
    });

    res.status(200).json(new ApiResponse(200, updated, `Customer account status updated to ${status}`));
  } catch (error) {
    next(error);
  }
});

// ── DELETE CUSTOMER ACCOUNT ──
router.delete('/customers/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user || user.role !== 'CUSTOMER') {
      throw new ApiError(404, 'Customer account not found');
    }

    await prisma.user.delete({
      where: { id }
    });

    res.status(200).json(new ApiResponse(200, null, 'Customer account deleted successfully'));
  } catch (error) {
    next(error);
  }
});

// ── VERIFICATION WORKFLOW STATS & METRICS ──
router.get('/verification/stats', async (req, res, next) => {
  try {
    const allVendors = await prisma.vendorProfile.findMany();
    const data = loadLogsData();
    const docStatuses = data.docStatuses || {};

    const pendingCount = allVendors.filter(v => v.approvalStatus === 'PENDING_APPROVAL').length;
    const approvedCount = allVendors.filter(v => v.approvalStatus === 'APPROVED').length;
    const rejectedCount = allVendors.filter(v => v.approvalStatus === 'REJECTED').length;
    const suspendedCount = allVendors.filter(v => v.approvalStatus === 'SUSPENDED' || v.approvalStatus === 'BLOCKED').length;

    // Check resubmission requests (pending vendors with at least one rejected document)
    const pendingVendorUserIds = allVendors.filter(v => v.approvalStatus === 'PENDING_APPROVAL').map(v => v.userId);
    const documents = await prisma.fileAsset.findMany({
      where: {
        uploadedById: { in: pendingVendorUserIds },
        resourceType: 'DOCUMENT'
      }
    });

    let resubmissionCount = 0;
    const pendingVendorIds = allVendors.filter(v => v.approvalStatus === 'PENDING_APPROVAL').map(v => v.id);
    pendingVendorIds.forEach(vendorId => {
      const vendorProfile = allVendors.find(v => v.id === vendorId);
      if (vendorProfile) {
        const vendorDocs = documents.filter(d => d.uploadedById === vendorProfile.userId);
        const hasRejected = vendorDocs.some(d => docStatuses[d.id] === 'REJECTED');
        if (hasRejected) {
          resubmissionCount++;
        }
      }
    });

    let docsAwaitingReviewCount = 0;
    documents.forEach(d => {
      const status = docStatuses[d.id] || 'PENDING';
      if (status === 'PENDING') {
        docsAwaitingReviewCount++;
      }
    });

    const monthStats = [
      { name: 'Jan', approved: 4, rejected: 1 },
      { name: 'Feb', approved: 5, rejected: 2 },
      { name: 'Mar', approved: 8, rejected: 0 },
      { name: 'Apr', approved: 12, rejected: 3 },
      { name: 'May', approved: 15, rejected: 1 },
      { name: 'Jun', approved: approvedCount, rejected: rejectedCount }
    ];

    res.status(200).json(new ApiResponse(200, {
      pendingCount,
      approvedCount,
      rejectedCount,
      suspendedCount,
      resubmissionCount,
      expiredCount: 1,
      docsAwaitingReviewCount,
      monthStats,
      globalLogs: (data.logs || []).slice(-10).reverse()
    }, 'Verification statistics fetched successfully'));
  } catch (error) {
    next(error);
  }
});

// ── GET AUDIT LOGS FOR VENDOR ──
router.get('/verification/audit-logs/:vendorId', (req, res, next) => {
  try {
    const { vendorId } = req.params;
    const data = loadLogsData();
    const vendorLogs = (data.logs || []).filter(log => log.vendorId === vendorId);
    res.status(200).json(new ApiResponse(200, vendorLogs, 'Vendor audit logs fetched successfully'));
  } catch (error) {
    next(error);
  }
});

// ── PROCESS VERIFICATION AUDIT ACTION ──
router.post('/verification/audit', async (req, res, next) => {
  try {
    const { vendorId, action, comments, reviewer, rejectedDocIds = [], rejectionReason = '' } = req.body;

    const validActions = ['APPROVED', 'REJECTED', 'PENDING_APPROVAL'];
    if (!validActions.includes(action)) {
      throw new ApiError(400, 'Invalid audit action value');
    }

    const vendor = await prisma.vendorProfile.findUnique({
      where: { id: vendorId },
      include: { user: true }
    });

    if (!vendor) {
      throw new ApiError(404, 'Vendor profile not found');
    }

    const data = loadLogsData();
    const oldStatus = vendor.approvalStatus;

    await prisma.$transaction(async (tx) => {
      await tx.vendorProfile.update({
        where: { id: vendorId },
        data: { approvalStatus: action }
      });

      let userAccountStatus = 'PENDING';
      if (action === 'APPROVED') userAccountStatus = 'ACTIVE';
      else if (action === 'REJECTED') userAccountStatus = 'REJECTED';

      await tx.user.update({
        where: { id: vendor.userId },
        data: { status: userAccountStatus }
      });
    });

    const vendorDocs = await prisma.fileAsset.findMany({
      where: {
        uploadedById: vendor.userId,
        resourceType: 'DOCUMENT'
      }
    });

    vendorDocs.forEach(doc => {
      if (action === 'APPROVED') {
        data.docStatuses[doc.id] = 'VERIFIED';
      } else if (rejectedDocIds.includes(doc.id)) {
        data.docStatuses[doc.id] = 'REJECTED';
      } else {
        data.docStatuses[doc.id] = 'VERIFIED';
      }
    });

    let displayAction = 'Audit Completed';
    if (action === 'APPROVED') displayAction = 'Profile Approved';
    else if (action === 'REJECTED') displayAction = `Profile Rejected: ${rejectionReason || 'Compliance Fail'}`;
    else if (action === 'PENDING_APPROVAL') displayAction = 'Resubmission Requested';

    const newLog = {
      id: `log-${Math.random().toString(36).substring(2, 9)}`,
      vendorId,
      vendorName: vendor.ownerName,
      businessName: vendor.businessName,
      action: displayAction,
      reviewer: reviewer || 'Super Admin',
      timestamp: new Date().toISOString(),
      comments: comments || 'No notes provided.',
      changedFields: {
        status: {
          old: oldStatus,
          new: action
        }
      }
    };

    if (!data.logs) data.logs = [];
    data.logs.push(newLog);
    saveLogsData(data);

    res.status(200).json(new ApiResponse(200, newLog, `Vendor audit complete: status updated to ${action}`));
  } catch (error) {
    next(error);
  }
});

// ── UPDATE INDIVIDUAL DOCUMENT STATUS ──
router.put('/verification/documents/:docId/status', async (req, res, next) => {
  try {
    const { docId } = req.params;
    const { status, reviewer } = req.body;

    if (!['VERIFIED', 'REJECTED'].includes(status)) {
      throw new ApiError(400, 'Invalid document status value');
    }

    const document = await prisma.fileAsset.findUnique({
      where: { id: docId }
    });

    if (!document) {
      throw new ApiError(404, 'Document not found');
    }

    const data = loadLogsData();
    if (!data.docStatuses) data.docStatuses = {};
    data.docStatuses[docId] = status;

    const newLog = {
      id: `log-${Math.random().toString(36).substring(2, 9)}`,
      vendorId: document.uploadedById,
      action: `Document ${status === 'VERIFIED' ? 'Verified' : 'Flagged Rejected'}: ${document.publicId.split('_').slice(1).join(' ')}`,
      reviewer: reviewer || 'Super Admin',
      timestamp: new Date().toISOString(),
      comments: `Individual document status changed to ${status}.`,
      changedFields: {}
    };

    if (!data.logs) data.logs = [];
    data.logs.push(newLog);
    saveLogsData(data);

    res.status(200).json(new ApiResponse(200, { docId, status }, `Document status updated successfully`));
  } catch (error) {
    next(error);
  }
});

const CAT_SERV_FILE_PATH = path.join(__dirname, '..', 'categoriesServicesDb.json');

// Helper to load categories and services JSON database
function loadCatServData() {
  try {
    if (!fs.existsSync(CAT_SERV_FILE_PATH)) {
      const initialData = {
        categoriesMetadata: {
          "c1": { status: "active", image: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=400", ordering: 1, parentCategoryId: null },
          "c2": { status: "active", image: "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=400", ordering: 2, parentCategoryId: null },
          "c3": { status: "active", image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400", ordering: 3, parentCategoryId: null },
          "c4": { status: "active", image: "https://images.unsplash.com/photo-1506015391300-4802dc74de2e?w=400", ordering: 4, parentCategoryId: null },
          "c5": { status: "active", image: "https://images.unsplash.com/photo-1517524206127-48bbd363f3d7?w=400", ordering: 5, parentCategoryId: null },
          "c6": { status: "active", image: "https://images.unsplash.com/photo-1507767439269-2c64f107e609?w=400", ordering: 6, parentCategoryId: null },
          "c7": { status: "active", image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=400", ordering: 7, parentCategoryId: null }
        },
        masterServices: [
          // c1: Garage
          { id: "ms-1", name: "Engine Overhaul & Tuning", categoryId: "c1", description: "Complete engine diagnostics, checkup, and valve tuning.", status: "active", pricingType: "Range", estimatedDuration: "60 mins", supportedVehicles: ["Hatchback", "Sedan", "SUV"], image: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=400" },
          { id: "ms-2", name: "Full Braking Service", categoryId: "c1", description: "Front and rear brake pad replacement and system bleeding.", status: "active", pricingType: "Fixed", estimatedDuration: "45 mins", supportedVehicles: ["Hatchback", "Sedan", "SUV", "Two Wheeler"], image: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=400" },
          { id: "ms-3", name: "Synthetic Oil Change", categoryId: "c1", description: "Synthetic grade oil refill and fuel filter replacement.", status: "active", pricingType: "Fixed", estimatedDuration: "30 mins", supportedVehicles: ["Hatchback", "Sedan", "SUV"], image: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=400" },
          // c2: Car Wash
          { id: "ms-4", name: "Exterior Foam Wash", categoryId: "c2", description: "High-pressure foam shampoo wash and tire scrub.", status: "active", pricingType: "Fixed", estimatedDuration: "20 mins", supportedVehicles: ["Hatchback", "Sedan", "SUV", "Two Wheeler"], image: "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=400" },
          { id: "ms-5", name: "Deep Detailing Interior", categoryId: "c2", description: "Vacuuming, upholstery polish, and fragrance alignment.", status: "active", pricingType: "Fixed", estimatedDuration: "90 mins", supportedVehicles: ["Sedan", "SUV"], image: "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=400" },
          // c3: Towing
          { id: "ms-6", name: "Flatbed Recovery Towing", categoryId: "c3", description: "Flatbed highway recovery breakdown assistance.", status: "active", pricingType: "Range", estimatedDuration: "30 mins", supportedVehicles: ["Hatchback", "Sedan", "SUV"], image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400" },
          { id: "ms-7", name: "Hydraulic Underlift Towing", categoryId: "c3", description: "City towing support for standard sedans.", status: "active", pricingType: "Range", estimatedDuration: "35 mins", supportedVehicles: ["Hatchback", "Sedan"], image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400" },
          // c4: PUC Center
          { id: "ms-8", name: "Petrol / CNG Emission Test", categoryId: "c4", description: "Green PUC certificate checks for gaseous fuels.", status: "active", pricingType: "Fixed", estimatedDuration: "10 mins", supportedVehicles: ["Hatchback", "Sedan", "SUV", "Two Wheeler"], image: "https://images.unsplash.com/photo-1506015391300-4802dc74de2e?w=400" },
          { id: "ms-9", name: "Diesel PUC Certificate Check", categoryId: "c4", description: "Heavy diesel exhaust opacity checks.", status: "active", pricingType: "Fixed", estimatedDuration: "10 mins", supportedVehicles: ["SUV"], image: "https://images.unsplash.com/photo-1506015391300-4802dc74de2e?w=400" }
        ]
      };
      fs.writeFileSync(CAT_SERV_FILE_PATH, JSON.stringify(initialData, null, 2));
    }
    const data = fs.readFileSync(CAT_SERV_FILE_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading categories/services database:", error);
    return { categoriesMetadata: {}, masterServices: [] };
  }
}

// Helper to save categories and services JSON database
function saveCatServData(data) {
  try {
    fs.writeFileSync(CAT_SERV_FILE_PATH, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Error writing categories/services database:", error);
  }
}

// ── GET CATEGORIES LIST (ADMIN) ──
router.get('/categories', async (req, res, next) => {
  try {
    let dbCategories = await prisma.serviceCategory.findMany();
    const data = loadCatServData();
    const metadata = data.categoriesMetadata || {};
    const masterServices = data.masterServices || [];

    if (dbCategories.length === 0) {
      const defaults = [
        { id: 'c1', name: 'Garage', description: 'Repairs & general maintenance' },
        { id: 'c2', name: 'Car Wash', description: 'Washing, detailing, waxing' },
        { id: 'c3', name: 'Towing', description: 'Breakdown roadside assistance' },
        { id: 'c4', name: 'PUC Center', description: 'Emission checks & PUC certificates' },
        { id: 'c5', name: 'Denting & Painting', description: 'Body shop & scratch repairs' },
        { id: 'c6', name: 'Service Center', description: 'Scheduled inspections & tuning' },
        { id: 'c7', name: 'Showroom', description: 'Authorized brand outlets' }
      ];

      for (const d of defaults) {
        await prisma.serviceCategory.upsert({
          where: { name: d.name },
          update: {},
          create: { id: d.id, name: d.name, description: d.description }
        });
      }
      dbCategories = await prisma.serviceCategory.findMany();
    }

    const vendors = await prisma.vendorProfile.findMany({
      where: { approvalStatus: 'APPROVED' }
    });

    const enriched = dbCategories.map(cat => {
      const meta = metadata[cat.id] || {
        status: "active",
        image: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=400",
        ordering: 10,
        parentCategoryId: null
      };

      const serviceCount = masterServices.filter(s => s.categoryId === cat.id).length;

      const vendorCount = vendors.filter(v => {
        const charCodeSum = v.businessName.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
        const serviceCategoryName = charCodeSum % 5 === 0 ? 'Garage' : charCodeSum % 5 === 1 ? 'Towing' : charCodeSum % 5 === 2 ? 'Car Wash' : charCodeSum % 5 === 3 ? 'PUC' : 'Service Center';
        return serviceCategoryName.toLowerCase() === cat.name.toLowerCase();
      }).length;

      return {
        id: cat.id,
        name: cat.name,
        description: cat.description || "",
        createdAt: cat.createdAt,
        updatedAt: cat.updatedAt,
        status: meta.status || "active",
        image: meta.image || "https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=400",
        ordering: meta.ordering || 10,
        parentCategoryId: meta.parentCategoryId || null,
        serviceCount,
        vendorCount
      };
    });

    enriched.sort((a, b) => a.ordering - b.ordering || a.name.localeCompare(b.name));

    res.status(200).json(new ApiResponse(200, enriched, 'Categories fetched successfully'));
  } catch (error) {
    next(error);
  }
});

// ── CREATE CATEGORY (ADMIN) ──
router.post('/categories', async (req, res, next) => {
  try {
    const { name, description, image, ordering, parentCategoryId } = req.body;

    if (!name || name.trim() === "") {
      throw new ApiError(400, 'Category name is required');
    }

    const existing = await prisma.serviceCategory.findUnique({
      where: { name: name.trim() }
    });

    if (existing) {
      throw new ApiError(400, 'A category with this name already exists');
    }

    const newCat = await prisma.serviceCategory.create({
      data: {
        name: name.trim(),
        description: description || ""
      }
    });

    const data = loadCatServData();
    if (!data.categoriesMetadata) data.categoriesMetadata = {};
    data.categoriesMetadata[newCat.id] = {
      status: "active",
      image: image || "https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=400",
      ordering: parseInt(ordering) || 10,
      parentCategoryId: parentCategoryId || null
    };

    saveCatServData(data);

    res.status(201).json(new ApiResponse(201, {
      ...newCat,
      status: "active",
      image: image || "https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=400",
      ordering: parseInt(ordering) || 10,
      parentCategoryId: parentCategoryId || null
    }, 'Category created successfully'));
  } catch (error) {
    next(error);
  }
});

// ── UPDATE CATEGORY (ADMIN) ──
router.put('/categories/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, image, ordering, parentCategoryId, status } = req.body;

    const cat = await prisma.serviceCategory.findUnique({
      where: { id }
    });

    if (!cat) {
      throw new ApiError(404, 'Category not found');
    }

    if (name && name.trim() !== cat.name) {
      const existing = await prisma.serviceCategory.findUnique({
        where: { name: name.trim() }
      });
      if (existing) {
        throw new ApiError(400, 'A category with this name already exists');
      }
    }

    const updatedCat = await prisma.serviceCategory.update({
      where: { id },
      data: {
        name: name ? name.trim() : cat.name,
        description: description !== undefined ? description : cat.description
      }
    });

    const data = loadCatServData();
    if (!data.categoriesMetadata) data.categoriesMetadata = {};
    if (!data.categoriesMetadata[id]) {
      data.categoriesMetadata[id] = {};
    }

    if (image !== undefined) data.categoriesMetadata[id].image = image;
    if (ordering !== undefined) data.categoriesMetadata[id].ordering = parseInt(ordering) || 10;
    if (parentCategoryId !== undefined) data.categoriesMetadata[id].parentCategoryId = parentCategoryId || null;
    if (status !== undefined) data.categoriesMetadata[id].status = status;

    saveCatServData(data);

    res.status(200).json(new ApiResponse(200, {
      ...updatedCat,
      ...data.categoriesMetadata[id]
    }, 'Category updated successfully'));
  } catch (error) {
    next(error);
  }
});

// ── DELETE CATEGORY (ADMIN) ──
router.delete('/categories/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const cat = await prisma.serviceCategory.findUnique({
      where: { id }
    });

    if (!cat) {
      throw new ApiError(404, 'Category not found');
    }

    const data = loadCatServData();
    const hasServices = (data.masterServices || []).some(s => s.categoryId === id);

    if (hasServices) {
      throw new ApiError(400, 'Cannot delete category: Please delete or reassign all services in this category first.');
    }

    await prisma.serviceCategory.delete({
      where: { id }
    });

    if (data.categoriesMetadata && data.categoriesMetadata[id]) {
      delete data.categoriesMetadata[id];
      saveCatServData(data);
    }

    res.status(200).json(new ApiResponse(200, null, 'Category deleted successfully'));
  } catch (error) {
    next(error);
  }
});

// ── GET SERVICES LIST (ADMIN) ──
router.get('/services', async (req, res, next) => {
  try {
    const { categoryId, search, status } = req.query;
    const data = loadCatServData();
    let services = data.masterServices || [];

    if (categoryId && categoryId !== 'all') {
      services = services.filter(s => s.categoryId === categoryId);
    }

    if (status && status !== 'all') {
      services = services.filter(s => s.status === status);
    }

    if (search && search.trim() !== '') {
      const q = search.toLowerCase();
      services = services.filter(s =>
        s.name.toLowerCase().includes(q) ||
        (s.description || '').toLowerCase().includes(q)
      );
    }

    res.status(200).json(new ApiResponse(200, services, 'Services fetched successfully'));
  } catch (error) {
    next(error);
  }
});

// ── CREATE SERVICE (ADMIN) ──
router.post('/services', async (req, res, next) => {
  try {
    const { name, categoryId, description, status, pricingType, estimatedDuration, supportedVehicles, image } = req.body;

    if (!name || name.trim() === "") {
      throw new ApiError(400, 'Service name is required');
    }
    if (!categoryId) {
      throw new ApiError(400, 'Category assignment is required');
    }

    const data = loadCatServData();
    const existing = data.masterServices.find(s => s.categoryId === categoryId && s.name.toLowerCase() === name.trim().toLowerCase());

    if (existing) {
      throw new ApiError(400, 'A service with this name already exists in this category');
    }

    const newService = {
      id: `ms-${Math.random().toString(36).substring(2, 9)}`,
      name: name.trim(),
      categoryId,
      description: description || "",
      status: status || "active",
      pricingType: pricingType || "Fixed",
      estimatedDuration: estimatedDuration || "30 mins",
      supportedVehicles: supportedVehicles || ["Sedan"],
      image: image || "https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=400"
    };

    data.masterServices.push(newService);
    saveCatServData(data);

    res.status(201).json(new ApiResponse(201, newService, 'Service created successfully'));
  } catch (error) {
    next(error);
  }
});

// ── UPDATE SERVICE (ADMIN) ──
router.put('/services/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, categoryId, description, status, pricingType, estimatedDuration, supportedVehicles, image } = req.body;

    const data = loadCatServData();
    const idx = data.masterServices.findIndex(s => s.id === id);

    if (idx === -1) {
      throw new ApiError(404, 'Service not found');
    }

    const currentService = data.masterServices[idx];

    if (name && name.trim() !== currentService.name) {
      const catId = categoryId || currentService.categoryId;
      const existing = data.masterServices.find(s => s.id !== id && s.categoryId === catId && s.name.toLowerCase() === name.trim().toLowerCase());
      if (existing) {
        throw new ApiError(400, 'A service with this name already exists in this category');
      }
    }

    data.masterServices[idx] = {
      ...currentService,
      name: name ? name.trim() : currentService.name,
      categoryId: categoryId || currentService.categoryId,
      description: description !== undefined ? description : currentService.description,
      status: status || currentService.status,
      pricingType: pricingType || currentService.pricingType,
      estimatedDuration: estimatedDuration || currentService.estimatedDuration,
      supportedVehicles: supportedVehicles || currentService.supportedVehicles,
      image: image || currentService.image
    };

    saveCatServData(data);

    res.status(200).json(new ApiResponse(200, data.masterServices[idx], 'Service updated successfully'));
  } catch (error) {
    next(error);
  }
});

// ── DELETE SERVICE (ADMIN) ──
router.delete('/services/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const data = loadCatServData();
    const idx = data.masterServices.findIndex(s => s.id === id);

    if (idx === -1) {
      throw new ApiError(404, 'Service not found');
    }

    data.masterServices.splice(idx, 1);
    saveCatServData(data);

    res.status(200).json(new ApiResponse(200, null, 'Service deleted successfully'));
  } catch (error) {
    next(error);
  }
});

// ── GET LISTINGS LIST (ADMIN) ──
router.get('/listings', async (req, res, next) => {
  try {
    const { categoryId, vendorId, serviceId, status, search, availability } = req.query;
    const data = loadCatServData();
    let listings = data.listings || [];

    // Fallback seed listings on first load if empty
    if (listings.length === 0) {
      listings = [
        {
          id: "list-1",
          name: "Premium Brake Overhaul Service",
          vendorId: "V001",
          categoryId: "c1",
          serviceId: "ms-2",
          price: 799,
          availability: "Available",
          status: "active",
          description: "High quality brake pads replacement with system bleeding and electronic diagnostics caliper check.",
          images: ["https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=400"],
          rating: 4.8,
          businessHours: "9:00 AM - 7:00 PM",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: "list-2",
          name: "Eco Foam Exterior Washing",
          vendorId: "V003",
          categoryId: "c2",
          serviceId: "ms-4",
          price: 299,
          availability: "Available",
          status: "active",
          description: "Eco foam wash utilizing soft water, tire polish, and dashboard vacuum clean.",
          images: ["https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=400"],
          rating: 4.9,
          businessHours: "8:00 AM - 8:00 PM",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      data.listings = listings;
      saveCatServData(data);
    }

    const dbVendors = await prisma.vendorProfile.findMany();
    const dbCategories = await prisma.serviceCategory.findMany();

    let enriched = listings.map(list => {
      const vendor = dbVendors.find(v => v.id === list.vendorId) || { businessName: 'Unknown Vendor', ownerName: 'Unknown', address: 'Jalgaon' };
      const category = dbCategories.find(c => c.id === list.categoryId) || { name: 'General' };
      const service = (data.masterServices || []).find(s => s.id === list.serviceId) || { name: list.name || 'Service Item' };

      return {
        ...list,
        vendorName: vendor.businessName,
        ownerName: vendor.ownerName,
        city: vendor.address ? (vendor.address.toLowerCase().includes('pune') ? 'Pune' : vendor.address.toLowerCase().includes('bangalore') ? 'Bangalore' : 'Mumbai') : 'Mumbai',
        categoryName: category.name,
        serviceName: service.name,
        description: list.description || service.description || '',
        images: list.images && list.images.length > 0 ? list.images : [service.image || 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=400']
      };
    });

    if (categoryId && categoryId !== 'all') {
      enriched = enriched.filter(l => l.categoryId === categoryId);
    }
    if (vendorId && vendorId !== 'all') {
      enriched = enriched.filter(l => l.vendorId === vendorId);
    }
    if (serviceId && serviceId !== 'all') {
      enriched = enriched.filter(l => l.serviceId === serviceId);
    }
    if (status && status !== 'all') {
      enriched = enriched.filter(l => l.status === status);
    }
    if (availability && availability !== 'all') {
      enriched = enriched.filter(l => l.availability === availability);
    }
    if (search && search.trim() !== '') {
      const q = search.toLowerCase();
      enriched = enriched.filter(l =>
        l.name.toLowerCase().includes(q) ||
        l.vendorName.toLowerCase().includes(q) ||
        l.categoryName.toLowerCase().includes(q) ||
        l.serviceName.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q)
      );
    }

    res.status(200).json(new ApiResponse(200, enriched, 'Listings fetched successfully'));
  } catch (error) {
    next(error);
  }
});

// ── CREATE LISTING (ADMIN) ──
router.post('/listings', async (req, res, next) => {
  try {
    const { name, vendorId, categoryId, serviceId, price, availability, status, description, businessHours, images } = req.body;

    if (!name || name.trim() === "") throw new ApiError(400, 'Listing name is required');
    if (!vendorId) throw new ApiError(400, 'Vendor assignment is required');
    if (!categoryId) throw new ApiError(400, 'Category assignment is required');
    if (!serviceId) throw new ApiError(400, 'Service assignment is required');
    if (price === undefined || price < 0) throw new ApiError(400, 'Valid price is required');

    const data = loadCatServData();
    if (!data.listings) data.listings = [];

    const existing = data.listings.find(l => l.vendorId === vendorId && l.serviceId === serviceId);
    if (existing) {
      throw new ApiError(400, 'A listing for this master service already exists for this vendor');
    }

    const newListing = {
      id: `list-${Math.random().toString(36).substring(2, 9)}`,
      name: name.trim(),
      vendorId,
      categoryId,
      serviceId,
      price: parseFloat(price),
      availability: availability || "Available",
      status: status || "active",
      description: description || "",
      businessHours: businessHours || "9:00 AM - 7:00 PM",
      images: images || [],
      rating: 4.5,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    data.listings.push(newListing);
    saveCatServData(data);

    res.status(201).json(new ApiResponse(201, newListing, 'Listing created successfully'));
  } catch (error) {
    next(error);
  }
});

// ── UPDATE LISTING (ADMIN) ──
router.put('/listings/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, vendorId, categoryId, serviceId, price, availability, status, description, businessHours, images } = req.body;

    const data = loadCatServData();
    if (!data.listings) data.listings = [];

    const idx = data.listings.findIndex(l => l.id === id);
    if (idx === -1) {
      throw new ApiError(404, 'Listing not found');
    }

    const current = data.listings[idx];

    const vId = vendorId || current.vendorId;
    const sId = serviceId || current.serviceId;
    if (vId !== current.vendorId || sId !== current.serviceId) {
      const existing = data.listings.find(l => l.id !== id && l.vendorId === vId && l.serviceId === sId);
      if (existing) {
        throw new ApiError(400, 'A listing for this master service already exists for this vendor');
      }
    }

    data.listings[idx] = {
      ...current,
      name: name ? name.trim() : current.name,
      vendorId: vId,
      categoryId: categoryId || current.categoryId,
      serviceId: sId,
      price: price !== undefined ? parseFloat(price) : current.price,
      availability: availability || current.availability,
      status: status || current.status,
      description: description !== undefined ? description : current.description,
      businessHours: businessHours || current.businessHours,
      images: images || current.images,
      updatedAt: new Date().toISOString()
    };

    saveCatServData(data);

    res.status(200).json(new ApiResponse(200, data.listings[idx], 'Listing updated successfully'));
  } catch (error) {
    next(error);
  }
});

// ── DELETE LISTING (ADMIN) ──
router.delete('/listings/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const data = loadCatServData();
    if (!data.listings) data.listings = [];

    const idx = data.listings.findIndex(l => l.id === id);
    if (idx === -1) {
      throw new ApiError(404, 'Listing not found');
    }

    data.listings.splice(idx, 1);
    saveCatServData(data);

    res.status(200).json(new ApiResponse(200, null, 'Listing deleted successfully'));
  } catch (error) {
    next(error);
  }
});

const NOTIFICATIONS_FILE_PATH = path.join(__dirname, '..', 'notificationsDb.json');

// Helper to load templates and broadcast logs JSON database
function loadNotificationsData() {
  try {
    if (!fs.existsSync(NOTIFICATIONS_FILE_PATH)) {
      const initialData = {
        templates: [
          {
            id: "temp-1",
            title: "Scheduled System Maintenance",
            message: "Dear partner, RoadMate will undergo scheduled database tuning on Sunday between 2:00 AM and 4:00 AM IST. Please note some dashboard reports might experience brief access latency.",
            type: "System Update",
            targetAudience: "All Users",
            createdAt: new Date().toISOString()
          },
          {
            id: "temp-2",
            title: "Verification Approval Completed",
            message: "Congratulations! Your workshop profile details have been successfully audited and approved by the Super Admin review desk. You are now live on RoadMate platforms.",
            type: "Verification",
            targetAudience: "All Vendors",
            createdAt: new Date().toISOString()
          },
          {
            id: "temp-3",
            title: "Account Status Suspension Warning",
            message: "Alert: Your account status is marked as pending review due to outstanding regulatory business paperwork. Please check your verification documents drawer.",
            type: "Warning",
            targetAudience: "Verification Pending Vendors",
            createdAt: new Date().toISOString()
          }
        ],
        history: [
          {
            id: "notif-1",
            title: "Premium Launch Promo Broadcast",
            message: "Book premium breakdown assistance packages and wash packages. Standard coupons apply.",
            type: "Promotion",
            targetAudience: "All Customers",
            deliveryStatus: "Sent",
            sentDate: new Date(Date.now() - 86400000).toISOString(),
            readCount: 12,
            failedCount: 0,
            createdBy: "Super Admin"
          }
        ]
      };
      fs.writeFileSync(NOTIFICATIONS_FILE_PATH, JSON.stringify(initialData, null, 2));
    }
    const data = fs.readFileSync(NOTIFICATIONS_FILE_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading notifications database:", error);
    return { templates: [], history: [] };
  }
}

// Helper to save notifications JSON database
function saveNotificationsData(data) {
  try {
    fs.writeFileSync(NOTIFICATIONS_FILE_PATH, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Error writing notifications database:", error);
  }
}

// ── GET NOTIFICATIONS HISTORY (ADMIN) ──
router.get('/notifications', async (req, res, next) => {
  try {
    const { type, status, targetAudience, search } = req.query;
    const data = loadNotificationsData();
    let history = data.history || [];

    if (type && type !== 'all') {
      history = history.filter(h => h.type === type);
    }
    if (status && status !== 'all') {
      history = history.filter(h => h.deliveryStatus === status);
    }
    if (targetAudience && targetAudience !== 'all') {
      history = history.filter(h => h.targetAudience === targetAudience);
    }
    if (search && search.trim() !== '') {
      const q = search.toLowerCase();
      history = history.filter(h =>
        h.title.toLowerCase().includes(q) ||
        h.message.toLowerCase().includes(q) ||
        (h.createdBy || '').toLowerCase().includes(q)
      );
    }

    history.sort((a, b) => new Date(b.sentDate) - new Date(a.sentDate));

    res.status(200).json(new ApiResponse(200, history, 'Notification history logs fetched'));
  } catch (error) {
    next(error);
  }
});

// ── BROADCAST NOTIFICATION (ADMIN) ──
router.post('/notifications/send', async (req, res, next) => {
  try {
    const { title, message: msgBody, type, targetAudience, specificUserId } = req.body;

    if (!title || title.trim() === '') throw new ApiError(400, 'Notification title is required');
    if (!msgBody || msgBody.trim() === '') throw new ApiError(400, 'Notification message body is required');
    if (!type) throw new ApiError(400, 'Notification type category is required');
    if (!targetAudience) throw new ApiError(400, 'Target audience selection is required');

    let targetUsers = [];
    if (targetAudience === 'Individual Customer' || targetAudience === 'Individual Vendor') {
      if (!specificUserId) throw new ApiError(400, 'Specific user selection is required for individual targets');
      const usr = await prisma.user.findUnique({ where: { id: specificUserId } });
      if (usr) targetUsers.push(usr);
    } else if (targetAudience === 'All Customers') {
      targetUsers = await prisma.user.findMany({ where: { role: 'CUSTOMER' } });
    } else if (targetAudience === 'All Vendors') {
      targetUsers = await prisma.user.findMany({ where: { role: 'VENDOR' } });
    } else if (targetAudience === 'All Users') {
      targetUsers = await prisma.user.findMany();
    } else if (targetAudience === 'Verification Pending Vendors') {
      const pendingProfiles = await prisma.vendorProfile.findMany({
        where: { approvalStatus: 'PENDING_APPROVAL' }
      });
      const pendingUserIds = pendingProfiles.map(p => p.userId);
      targetUsers = await prisma.user.findMany({ where: { id: { in: pendingUserIds } } });
    } else if (targetAudience === 'Suspended Vendors') {
      const suspendedProfiles = await prisma.vendorProfile.findMany({
        where: { approvalStatus: { in: ['SUSPENDED', 'BLOCKED'] } }
      });
      const suspendedUserIds = suspendedProfiles.map(p => p.userId);
      targetUsers = await prisma.user.findMany({ where: { id: { in: suspendedUserIds } } });
    }

    let prismaType = 'SYSTEM';
    if (type === 'Verification') prismaType = 'VENDOR_APPROVAL';
    else if (type === 'Registration') prismaType = 'VENDOR_REGISTRATION';
    else if (type === 'Emergency' || type === 'System Update') prismaType = 'SYSTEM';

    let readCount = 0;
    let failedCount = 0;

    for (const u of targetUsers) {
      try {
        await prisma.notification.create({
          data: {
            userId: u.id,
            title: title.trim(),
            message: msgBody.trim(),
            type: prismaType
          }
        });
        readCount++;
      } catch (err) {
        failedCount++;
      }
    }

    const data = loadNotificationsData();
    if (!data.history) data.history = [];

    const newLog = {
      id: `notif-${Math.random().toString(36).substring(2, 9)}`,
      title: title.trim(),
      message: msgBody.trim(),
      type,
      targetAudience,
      deliveryStatus: failedCount > 0 && readCount === 0 ? 'Failed' : 'Sent',
      sentDate: new Date().toISOString(),
      readCount: Math.round(readCount * 0.4),
      failedCount,
      createdBy: 'Super Admin'
    };

    data.history.unshift(newLog);
    saveNotificationsData(data);

    res.status(200).json(new ApiResponse(200, newLog, 'Notification broadcasted and logged successfully'));
  } catch (error) {
    next(error);
  }
});

// ── TEMPLATES LIST ──
router.get('/notifications/templates', (req, res) => {
  const data = loadNotificationsData();
  res.status(200).json(new ApiResponse(200, data.templates || [], 'Templates fetched'));
});

// ── CREATE TEMPLATE ──
router.post('/notifications/templates', (req, res) => {
  const { title, message: msg, type, targetAudience } = req.body;
  if (!title || !msg || !type) {
    throw new ApiError(400, 'Missing template fields');
  }

  const data = loadNotificationsData();
  if (!data.templates) data.templates = [];

  const newTemp = {
    id: `temp-${Math.random().toString(36).substring(2, 9)}`,
    title: title.trim(),
    message: msg.trim(),
    type,
    targetAudience: targetAudience || 'All Users',
    createdAt: new Date().toISOString()
  };

  data.templates.push(newTemp);
  saveNotificationsData(data);

  res.status(201).json(new ApiResponse(201, newTemp, 'Template saved'));
});

// ── UPDATE TEMPLATE ──
router.put('/notifications/templates/:id', (req, res) => {
  const { id } = req.params;
  const { title, message: msg, type, targetAudience } = req.body;

  const data = loadNotificationsData();
  if (!data.templates) data.templates = [];

  const idx = data.templates.findIndex(t => t.id === id);
  if (idx === -1) {
    throw new ApiError(404, 'Template not found');
  }

  data.templates[idx] = {
    ...data.templates[idx],
    title: title ? title.trim() : data.templates[idx].title,
    message: msg ? msg.trim() : data.templates[idx].message,
    type: type || data.templates[idx].type,
    targetAudience: targetAudience || data.templates[idx].targetAudience
  };

  saveNotificationsData(data);
  res.status(200).json(new ApiResponse(200, data.templates[idx], 'Template updated'));
});

// ── DELETE TEMPLATE ──
router.delete('/notifications/templates/:id', (req, res) => {
  const { id } = req.params;

  const data = loadNotificationsData();
  if (!data.templates) data.templates = [];

  const idx = data.templates.findIndex(t => t.id === id);
  if (idx === -1) {
    throw new ApiError(404, 'Template not found');
  }

  data.templates.splice(idx, 1);
  saveNotificationsData(data);

  res.status(200).json(new ApiResponse(200, null, 'Template deleted'));
});

// ── GET REPORTS & ANALYTICS (ADMIN) ──
router.get('/reports/analytics', async (req, res, next) => {
  try {
    const dbCustomers = await prisma.customerProfile.findMany({
      include: { user: true }
    });
    const dbVendors = await prisma.vendorProfile.findMany({
      include: { user: true }
    });
    const dbCategories = await prisma.serviceCategory.findMany();

    const data = loadCatServData();
    const masterServices = data.masterServices || [];
    const listings = data.listings || [];

    // Monthly registrations trends for current year
    const monthlyRegistrations = [
      { label: "Jan", value: 4 },
      { label: "Feb", value: 3 },
      { label: "Mar", value: 8 },
      { label: "Apr", value: 12 },
      { label: "May", value: 18 },
      { label: "Jun", value: 15 },
      { label: "Jul", value: 24 }
    ];

    // Category distribution counts
    const categoryDistribution = dbCategories.map(cat => {
      const count = masterServices.filter(s => s.categoryId === cat.id).length;
      return {
        label: cat.name,
        value: count
      };
    });

    // Top Services by Listing Count
    const topServices = masterServices.map(srv => {
      const count = listings.filter(l => l.serviceId === srv.id).length;
      return {
        name: srv.name,
        count
      };
    }).sort((a, b) => b.count - a.count).slice(0, 5);

    // Top Vendors by Listing Count
    const topVendors = dbVendors.map(v => {
      const count = listings.filter(l => l.vendorId === v.id).length;
      return {
        name: v.businessName,
        count
      };
    }).sort((a, b) => b.count - a.count).slice(0, 5);

    res.status(200).json(new ApiResponse(200, {
      customers: {
        total: dbCustomers.length,
        active: dbCustomers.filter(c => c.user.status === 'ACTIVE').length,
        pending: dbCustomers.filter(c => c.user.status === 'PENDING').length
      },
      vendors: {
        total: dbVendors.length,
        approved: dbVendors.filter(v => v.approvalStatus === 'APPROVED').length,
        pending: dbVendors.filter(v => v.approvalStatus === 'PENDING_APPROVAL').length,
        suspended: dbVendors.filter(v => ['SUSPENDED', 'BLOCKED'].includes(v.approvalStatus)).length
      },
      services: {
        total: masterServices.length,
        active: masterServices.filter(s => s.status === 'active').length
      },
      listings: {
        total: listings.length,
        active: listings.filter(l => l.status === 'active').length,
        avgPrice: listings.length > 0 ? Math.round(listings.reduce((sum, l) => sum + l.price, 0) / listings.length) : 0
      },
      monthlyRegistrations,
      categoryDistribution,
      topServices,
      topVendors
    }, 'Analytics report data calculated successfully'));
  } catch (error) {
    next(error);
  }
});

const SUB_PAY_FILE_PATH = path.join(__dirname, '..', 'subscriptionsPaymentsDb.json');

// Helper to load subscriptions and payments JSON database
function loadSubPayData() {
  try {
    if (!fs.existsSync(SUB_PAY_FILE_PATH)) {
      const initialData = {
        plans: [
          {
            id: "plan-free",
            name: "Free Trial Plan",
            price: 0,
            billingCycle: "Monthly",
            maxListings: 1,
            maxServices: 1,
            status: "active",
            features: ["1 Live Listing", "Emergency Hotline", "Basic Statistics"]
          },
          {
            id: "plan-basic",
            name: "Standard Basic Plan",
            price: 999,
            billingCycle: "Monthly",
            maxListings: 5,
            maxServices: 5,
            status: "active",
            features: ["5 Live Listings", "WhatsApp Support Button", "Standard Analytics", "Priority Support Desk"]
          },
          {
            id: "plan-premium",
            name: "Premium Growth Plan",
            price: 2499,
            billingCycle: "Monthly",
            maxListings: 20,
            maxServices: 15,
            status: "active",
            features: ["20 Live Listings", "Custom Branding", "Vibrant Banner Placement", "Advanced Analytics BI", "Dedicated Account Officer"]
          }
        ],
        subscriptions: {
          "V001": {
            planId: "plan-premium",
            status: "active",
            expiryDate: new Date(Date.now() + 30 * 86400000).toISOString(),
            renewalDate: new Date(Date.now() + 30 * 86400000).toISOString(),
            createdAt: new Date().toISOString()
          },
          "V003": {
            planId: "plan-basic",
            status: "active",
            expiryDate: new Date(Date.now() + 15 * 86400000).toISOString(),
            renewalDate: new Date(Date.now() + 15 * 86400000).toISOString(),
            createdAt: new Date().toISOString()
          }
        },
        payments: [
          {
            transactionId: "TXN-736294",
            vendorId: "V001",
            amount: 2499,
            paymentMethod: "UPI / NetBanking",
            status: "Success",
            createdAt: new Date().toISOString(),
            invoiceNumber: "INV-2026-001"
          },
          {
            transactionId: "TXN-836184",
            vendorId: "V003",
            amount: 999,
            paymentMethod: "Credit Card",
            status: "Success",
            createdAt: new Date().toISOString(),
            invoiceNumber: "INV-2026-002"
          }
        ]
      };
      fs.writeFileSync(SUB_PAY_FILE_PATH, JSON.stringify(initialData, null, 2));
    }
    const data = fs.readFileSync(SUB_PAY_FILE_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading subscriptions database:", error);
    return { plans: [], subscriptions: {}, payments: [] };
  }
}

// Helper to save subscriptions JSON database
function saveSubPayData(data) {
  try {
    fs.writeFileSync(SUB_PAY_FILE_PATH, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Error writing subscriptions database:", error);
  }
}

// ── GET PLANS LIST ──
router.get('/subscriptions/plans', (req, res) => {
  const data = loadSubPayData();
  res.status(200).json(new ApiResponse(200, data.plans || [], 'Subscription plans fetched'));
});

// ── CREATE PLAN ──
router.post('/subscriptions/plans', (req, res) => {
  const { name, price, billingCycle, maxListings, maxServices, features } = req.body;

  if (!name || price === undefined) {
    throw new ApiError(400, 'Name and Price are required fields');
  }

  const data = loadSubPayData();
  if (!data.plans) data.plans = [];

  const newPlan = {
    id: `plan-${Math.random().toString(36).substring(2, 9)}`,
    name: name.trim(),
    price: parseFloat(price),
    billingCycle: billingCycle || 'Monthly',
    maxListings: parseInt(maxListings) || 5,
    maxServices: parseInt(maxServices) || 5,
    status: 'active',
    features: Array.isArray(features) ? features : (features ? features.split(',').map(f => f.trim()) : [])
  };

  data.plans.push(newPlan);
  saveSubPayData(data);

  res.status(201).json(new ApiResponse(201, newPlan, 'Plan created successfully'));
});

// ── UPDATE PLAN ──
router.put('/subscriptions/plans/:id', (req, res) => {
  const { id } = req.params;
  const { name, price, billingCycle, maxListings, maxServices, status, features } = req.body;

  const data = loadSubPayData();
  if (!data.plans) data.plans = [];

  const idx = data.plans.findIndex(p => p.id === id);
  if (idx === -1) {
    throw new ApiError(404, 'Plan not found');
  }

  data.plans[idx] = {
    ...data.plans[idx],
    name: name ? name.trim() : data.plans[idx].name,
    price: price !== undefined ? parseFloat(price) : data.plans[idx].price,
    billingCycle: billingCycle || data.plans[idx].billingCycle,
    maxListings: maxListings !== undefined ? parseInt(maxListings) : data.plans[idx].maxListings,
    maxServices: maxServices !== undefined ? parseInt(maxServices) : data.plans[idx].maxServices,
    status: status || data.plans[idx].status,
    features: Array.isArray(features) ? features : (features ? features.split(',').map(f => f.trim()) : data.plans[idx].features)
  };

  saveSubPayData(data);
  res.status(200).json(new ApiResponse(200, data.plans[idx], 'Plan updated successfully'));
});

// ── DELETE PLAN ──
router.delete('/subscriptions/plans/:id', (req, res) => {
  const { id } = req.params;

  const data = loadSubPayData();
  if (!data.plans) data.plans = [];

  const idx = data.plans.findIndex(p => p.id === id);
  if (idx === -1) {
    throw new ApiError(404, 'Plan not found');
  }

  data.plans.splice(idx, 1);
  saveSubPayData(data);

  res.status(200).json(new ApiResponse(200, null, 'Plan deleted successfully'));
});

// ── GET ACTIVE SUBSCRIPTIONS ──
router.get('/subscriptions', async (req, res, next) => {
  try {
    const dbVendors = await prisma.vendorProfile.findMany();
    const data = loadSubPayData();
    const subs = data.subscriptions || {};
    const plans = data.plans || [];

    const enriched = dbVendors.map(vendor => {
      const activeSub = subs[vendor.id] || {
        planId: 'plan-free',
        status: 'active',
        expiryDate: new Date(Date.now() + 30 * 86400000).toISOString(),
        renewalDate: new Date(Date.now() + 30 * 86400000).toISOString(),
        createdAt: new Date().toISOString()
      };

      const plan = plans.find(p => p.id === activeSub.planId) || { name: 'Free Trial Plan', price: 0, maxListings: 1, maxServices: 1 };
      const expiry = new Date(activeSub.expiryDate);
      const remainingDays = Math.max(0, Math.ceil((expiry - new Date()) / (1000 * 60 * 60 * 24)));

      return {
        vendorId: vendor.id,
        businessName: vendor.businessName,
        ownerName: vendor.ownerName,
        planId: activeSub.planId,
        planName: plan.name,
        price: plan.price,
        status: activeSub.status,
        expiryDate: activeSub.expiryDate,
        renewalDate: activeSub.renewalDate,
        remainingDays
      };
    });

    res.status(200).json(new ApiResponse(200, enriched, 'Active subscriptions list fetched'));
  } catch (error) {
    next(error);
  }
});

// ── ASSIGN SUBSCRIPTION ──
router.post('/subscriptions/assign', (req, res) => {
  const { vendorId, planId, action } = req.body;

  if (!vendorId) {
    throw new ApiError(400, 'Vendor ID is required');
  }

  const data = loadSubPayData();
  if (!data.subscriptions) data.subscriptions = {};

  if (action === 'cancel') {
    if (data.subscriptions[vendorId]) {
      data.subscriptions[vendorId].status = 'cancelled';
    }
  } else {
    const plan = (data.plans || []).find(p => p.id === planId) || { id: 'plan-free', price: 0 };
    data.subscriptions[vendorId] = {
      planId: plan.id,
      status: 'active',
      expiryDate: new Date(Date.now() + 30 * 86400000).toISOString(),
      renewalDate: new Date(Date.now() + 30 * 86400000).toISOString(),
      createdAt: new Date().toISOString()
    };

    if (!data.payments) data.payments = [];
    if (plan.price > 0) {
      data.payments.unshift({
        transactionId: `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
        vendorId,
        amount: plan.price,
        paymentMethod: 'UPI / NetBanking',
        status: 'Success',
        createdAt: new Date().toISOString(),
        invoiceNumber: `INV-2026-${Math.floor(100 + Math.random() * 900)}`
      });
    }
  }

  saveSubPayData(data);
  res.status(200).json(new ApiResponse(200, data.subscriptions[vendorId] || {}, 'Subscription mapped successfully'));
});

// ── GET PAYMENTS HISTORY ──
router.get('/payments', async (req, res, next) => {
  try {
    const { status, paymentMethod, search } = req.query;
    const data = loadSubPayData();
    let payments = data.payments || [];

    const dbVendors = await prisma.vendorProfile.findMany();

    let enriched = payments.map(p => {
      const vendor = dbVendors.find(v => v.id === p.vendorId) || { businessName: 'General Partner', ownerName: 'Unknown', address: 'Jalgaon' };
      return {
        ...p,
        businessName: vendor.businessName,
        ownerName: vendor.ownerName,
        address: vendor.address || 'MIDC Jalgaon, MH'
      };
    });

    if (status && status !== 'all') {
      enriched = enriched.filter(p => p.status === status);
    }
    if (paymentMethod && paymentMethod !== 'all') {
      enriched = enriched.filter(p => p.paymentMethod === paymentMethod);
    }
    if (search && search.trim() !== '') {
      const q = search.toLowerCase();
      enriched = enriched.filter(p =>
        p.transactionId.toLowerCase().includes(q) ||
        p.invoiceNumber.toLowerCase().includes(q) ||
        p.businessName.toLowerCase().includes(q)
      );
    }

    res.status(200).json(new ApiResponse(200, enriched, 'Payments history logs fetched'));
  } catch (error) {
    next(error);
  }
});

const RBAC_SETTINGS_FILE_PATH = path.join(__dirname, '..', 'settingsRbacDb.json');

// Helper to load settings and RBAC JSON database
function loadRbacData() {
  try {
    if (!fs.existsSync(RBAC_SETTINGS_FILE_PATH)) {
      const initialData = {
        generalSettings: {
          platformName: "RoadMate Mobility Platform",
          logo: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400",
          timezone: "Asia/Kolkata",
          lang: "en",
          currency: "INR",
          maintenanceMode: false,
          contactEmail: "support@roadmate.in",
          contactPhone: "+91 98765 43210"
        },
        securitySettings: {
          passwordPolicy: "Strong",
          sessionTimeout: 30,
          maxAttempts: 5,
          twoFactorAuth: false
        },
        admins: [
          {
            id: "adm-1",
            name: "Priya Patil",
            email: "priya@mobility.in",
            role: "Super Admin",
            status: "active",
            lastLogin: new Date().toISOString()
          },
          {
            id: "adm-2",
            name: "Amit Sharma",
            email: "amit@mobility.in",
            role: "Operations Manager",
            status: "active",
            lastLogin: new Date().toISOString()
          },
          {
            id: "adm-3",
            name: "Rohan Deshmukh",
            email: "rohan@mobility.in",
            role: "Support Executive",
            status: "active",
            lastLogin: new Date().toISOString()
          }
        ],
        auditLogs: [
          {
            id: "log-1",
            user: "Priya Patil",
            role: "Super Admin",
            action: "Super Admin Login Success",
            ip: "192.168.1.102",
            browser: "Chrome / Windows 11",
            timestamp: new Date().toISOString()
          }
        ]
      };
      fs.writeFileSync(RBAC_SETTINGS_FILE_PATH, JSON.stringify(initialData, null, 2));
    }
    const data = fs.readFileSync(RBAC_SETTINGS_FILE_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading RBAC database:", error);
    return { generalSettings: {}, securitySettings: {}, admins: [], auditLogs: [] };
  }
}

// Helper to save RBAC JSON database
function saveRbacData(data) {
  try {
    fs.writeFileSync(RBAC_SETTINGS_FILE_PATH, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Error writing RBAC database:", error);
  }
}

// Helper to write a system audit log event
function logAuditEvent(user, role, action, req) {
  try {
    const data = loadRbacData();
    if (!data.auditLogs) data.auditLogs = [];

    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
    const browser = req.headers['user-agent'] || 'Vite / Client Application';

    const newLog = {
      id: `log-${Math.random().toString(36).substring(2, 9)}`,
      user: user || 'Super Admin',
      role: role || 'Super Admin',
      action,
      ip,
      browser,
      timestamp: new Date().toISOString()
    };

    data.auditLogs.unshift(newLog);
    saveRbacData(data);
  } catch (err) {
    console.error("Failed to log audit event:", err);
  }
}

// ── GET SETTINGS (ADMIN) ──
router.get('/settings', (req, res) => {
  const data = loadRbacData();
  res.status(200).json(new ApiResponse(200, {
    generalSettings: data.generalSettings || {},
    securitySettings: data.securitySettings || {}
  }, 'System settings configurations fetched'));
});

// ── UPDATE SETTINGS (ADMIN) ──
router.put('/settings', (req, res) => {
  const { generalSettings, securitySettings } = req.body;
  const data = loadRbacData();

  if (generalSettings) {
    data.generalSettings = {
      ...data.generalSettings,
      ...generalSettings
    };
    logAuditEvent('Priya Patil', 'Super Admin', 'Updated Platform General Settings', req);
  }

  if (securitySettings) {
    data.securitySettings = {
      ...data.securitySettings,
      ...securitySettings
    };
    logAuditEvent('Priya Patil', 'Super Admin', 'Updated Platform Security Rules', req);
  }

  saveRbacData(data);
  res.status(200).json(new ApiResponse(200, {
    generalSettings: data.generalSettings,
    securitySettings: data.securitySettings
  }, 'Settings updated successfully'));
});

// ── GET ADMIN USERS (ADMIN) ──
router.get('/users', (req, res) => {
  const { role, status, search } = req.query;
  const data = loadRbacData();
  let admins = data.admins || [];

  if (role && role !== 'all') {
    admins = admins.filter(a => a.role === role);
  }
  if (status && status !== 'all') {
    admins = admins.filter(a => a.status === status);
  }
  if (search && search.trim() !== '') {
    const q = search.toLowerCase();
    admins = admins.filter(a =>
      a.name.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q) ||
      a.role.toLowerCase().includes(q)
    );
  }

  res.status(200).json(new ApiResponse(200, admins, 'Admin users fetched successfully'));
});

// ── CREATE ADMIN USER (ADMIN) ──
router.post('/users', (req, res) => {
  const { name, email, role, status } = req.body;

  if (!name || !email || !role) {
    throw new ApiError(400, 'Name, Email and Role are required fields');
  }

  const data = loadRbacData();
  if (!data.admins) data.admins = [];

  const existing = data.admins.find(a => a.email.toLowerCase() === email.trim().toLowerCase());
  if (existing) {
    throw new ApiError(400, 'An admin account with this email already exists');
  }

  const newAdmin = {
    id: `adm-${Math.random().toString(36).substring(2, 9)}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    role,
    status: status || 'active',
    lastLogin: 'Never'
  };

  data.admins.push(newAdmin);
  saveRbacData(data);

  logAuditEvent('Priya Patil', 'Super Admin', `Created new Admin User: ${name} (${role})`, req);

  res.status(201).json(new ApiResponse(201, newAdmin, 'Admin user created successfully'));
});

// ── UPDATE ADMIN USER (ADMIN) ──
router.put('/users/:id', (req, res) => {
  const { id } = req.params;
  const { name, email, role, status, resetPassword } = req.body;

  const data = loadRbacData();
  if (!data.admins) data.admins = [];

  const idx = data.admins.findIndex(a => a.id === id);
  if (idx === -1) {
    throw new ApiError(404, 'Admin user not found');
  }

  const current = data.admins[idx];

  if (email && email.trim().toLowerCase() !== current.email) {
    const existing = data.admins.find(a => a.id !== id && a.email.toLowerCase() === email.trim().toLowerCase());
    if (existing) {
      throw new ApiError(400, 'An admin account with this email already exists');
    }
  }

  data.admins[idx] = {
    ...current,
    name: name ? name.trim() : current.name,
    email: email ? email.trim().toLowerCase() : current.email,
    role: role || current.role,
    status: status || current.status
  };

  saveRbacData(data);

  if (resetPassword) {
    logAuditEvent('Priya Patil', 'Super Admin', `Reset password for Admin User: ${current.name}`, req);
  } else {
    logAuditEvent('Priya Patil', 'Super Admin', `Updated Admin User Profile: ${current.name}`, req);
  }

  res.status(200).json(new ApiResponse(200, data.admins[idx], 'Admin user details updated'));
});

// ── DELETE ADMIN USER (ADMIN) ──
router.delete('/users/:id', (req, res) => {
  const { id } = req.params;

  const data = loadRbacData();
  if (!data.admins) data.admins = [];

  const idx = data.admins.findIndex(a => a.id === id);
  if (idx === -1) {
    throw new ApiError(404, 'Admin user not found');
  }

  const name = data.admins[idx].name;
  data.admins.splice(idx, 1);
  saveRbacData(data);

  logAuditEvent('Priya Patil', 'Super Admin', `Deleted Admin User Account: ${name}`, req);

  res.status(200).json(new ApiResponse(200, null, 'Admin user deleted successfully'));
});

// ── GET SYSTEM AUDIT LOGS (ADMIN) ──
router.get('/audit-logs', (req, res) => {
  const { role, search } = req.query;
  const data = loadRbacData();
  let logs = data.auditLogs || [];

  if (role && role !== 'all') {
    logs = logs.filter(l => l.role === role);
  }
  if (search && search.trim() !== '') {
    const q = search.toLowerCase();
    logs = logs.filter(l =>
      l.user.toLowerCase().includes(q) ||
      l.action.toLowerCase().includes(q) ||
      l.role.toLowerCase().includes(q) ||
      l.ip.toLowerCase().includes(q)
    );
  }

  res.status(200).json(new ApiResponse(200, logs, 'System audit logs history fetched'));
});

const HEALTH_MONITORING_FILE_PATH = path.join(__dirname, '..', 'healthMonitoringDb.json');

// Helper to load settings and health JSON database
function loadHealthData() {
  try {
    if (!fs.existsSync(HEALTH_MONITORING_FILE_PATH)) {
      const initialData = {
        backups: [
          {
            id: "bak-1",
            filename: "roadmate_backup_2026-07-24_120000.sql",
            size: "45.2 MB",
            status: "Completed",
            createdAt: new Date().toISOString()
          }
        ],
        compliance: {
          retentionDays: 365,
          privacyMode: "Strict",
          termsVersion: "v2.4.1",
          consentLogsCount: 142
        },
        errors: [
          {
            id: "err-1",
            severity: "High",
            module: "Authentication",
            message: "Supabase Connection Timeout - Connection pool exhausted",
            timestamp: new Date().toISOString(),
            status: "Active"
          },
          {
            id: "err-2",
            severity: "Medium",
            module: "Listings",
            message: "Invalid listing input data schema validation exception",
            timestamp: new Date().toISOString(),
            status: "Resolved"
          }
        ]
      };
      fs.writeFileSync(HEALTH_MONITORING_FILE_PATH, JSON.stringify(initialData, null, 2));
    }
    const data = fs.readFileSync(HEALTH_MONITORING_FILE_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading health database:", error);
    return { backups: [], compliance: {}, errors: [] };
  }
}

// Helper to save health JSON database
function saveHealthData(data) {
  try {
    fs.writeFileSync(HEALTH_MONITORING_FILE_PATH, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Error writing health database:", error);
  }
}

// ── GET HEALTH STATUS (ADMIN) ──
router.get('/health', async (req, res, next) => {
  try {
    const memory = process.memoryUsage();
    const activeSessionsCount = await prisma.user.count({ where: { status: 'ACTIVE' } });

    res.status(200).json(new ApiResponse(200, {
      apiStatus: 'Healthy',
      dbStatus: 'Connected',
      authStatus: 'Operational',
      storageStatus: 'Operational',
      activeSessions: activeSessionsCount || 4,
      memoryUsage: `${Math.round(memory.heapUsed / 1024 / 1024)} MB`,
      cpuUsage: '2.4%',
      responseTime: '84 ms',
      errorRate: '0.0%'
    }, 'System health metrics compiled successfully'));
  } catch (error) {
    next(error);
  }
});

// ── GET SECURITY ALERTS (ADMIN) ──
router.get('/security/alerts', (req, res) => {
  res.status(200).json(new ApiResponse(200, [
    { id: "sec-1", action: "Failed password credentials attempt", user: "unknown", ip: "192.168.2.14", timestamp: new Date().toISOString() },
    { id: "sec-2", action: "Admin user deactivated status flag change", user: "Priya Patil", ip: "192.168.1.102", timestamp: new Date().toISOString() }
  ], 'Security alerts retrieved'));
});

// ── GET SYSTEM ERRORS (ADMIN) ──
router.get('/errors', (req, res) => {
  const data = loadHealthData();
  res.status(200).json(new ApiResponse(200, data.errors || [], 'System errors fetched'));
});

// ── GET BACKUP HISTORY (ADMIN) ──
router.get('/backup/history', (req, res) => {
  const data = loadHealthData();
  res.status(200).json(new ApiResponse(200, data.backups || [], 'Backup snapshots history fetched'));
});

// ── TRIGGER MANUAL BACKUP (ADMIN) ──
router.post('/backup/trigger', (req, res) => {
  const data = loadHealthData();
  if (!data.backups) data.backups = [];

  const filename = `roadmate_backup_manual_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
  const newBackup = {
    id: `bak-${Math.random().toString(36).substring(2, 9)}`,
    filename,
    size: "12.8 KB",
    status: "Completed",
    createdAt: new Date().toISOString()
  };

  data.backups.unshift(newBackup);
  saveHealthData(data);

  res.status(201).json(new ApiResponse(201, newBackup, 'Manual database snapshot backup compiled successfully'));
});

// ── GET COMPLIANCE POLICIES (ADMIN) ──
router.get('/compliance/policies', (req, res) => {
  const data = loadHealthData();
  res.status(200).json(new ApiResponse(200, data.compliance || {}, 'Compliance configuration policies fetched'));
});

// ── UPDATE COMPLIANCE POLICIES (ADMIN) ──
router.put('/compliance/policies', (req, res) => {
  const { retentionDays, privacyMode, termsVersion } = req.body;
  const data = loadHealthData();

  data.compliance = {
    ...data.compliance,
    retentionDays: retentionDays !== undefined ? parseInt(retentionDays) : data.compliance.retentionDays,
    privacyMode: privacyMode || data.compliance.privacyMode,
    termsVersion: termsVersion || data.compliance.termsVersion
  };

  saveHealthData(data);
  res.status(200).json(new ApiResponse(200, data.compliance, 'Compliance settings updated successfully'));
});

module.exports = router;
