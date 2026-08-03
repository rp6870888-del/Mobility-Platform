// Notification Service with initial vendor sample notifications & reactive state
let notifications = [
  {
    id: 'NOTIF-101',
    category: 'Bookings',
    type: 'NEW_BOOKING_REQUEST',
    title: 'New Booking Request',
    message: 'Rahul Patil requested a Car Wash & Wax service for Swift (MH-19-AB-1234).',
    createdAt: '2 minutes ago',
    isRead: false,
    relatedEntityId: 'V-908',
    bookingId: 'V-908',
    relatedRoute: 'Listings',
    iconName: 'calendar',
  },
  {
    id: 'NOTIF-102',
    category: 'System',
    type: 'VERIFICATION_UPDATE',
    title: 'Verification Approved',
    message: 'Your business profile and GST credentials have been verified by RoadMate Partner Care.',
    createdAt: 'Today, 10:30 AM',
    isRead: false,
    relatedEntityId: 'VEND-90812',
    relatedRoute: 'BusinessProfile',
    iconName: 'check-circle',
  },
  {
    id: 'NOTIF-103',
    category: 'Bookings',
    type: 'CUSTOMER_MESSAGE',
    title: 'Customer Message Received',
    message: 'Sameer P. sent an inquiry regarding Engine Oil Change for Activa (MH-19-CD-5678).',
    createdAt: '1 hour ago',
    isRead: false,
    relatedEntityId: 'V-909',
    relatedRoute: 'Listings',
    iconName: 'message-square',
  },
  {
    id: 'NOTIF-104',
    category: 'System',
    type: 'SYSTEM_ANNOUNCEMENT',
    title: 'Platform Feature Update',
    message: 'RoadMate Partner Portal 2.0 is live! Explore new Business Account settings & fast search.',
    createdAt: 'Yesterday, 04:15 PM',
    isRead: true,
    relatedEntityId: 'SYS-200',
    relatedRoute: 'NotificationDetails',
    iconName: 'info',
  },
];

const listeners = new Set();

const notifyListeners = () => {
  listeners.forEach((listener) => listener(notifications));
};

export const notificationService = {
  getNotifications: () => [...notifications],

  getUnreadCount: () => notifications.filter((n) => !n.isRead).length,

  markAsRead: (id) => {
    notifications = notifications.map((n) =>
      n.id === id ? { ...n, isRead: true } : n
    );
    notifyListeners();
  },

  markAllAsRead: () => {
    notifications = notifications.map((n) => ({ ...n, isRead: true }));
    notifyListeners();
  },

  subscribe: (listener) => {
    listeners.add(listener);
    listener(notifications);
    return () => listeners.delete(listener);
  },
};
