import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Feather, MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { Theme } from '../utils/theme';
import VendorButton from './VendorButton';
import { towingNavigationService } from '../services/towingNavigationService';

export default function RouteNavigationModal({ visible, onClose, requestData, vendorLocation }) {
  const [navigatingExternal, setNavigatingExternal] = useState(false);

  if (!requestData) return null;

  const originText = vendorLocation?.address || 'Speed Auto Garage · Industrial Area, Jalgaon, MH';
  const destinationText =
    requestData.customerAddress ||
    requestData.breakdownLocation ||
    'NH-6 Highway, Near Tapi Bridge, Jalgaon';

  const handleStartExternalNav = async () => {
    setNavigatingExternal(true);
    try {
      await towingNavigationService.openExternalMap(requestData);
    } catch (err) {
      console.error('External nav error:', err);
    } finally {
      setNavigatingExternal(false);
    }
  };

  const steps = [
    { id: '1', text: 'Head east from Speed Auto Workshop toward NH-6 Highway', dist: '400 m' },
    { id: '2', text: 'Turn left onto NH-6 Highway / Asian Highway 46', dist: '1.1 km' },
    { id: '3', text: 'Arrive at customer breakdown site near Tapi Bridge Service Bay', dist: '300 m' },
  ];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="location" size={20} color={Theme.colors.primary} />
              <Text style={styles.modalTitle}>Breakdown Route Directions</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Feather name="x" size={20} color={Theme.colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollBody} showsVerticalScrollIndicator={false}>
            {/* Origin & Destination Cards */}
            <View style={styles.routeTimelineCard}>
              <View style={styles.timelineItem}>
                <View style={[styles.dotCircle, styles.dotOrigin]}>
                  <View style={styles.innerDotOrigin} />
                </View>
                <View style={styles.timelineContent}>
                  <Text style={styles.pointLabel}>VENDOR START LOCATION</Text>
                  <Text style={styles.pointTitle}>{originText}</Text>
                </View>
              </View>

              <View style={styles.timelineConnector} />

              <View style={styles.timelineItem}>
                <View style={[styles.dotCircle, styles.dotDestination]}>
                  <Feather name="map-pin" size={12} color="#FFFFFF" />
                </View>
                <View style={styles.timelineContent}>
                  <Text style={styles.pointLabel}>CUSTOMER BREAKDOWN SITE</Text>
                  <Text style={styles.pointTitle}>{destinationText}</Text>
                </View>
              </View>
            </View>

            {/* Quick Metrics Bar */}
            <View style={styles.metricsRow}>
              <View style={styles.metricBox}>
                <Feather name="navigation" size={16} color={Theme.colors.primary} />
                <Text style={styles.metricVal}>{requestData.distance || '1.8 km'}</Text>
                <Text style={styles.metricSub}>Total Distance</Text>
              </View>

              <View style={styles.metricDivider} />

              <View style={styles.metricBox}>
                <Feather name="clock" size={16} color={Theme.colors.warningDark} />
                <Text style={styles.metricVal}>~6 mins</Text>
                <Text style={styles.metricSub}>Est. Travel Time</Text>
              </View>

              <View style={styles.metricDivider} />

              <View style={styles.metricBox}>
                <Feather name="shield" size={16} color={Theme.colors.successDark} />
                <Text style={styles.metricVal}>Light</Text>
                <Text style={styles.metricSub}>Highway Traffic</Text>
              </View>
            </View>

            {/* Customer & Vehicle Info Snapshot */}
            <View style={styles.infoCard}>
              <Text style={styles.cardSectionTitle}>CUSTOMER & VEHICLE DETAILS</Text>
              <View style={styles.infoLine}>
                <Text style={styles.infoLabel}>Customer Name:</Text>
                <Text style={styles.infoVal}>{requestData.customerName || 'Manoj K.'}</Text>
              </View>
              <View style={styles.infoLine}>
                <Text style={styles.infoLabel}>Vehicle:</Text>
                <Text style={styles.infoVal}>{requestData.vehicle || 'Maruti Swift (Red)'}</Text>
              </View>
              <View style={styles.infoLine}>
                <Text style={styles.infoLabel}>Reported Issue:</Text>
                <Text style={[styles.infoVal, { color: Theme.colors.danger }]}>
                  {requestData.issue || 'Engine Breakdown'}
                </Text>
              </View>
            </View>

            {/* Step-by-Step Directions */}
            <View style={styles.directionsCard}>
              <Text style={styles.cardSectionTitle}>TURN-BY-TURN ROUTE PREVIEW</Text>
              {steps.map((step, idx) => (
                <View key={step.id} style={styles.stepRow}>
                  <View style={styles.stepNumberBadge}>
                    <Text style={styles.stepNumberText}>{idx + 1}</Text>
                  </View>
                  <Text style={styles.stepText}>{step.text}</Text>
                  <Text style={styles.stepDist}>{step.dist}</Text>
                </View>
              ))}
            </View>
          </ScrollView>

          {/* Action Buttons */}
          <View style={styles.modalFooter}>
            <VendorButton
              title="Start External Turn-by-Turn Navigation"
              onPress={handleStartExternalNav}
              loading={navigatingExternal}
              disabled={navigatingExternal}
              icon={<Feather name="navigation-2" size={16} color="#FFFFFF" />}
              style={styles.navBtn}
            />

            <VendorButton
              title="Close Directions"
              variant="secondary"
              onPress={onClose}
              style={styles.closeModalBtn}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    maxHeight: '85%',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: Theme.borderRadius.xxl,
    borderTopRightRadius: Theme.borderRadius.xxl,
    padding: 20,
    ...Theme.shadows.md,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderColor: Theme.colors.borderLight,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Theme.colors.textPrimary,
  },
  closeBtn: {
    padding: 4,
  },
  scrollBody: {
    marginBottom: 14,
  },
  routeTimelineCard: {
    backgroundColor: Theme.colors.background,
    borderColor: Theme.colors.borderLight,
    borderWidth: 1,
    borderRadius: Theme.borderRadius.large,
    padding: 14,
    marginBottom: 14,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  dotCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  dotOrigin: {
    backgroundColor: Theme.colors.primaryLight,
    borderWidth: 2,
    borderColor: Theme.colors.primary,
  },
  innerDotOrigin: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Theme.colors.primary,
  },
  dotDestination: {
    backgroundColor: Theme.colors.danger,
  },
  timelineContent: {
    flex: 1,
  },
  pointLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: Theme.colors.textMuted,
    letterSpacing: 0.5,
  },
  pointTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Theme.colors.textPrimary,
    marginTop: 2,
  },
  timelineConnector: {
    width: 2,
    height: 18,
    backgroundColor: Theme.colors.border,
    marginLeft: 10,
    marginVertical: 4,
  },
  metricsRow: {
    flexDirection: 'row',
    backgroundColor: Theme.colors.primaryLight,
    borderWidth: 1,
    borderColor: Theme.colors.primaryBorder,
    borderRadius: Theme.borderRadius.large,
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginBottom: 14,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  metricBox: {
    alignItems: 'center',
  },
  metricVal: {
    fontSize: 14,
    fontWeight: '800',
    color: Theme.colors.textPrimary,
    marginTop: 4,
  },
  metricSub: {
    fontSize: 10,
    color: Theme.colors.textSecondary,
    fontWeight: '600',
    marginTop: 2,
  },
  metricDivider: {
    width: 1,
    height: 30,
    backgroundColor: Theme.colors.primaryBorder,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Theme.colors.border,
    borderRadius: Theme.borderRadius.large,
    padding: 14,
    marginBottom: 14,
  },
  cardSectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: Theme.colors.textMuted,
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  infoLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderColor: Theme.colors.borderLight,
  },
  infoLabel: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
    fontWeight: '600',
  },
  infoVal: {
    fontSize: 12,
    fontWeight: '700',
    color: Theme.colors.textPrimary,
  },
  directionsCard: {
    backgroundColor: Theme.colors.background,
    borderWidth: 1,
    borderColor: Theme.colors.borderLight,
    borderRadius: Theme.borderRadius.large,
    padding: 14,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: Theme.colors.borderLight,
  },
  stepNumberBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Theme.colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumberText: {
    fontSize: 11,
    fontWeight: '800',
    color: Theme.colors.primary,
  },
  stepText: {
    flex: 1,
    fontSize: 12,
    color: Theme.colors.textPrimary,
    fontWeight: '600',
  },
  stepDist: {
    fontSize: 11,
    color: Theme.colors.textMuted,
    fontWeight: '700',
  },
  modalFooter: {
    gap: 8,
  },
  navBtn: {
    width: '100%',
  },
  closeModalBtn: {
    width: '100%',
  },
});
