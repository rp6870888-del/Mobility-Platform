import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Theme } from '../utils/theme';
import VendorHeader from '../components/VendorHeader';
import NotificationSvg from '../components/icons/NotificationSvg';
import { notificationService } from '../services/notificationService';

export default function NotificationsScreen({ navigation }) {
  const [notifications, setNotifications] = useState(notificationService.getNotifications());
  const [filter, setFilter] = useState('All'); // All | Unread | Bookings | System
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const unsubscribe = notificationService.subscribe((updated) => {
      setNotifications(updated);
    });
    return () => unsubscribe();
  }, []);

  const unreadCount = notificationService.getUnreadCount();

  const filteredList = notifications.filter((n) => {
    if (filter === 'Unread') return !n.isRead;
    if (filter === 'Bookings') return n.category === 'Bookings';
    if (filter === 'System') return n.category === 'System';
    return true;
  });

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setNotifications(notificationService.getNotifications());
      setRefreshing(false);
    }, 800);
  };

  const handleNotificationPress = async (item) => {
    // 1. Immediately mark as read
    try {
      notificationService.markAsRead(item.id);
    } catch (err) {
      console.log('Error marking notification as read:', err);
    }

    // 2. Determine target route based on type / entity ID
    switch (item.type) {
      case 'NEW_BOOKING_REQUEST':
      case 'BOOKING_ACCEPTED':
      case 'BOOKING_REJECTED':
      case 'BOOKING_CANCELLED':
      case 'BOOKING_COMPLETED':
      case 'CUSTOMER_MESSAGE':
        try {
          navigation.navigate('Listings', {
            bookingId: item.bookingId || item.relatedEntityId,
          });
        } catch (err) {
          navigation.navigate('NotificationDetails', { notificationId: item.id, notification: item });
        }
        break;

      case 'VERIFICATION_UPDATE':
      case 'BUSINESS_PROFILE_UPDATE':
        try {
          navigation.navigate('BusinessProfile');
        } catch (err) {
          navigation.navigate('NotificationDetails', { notificationId: item.id, notification: item });
        }
        break;

      case 'LISTING_APPROVED':
      case 'LISTING_REJECTED':
        try {
          navigation.navigate('Listings', {
            listingId: item.listingId || item.relatedEntityId,
          });
        } catch (err) {
          navigation.navigate('NotificationDetails', { notificationId: item.id, notification: item });
        }
        break;

      case 'SYSTEM_ANNOUNCEMENT':
      default:
        try {
          if (item.relatedRoute && item.relatedRoute !== 'NotificationDetails') {
            navigation.navigate(item.relatedRoute);
          } else {
            navigation.navigate('NotificationDetails', { notificationId: item.id, notification: item });
          }
        } catch (err) {
          navigation.navigate('NotificationDetails', { notificationId: item.id, notification: item });
        }
        break;
    }
  };

  const handleMarkAllRead = () => {
    notificationService.markAllAsRead();
  };

  return (
    <View style={styles.container}>
      {/* Top Fixed Header */}
      <VendorHeader
        title="Notifications"
        subtitle={unreadCount > 0 ? `${unreadCount} unread update${unreadCount > 1 ? 's' : ''}` : 'All caught up'}
        onBack={() => navigation.goBack()}
        rightElement={
          unreadCount > 0 ? (
            <TouchableOpacity onPress={handleMarkAllRead} style={styles.markAllBtn} activeOpacity={0.75}>
              <Feather name="check-circle" size={14} color={Theme.colors.primary} />
              <Text style={styles.markAllText}>Mark all read</Text>
            </TouchableOpacity>
          ) : null
        }
      />

      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[Theme.colors.primary]} />
        }
      >
        {/* Category Filter Bar */}
        <View style={styles.filterBarContainer}>
          {['All', 'Unread', 'Bookings', 'System'].map((f) => {
            const active = filter === f;
            return (
              <TouchableOpacity
                key={f}
                onPress={() => setFilter(f)}
                style={[styles.filterBadge, active ? styles.filterBadgeActive : null]}
                activeOpacity={0.75}
              >
                <Text style={[styles.filterText, active ? styles.filterTextActive : null]}>
                  {f} {f === 'Unread' && unreadCount > 0 ? `(${unreadCount})` : ''}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Notifications List */}
        {filteredList.length > 0 ? (
          <View style={styles.listContainer}>
            {filteredList.map((item) => {
              const isUnread = !item.isRead;
              return (
                /* Complete Card wrapped in single TouchableOpacity for full card clickability */
                <TouchableOpacity
                  key={item.id}
                  onPress={() => handleNotificationPress(item)}
                  style={[styles.notifCard, isUnread ? styles.notifCardUnread : styles.notifCardRead]}
                  activeOpacity={0.75}
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${item.title} notification`}
                >
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.iconCircle}>
                      <Feather name={item.iconName || 'bell'} size={16} color={Theme.colors.primary} />
                    </View>

                    <View style={styles.titleCol}>
                      <View style={styles.titleRow}>
                        <Text style={[styles.notifTitle, isUnread ? styles.notifTitleUnread : null]}>
                          {item.title}
                        </Text>
                        {isUnread && <View style={styles.unreadBadgeDot} />}
                      </View>
                      <Text style={styles.timeText}>{item.createdAt}</Text>
                    </View>
                  </View>

                  <Text style={styles.messageText}>{item.message}</Text>

                  {/* Rendered as plain text to prevent nested press events */}
                  <View style={styles.actionRow}>
                    <Text style={styles.actionLinkText}>
                      View Details <Feather name="arrow-right" size={12} color={Theme.colors.primary} />
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          /* Empty State */
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <NotificationSvg size={36} color={Theme.colors.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>No notifications yet</Text>
            <Text style={styles.emptySubtitle}>
              Important booking requests, verification status, and account updates will appear here.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  markAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Theme.colors.primaryLight,
    borderWidth: 1,
    borderColor: Theme.colors.primaryBorder,
    borderRadius: Theme.borderRadius.large,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  markAllText: {
    fontSize: 11,
    fontWeight: '800',
    color: Theme.colors.primary,
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  filterBarContainer: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: Theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    marginBottom: 16,
    ...Theme.shadows.sm,
  },
  filterBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: Theme.borderRadius.medium,
    backgroundColor: Theme.colors.background,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },
  filterBadgeActive: {
    backgroundColor: Theme.colors.primaryLight,
    borderColor: Theme.colors.primaryBorder,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: Theme.colors.textSecondary,
  },
  filterTextActive: {
    color: Theme.colors.primary,
    fontWeight: '800',
  },
  listContainer: {
    gap: 12,
  },
  notifCard: {
    borderRadius: Theme.borderRadius.xl,
    padding: 16,
    borderWidth: 1,
    ...Theme.shadows.sm,
  },
  notifCardUnread: {
    backgroundColor: '#EFF6FF',
    borderColor: Theme.colors.primaryBorder,
  },
  notifCardRead: {
    backgroundColor: '#FFFFFF',
    borderColor: Theme.colors.border,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: Theme.borderRadius.medium,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Theme.colors.primaryBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleCol: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  notifTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Theme.colors.textPrimary,
  },
  notifTitleUnread: {
    fontWeight: '800',
    color: Theme.colors.textPrimary,
  },
  unreadBadgeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Theme.colors.primary,
  },
  timeText: {
    fontSize: 11,
    color: Theme.colors.textMuted,
    marginTop: 2,
  },
  messageText: {
    fontSize: 13,
    color: Theme.colors.textSecondary,
    lineHeight: 18,
  },
  actionRow: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderColor: Theme.colors.borderLight,
  },
  actionLinkText: {
    fontSize: 12,
    fontWeight: '800',
    color: Theme.colors.primary,
  },
  emptyContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: Theme.borderRadius.xxl,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Theme.colors.border,
    marginTop: 20,
    ...Theme.shadows.sm,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Theme.colors.background,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Theme.colors.textPrimary,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 12,
  },
});
