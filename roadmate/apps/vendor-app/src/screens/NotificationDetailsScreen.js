import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { Theme } from '../utils/theme';
import VendorHeader from '../components/VendorHeader';
import VendorCard from '../components/VendorCard';
import VendorButton from '../components/VendorButton';
import { notificationService } from '../services/notificationService';

export default function NotificationDetailsScreen({ route, navigation }) {
  const { notificationId, notification: passedNotif } = route.params || {};

  const allNotifications = notificationService.getNotifications();
  const notification =
    passedNotif ||
    allNotifications.find((n) => n.id === notificationId) || {
      id: notificationId || 'NOTIF-000',
      title: 'Notification Information',
      message: 'Full notification content and system alert details.',
      createdAt: 'Recently',
      category: 'System',
      iconName: 'info',
    };

  const handleAction = () => {
    if (notification.relatedRoute) {
      try {
        navigation.navigate(notification.relatedRoute);
      } catch (err) {
        navigation.goBack();
      }
    } else {
      navigation.goBack();
    }
  };

  return (
    <View style={styles.container}>
      <VendorHeader
        title="Notification Details"
        subtitle="Full message & related entity details"
        onBack={() => navigation.goBack()}
      />

      <ScrollView style={styles.scrollBody} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <VendorCard elevated style={styles.detailCard}>
          <View style={styles.headerRow}>
            <View style={styles.iconCircle}>
              <Feather name={notification.iconName || 'bell'} size={24} color={Theme.colors.primary} />
            </View>
            <View style={styles.headerTextCol}>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryText}>{notification.category || 'System'}</Text>
              </View>
              <Text style={styles.titleText}>{notification.title}</Text>
              <Text style={styles.timeText}>{notification.createdAt}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.messageTitle}>Notification Message</Text>
          <Text style={styles.messageBody}>{notification.message}</Text>

          {notification.relatedEntityId ? (
            <View style={styles.metaBox}>
              <Text style={styles.metaLabel}>Reference Entity ID:</Text>
              <Text style={styles.metaVal}>{notification.relatedEntityId}</Text>
            </View>
          ) : null}

          {notification.relatedRoute ? (
            <VendorButton
              title="Open Related Details →"
              onPress={handleAction}
              style={styles.actionBtn}
            />
          ) : null}
        </VendorCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  detailCard: {
    padding: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: Theme.borderRadius.large,
    backgroundColor: Theme.colors.primaryLight,
    borderWidth: 1.5,
    borderColor: Theme.colors.primaryBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTextCol: {
    flex: 1,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Theme.colors.primaryLight,
    borderWidth: 1,
    borderColor: Theme.colors.primaryBorder,
    borderRadius: Theme.borderRadius.small,
    paddingVertical: 2,
    paddingHorizontal: 6,
    marginBottom: 4,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '800',
    color: Theme.colors.primary,
  },
  titleText: {
    fontSize: 17,
    fontWeight: '800',
    color: Theme.colors.textPrimary,
  },
  timeText: {
    fontSize: 11,
    color: Theme.colors.textMuted,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Theme.colors.borderLight,
    marginVertical: 16,
  },
  messageTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: Theme.colors.textPrimary,
    marginBottom: 6,
  },
  messageBody: {
    fontSize: 14,
    color: Theme.colors.textSecondary,
    lineHeight: 22,
  },
  metaBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Theme.colors.background,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    borderRadius: Theme.borderRadius.medium,
    padding: 10,
    marginTop: 16,
  },
  metaLabel: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
  },
  metaVal: {
    fontSize: 12,
    fontWeight: '800',
    color: Theme.colors.primary,
  },
  actionBtn: {
    marginTop: 20,
  },
});
