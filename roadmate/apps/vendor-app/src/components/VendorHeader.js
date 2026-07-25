import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Theme } from '../utils/theme';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import NotificationSvg from './icons/NotificationSvg';
import LogoutModal from './LogoutModal';
import { authService } from '../services/authService';
import { notificationService } from '../services/notificationService';

export default function VendorHeader({
  title = 'RoadMate',
  subtitle = 'Partner Portal · Business Edition',
  onBack,
  onNotificationPress,
  onProfilePress,
  onLogoutPress,
  rightElement,
  hideActions = false, // Set to true on pre-login authentication screens to hide authenticated controls
  style,
}) {
  const navigation = useNavigation();
  const [menuVisible, setMenuVisible] = useState(false);
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(notificationService.getUnreadCount());

  useEffect(() => {
    if (hideActions) return;
    const unsubscribe = notificationService.subscribe(() => {
      setUnreadCount(notificationService.getUnreadCount());
    });
    return () => unsubscribe();
  }, [hideActions]);

  const handleAccountClick = () => {
    if (onProfilePress) {
      onProfilePress();
    } else {
      setMenuVisible(!menuVisible);
    }
  };

  const handleNotificationClick = () => {
    setMenuVisible(false);
    if (onNotificationPress) {
      onNotificationPress();
    } else {
      try {
        navigation.navigate('Notifications');
      } catch (err) {
        console.log('Navigation error to Notifications:', err);
      }
    }
  };

  const handleNavigate = (routeName) => {
    setMenuVisible(false);
    try {
      navigation.navigate(routeName);
    } catch (e) {
      console.log('Navigation error:', e);
    }
  };

  const handleOpenLogout = () => {
    setMenuVisible(false);
    setLogoutModalVisible(true);
  };

  const handleConfirmLogout = async () => {
    setLogoutLoading(true);
    await authService.logout();
    setLogoutLoading(false);
    setLogoutModalVisible(false);

    if (onLogoutPress) {
      onLogoutPress();
    } else {
      try {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Auth' }],
        });
      } catch (err) {
        navigation.navigate('Auth');
      }
    }
  };

  return (
    <View style={[styles.headerContainer, style]}>
      <View style={styles.headerRow}>
        {onBack ? (
          <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.75}>
            <Feather name="arrow-left" size={20} color={Theme.colors.textPrimary} />
          </TouchableOpacity>
        ) : (
          <View style={styles.brandIconBox}>
            <Feather name="shield" size={18} color={Theme.colors.primary} />
          </View>
        )}

        <View style={styles.titleContainer}>
          <View style={styles.brandTitleRow}>
            <Text style={styles.title}>{title}</Text>
            {!hideActions ? (
              <View style={styles.partnerBadge}>
                <Text style={styles.partnerBadgeText}>PARTNER</Text>
              </View>
            ) : null}
          </View>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>

        {rightElement ? (
          <View style={styles.rightContainer}>{rightElement}</View>
        ) : hideActions ? null : (
          <View style={styles.actionsRow}>
            {/* Clean SVG Notification Icon with Dynamic Unread Badge */}
            <TouchableOpacity onPress={handleNotificationClick} style={styles.actionIconBtn} activeOpacity={0.75}>
              <NotificationSvg size={22} color={Theme.colors.primary} />
              {unreadCount > 0 ? (
                <View style={styles.notifBadgeDot}>
                  <Text style={styles.notifBadgeCount}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
                </View>
              ) : null}
            </TouchableOpacity>

            {/* Top-Right Business Account Icon */}
            <TouchableOpacity onPress={handleAccountClick} style={styles.actionIconBtn} activeOpacity={0.75}>
              <MaterialCommunityIcons name="storefront-outline" size={21} color={Theme.colors.primary} />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Business Account Dropdown Modal (Only shown for authenticated header) */}
      {!hideActions && (
        <Modal visible={menuVisible} transparent animationType="fade" onRequestClose={() => setMenuVisible(false)}>
          <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setMenuVisible(false)}>
            <View style={styles.dropdownMenu}>
              <View style={styles.menuHeader}>
                <MaterialCommunityIcons name="storefront" size={22} color={Theme.colors.primary} />
                <View style={styles.menuHeaderRight}>
                  <Text style={styles.menuTitle}>Speed Auto Garage</Text>
                  <Text style={styles.menuSubtitle}>Business Account</Text>
                </View>
              </View>

              <View style={styles.menuDivider} />

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => handleNavigate('BusinessProfile')}
                activeOpacity={0.75}
              >
                <Feather name="briefcase" size={16} color={Theme.colors.textPrimary} />
                <Text style={styles.menuItemText}>Business Profile</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => handleNavigate('AccountSettings')}
                activeOpacity={0.75}
              >
                <Feather name="settings" size={16} color={Theme.colors.textPrimary} />
                <Text style={styles.menuItemText}>Account Settings</Text>
              </TouchableOpacity>

              <View style={styles.menuDivider} />

              <TouchableOpacity
                style={styles.menuItem}
                onPress={handleOpenLogout}
                activeOpacity={0.75}
              >
                <Feather name="log-out" size={16} color={Theme.colors.danger} />
                <Text style={[styles.menuItemText, { color: Theme.colors.danger }]}>Logout</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>
      )}

      {/* Logout Confirmation Dialog Modal */}
      {!hideActions && (
        <LogoutModal
          visible={logoutModalVisible}
          onClose={() => setLogoutModalVisible(false)}
          onConfirm={handleConfirmLogout}
          loading={logoutLoading}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: '#FFFFFF',
    paddingTop: 48,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomLeftRadius: Theme.borderRadius.xl,
    borderBottomRightRadius: Theme.borderRadius.xl,
    borderBottomWidth: 1,
    borderColor: Theme.colors.border,
    ...Theme.shadows.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    ...Theme.shadows.sm,
  },
  brandIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: Theme.colors.primaryLight,
    borderWidth: 1,
    borderColor: Theme.colors.primaryBorder,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  titleContainer: {
    flex: 1,
  },
  brandTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: Theme.colors.textPrimary,
    letterSpacing: 0.2,
  },
  partnerBadge: {
    backgroundColor: Theme.colors.primaryLight,
    borderWidth: 1,
    borderColor: Theme.colors.primaryBorder,
    borderRadius: Theme.borderRadius.small,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  partnerBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: Theme.colors.primary,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 11,
    color: Theme.colors.textSecondary,
    marginTop: 2,
    fontWeight: '500',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  actionIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    ...Theme.shadows.sm,
  },
  notifBadgeDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  notifBadgeCount: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  rightContainer: {
    marginLeft: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.3)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 95,
    paddingRight: 20,
  },
  dropdownMenu: {
    width: 220,
    backgroundColor: '#FFFFFF',
    borderRadius: Theme.borderRadius.xl,
    padding: 14,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    ...Theme.shadows.md,
  },
  menuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  menuHeaderRight: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: Theme.colors.textPrimary,
  },
  menuSubtitle: {
    fontSize: 10,
    color: Theme.colors.primary,
    fontWeight: '700',
  },
  menuDivider: {
    height: 1,
    backgroundColor: Theme.colors.borderLight,
    marginVertical: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  menuItemText: {
    fontSize: 13,
    fontWeight: '700',
    color: Theme.colors.textPrimary,
  },
});
