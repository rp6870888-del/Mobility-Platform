import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { Theme } from '../utils/theme';
import VendorHeader from '../components/VendorHeader';
import VendorCard from '../components/VendorCard';
import VendorButton from '../components/VendorButton';
import { documentService } from '../services/documentService';

export default function DocumentVaultScreen({ navigation }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploadingKey, setUploadingKey] = useState(null);
  
  // Selected document for preview modal
  const [selectedDoc, setSelectedDoc] = useState(null);
  // Selected document for delete confirmation modal
  const [deleteDocTarget, setDeleteDocTarget] = useState(null);

  // Status feedback toast banner
  const [bannerMessage, setBannerMessage] = useState(null);

  const showBanner = (msg, type = 'success') => {
    setBannerMessage({ text: msg, type });
    setTimeout(() => setBannerMessage(null), 3000);
  };

  const loadDocuments = async () => {
    setLoading(true);
    setError(null);
    try {
      // Simulate network request delay
      await new Promise((resolve) => setTimeout(resolve, 500));
      const data = documentService.getDocuments();
      setDocuments(data);
    } catch (err) {
      setError('Failed to load documents from vault. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
    const unsubscribe = documentService.subscribe((updated) => {
      setDocuments(updated);
    });
    return () => unsubscribe();
  }, []);

  const handleUploadOrReplace = async (docKey, isReplace = false) => {
    setUploadingKey(docKey);
    try {
      const fileNameSimulated = `${docKey.toUpperCase()}_updated_${Date.now().toString().slice(-4)}.pdf`;
      const res = await documentService.uploadDocument(docKey, {
        fileName: fileNameSimulated,
        fileSize: '1.4 MB',
      });

      if (res.success) {
        showBanner(
          isReplace
            ? 'Document replaced successfully! Submitted for review.'
            : 'Document uploaded successfully! Submitted for review.',
          'success'
        );
      }
    } catch (err) {
      showBanner('Failed to upload file. Please try again.', 'error');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleDownload = (doc) => {
    showBanner(`Downloading ${doc.fileName}... File saved to Downloads folder.`, 'success');
  };

  const handleDeleteConfirm = async () => {
    if (!deleteDocTarget) return;
    const key = deleteDocTarget.key;
    setDeleteDocTarget(null);

    const res = await documentService.deleteDocument(key);
    if (res.success) {
      showBanner('Document removed from vault.', 'success');
    } else {
      showBanner(res.message || 'Cannot delete document.', 'error');
    }
  };

  const renderStatusBadge = (status) => {
    let bg = Theme.colors.neutralLight || '#F1F5F9';
    let color = Theme.colors.textMuted || '#64748B';
    let icon = 'alert-circle';

    if (status === 'Verified') {
      bg = Theme.colors.successLight || '#DCFCE7';
      color = Theme.colors.successDark || '#15803D';
      icon = 'check-circle';
    } else if (status === 'Under Review') {
      bg = Theme.colors.warningLight || '#FEF3C7';
      color = Theme.colors.warningDark || '#B45309';
      icon = 'clock';
    } else if (status === 'Action Required') {
      bg = Theme.colors.dangerLight || '#FEE2E2';
      color = Theme.colors.danger || '#EF4444';
      icon = 'alert-triangle';
    }

    return (
      <View style={[styles.badge, { backgroundColor: bg }]}>
        <Feather name={icon} size={12} color={color} />
        <Text style={[styles.badgeText, { color }]}>{status}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <VendorHeader
        title="Document Vault"
        subtitle="Manage business licenses, GST, PAN & legal verification files"
        onBack={() => navigation.goBack()}
      />

      {bannerMessage && (
        <View
          style={[
            styles.banner,
            bannerMessage.type === 'error' ? styles.bannerError : styles.bannerSuccess,
          ]}
        >
          <Feather
            name={bannerMessage.type === 'error' ? 'alert-circle' : 'check-circle'}
            size={16}
            color={bannerMessage.type === 'error' ? Theme.colors.danger : Theme.colors.successDark}
          />
          <Text
            style={[
              styles.bannerText,
              bannerMessage.type === 'error' ? styles.bannerTextError : styles.bannerTextSuccess,
            ]}
          >
            {bannerMessage.text}
          </Text>
        </View>
      )}

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Theme.colors.primary} />
          <Text style={styles.loadingText}>Accessing Secure Document Vault...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Feather name="alert-triangle" size={36} color={Theme.colors.danger} />
          <Text style={styles.errorTitle}>Vault Connection Error</Text>
          <Text style={styles.errorSub}>{error}</Text>
          <VendorButton
            title="Retry Loading Vault"
            onPress={loadDocuments}
            style={{ marginTop: 16 }}
          />
        </View>
      ) : (
        <ScrollView
          style={styles.scrollBody}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Security & Verification Banner */}
          <VendorCard elevated style={styles.securityInfoCard}>
            <View style={styles.securityRow}>
              <View style={styles.shieldIconBox}>
                <MaterialCommunityIcons name="shield-check" size={24} color={Theme.colors.primary} />
              </View>
              <View style={styles.securityTextCol}>
                <Text style={styles.securityTitle}>Bank-Grade Encrypted Storage</Text>
                <Text style={styles.securitySub}>
                  All uploaded documents are encrypted and accessible only by authorized RoadMate verification administrators.
                </Text>
              </View>
            </View>
          </VendorCard>

          {/* List of Documents */}
          <VendorCard elevated title="VERIFICATION & LEGAL DOCUMENTS">
            {documents.length === 0 ? (
              <View style={styles.emptyBox}>
                <Feather name="folder" size={32} color={Theme.colors.textMuted} />
                <Text style={styles.emptyTitle}>No Documents Found</Text>
                <Text style={styles.emptySub}>
                  Upload your mandatory GST, PAN, or Business License documents to get verified.
                </Text>
              </View>
            ) : (
              documents.map((doc, idx) => {
                const isUploading = uploadingKey === doc.key;

                return (
                  <View
                    key={doc.key}
                    style={[styles.docItem, idx > 0 ? styles.borderTop : null]}
                  >
                    <View style={styles.docHeaderRow}>
                      <View style={styles.docTitleCol}>
                        <Text style={styles.docTitle}>{doc.title}</Text>
                        <Text style={styles.docCategory}>{doc.category}</Text>
                      </View>
                      {renderStatusBadge(doc.status)}
                    </View>

                    <Text style={styles.docDesc}>{doc.description}</Text>

                    <View style={styles.fileDetailsRow}>
                      <Feather name="paperclip" size={13} color={Theme.colors.textMuted} />
                      <Text style={styles.fileNameText} numberOfLines={1}>
                        {doc.fileName} ({doc.fileSize})
                      </Text>
                    </View>

                    {/* Action Bar */}
                    <View style={styles.actionsRow}>
                      <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => setSelectedDoc(doc)}
                        activeOpacity={0.7}
                      >
                        <Feather name="eye" size={14} color={Theme.colors.primary} />
                        <Text style={styles.actionBtnText}>View</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => handleUploadOrReplace(doc.key, true)}
                        disabled={isUploading}
                        activeOpacity={0.7}
                      >
                        {isUploading ? (
                          <ActivityIndicator size="small" color={Theme.colors.primary} />
                        ) : (
                          <>
                            <Feather name="upload-cloud" size={14} color={Theme.colors.primary} />
                            <Text style={styles.actionBtnText}>Replace</Text>
                          </>
                        )}
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => handleDownload(doc)}
                        activeOpacity={0.7}
                      >
                        <Feather name="download" size={14} color={Theme.colors.primary} />
                        <Text style={styles.actionBtnText}>Download</Text>
                      </TouchableOpacity>

                      {doc.canDelete && (
                        <TouchableOpacity
                          style={[styles.actionBtn, styles.actionBtnDanger]}
                          onPress={() => setDeleteDocTarget(doc)}
                          activeOpacity={0.7}
                        >
                          <Feather name="trash-2" size={14} color={Theme.colors.danger} />
                          <Text style={[styles.actionBtnText, styles.actionBtnTextDanger]}>
                            Delete
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                );
              })
            )}
          </VendorCard>
        </ScrollView>
      )}

      {/* Document View Preview Modal */}
      <Modal
        visible={!!selectedDoc}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedDoc(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.previewCard}>
            <View style={styles.previewHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.previewTitle}>{selectedDoc?.title}</Text>
                <Text style={styles.previewSub}>{selectedDoc?.fileName}</Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedDoc(null)}>
                <Feather name="x" size={22} color={Theme.colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <View style={styles.previewBody}>
              <MaterialCommunityIcons
                name="file-document-outline"
                size={54}
                color={Theme.colors.primary}
              />
              <Text style={styles.previewFileMeta}>
                Uploaded: {selectedDoc?.uploadedAt} | Expiry: {selectedDoc?.expiryDate}
              </Text>
              <View style={styles.statusRowMeta}>
                <Text style={styles.metaLabel}>Status: </Text>
                {selectedDoc && renderStatusBadge(selectedDoc.status)}
              </View>
              <Text style={styles.previewDescription}>{selectedDoc?.description}</Text>
            </View>

            <View style={styles.previewFooter}>
              <VendorButton
                title="Close Document"
                variant="secondary"
                onPress={() => setSelectedDoc(null)}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={!!deleteDocTarget}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteDocTarget(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.deleteCard}>
            <Feather
              name="alert-triangle"
              size={32}
              color={Theme.colors.danger}
              style={{ marginBottom: 12 }}
            />
            <Text style={styles.modalTitle}>Delete Document?</Text>
            <Text style={styles.modalSub}>
              Are you sure you want to delete "{deleteDocTarget?.title}"? You will need to re-upload it if required for verification.
            </Text>

            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                onPress={() => setDeleteDocTarget(null)}
                style={styles.stayBtn}
              >
                <Text style={styles.stayText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleDeleteConfirm} style={styles.deleteBtn}>
                <Text style={styles.deleteText}>Delete File</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
    fontWeight: '600',
    color: Theme.colors.textSecondary,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Theme.colors.textPrimary,
    marginTop: 12,
  },
  errorSub: {
    fontSize: 12,
    color: Theme.colors.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    marginHorizontal: 20,
    marginTop: 12,
    borderRadius: Theme.borderRadius.large,
    borderWidth: 1,
  },
  bannerSuccess: {
    backgroundColor: Theme.colors.successLight,
    borderColor: Theme.colors.successBorder,
  },
  bannerError: {
    backgroundColor: Theme.colors.dangerLight || '#FEE2E2',
    borderColor: Theme.colors.dangerBorder || '#FCA5A5',
  },
  bannerText: {
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  bannerTextSuccess: {
    color: Theme.colors.successDark,
  },
  bannerTextError: {
    color: Theme.colors.danger,
  },
  securityInfoCard: {
    padding: 14,
    backgroundColor: Theme.colors.primaryLight,
    borderColor: Theme.colors.primaryBorder,
    borderWidth: 1,
  },
  securityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  shieldIconBox: {
    width: 40,
    height: 40,
    borderRadius: Theme.borderRadius.large,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  securityTextCol: {
    flex: 1,
  },
  securityTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: Theme.colors.primary,
  },
  securitySub: {
    fontSize: 11,
    color: Theme.colors.textSecondary,
    marginTop: 2,
    lineHeight: 15,
  },
  emptyBox: {
    padding: 24,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Theme.colors.textPrimary,
    marginTop: 8,
  },
  emptySub: {
    fontSize: 12,
    color: Theme.colors.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  docItem: {
    paddingVertical: 14,
  },
  borderTop: {
    borderTopWidth: 1,
    borderColor: Theme.colors.borderLight,
  },
  docHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  docTitleCol: {
    flex: 1,
  },
  docTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Theme.colors.textPrimary,
  },
  docCategory: {
    fontSize: 11,
    color: Theme.colors.primary,
    fontWeight: '600',
    marginTop: 2,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: Theme.borderRadius.small,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  docDesc: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
    marginTop: 6,
  },
  fileDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    backgroundColor: Theme.colors.background,
    padding: 8,
    borderRadius: Theme.borderRadius.medium,
  },
  fileNameText: {
    fontSize: 11,
    color: Theme.colors.textMuted,
    fontWeight: '600',
    flex: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    flexWrap: 'wrap',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: Theme.borderRadius.medium,
    backgroundColor: Theme.colors.primaryLight,
    borderWidth: 1,
    borderColor: Theme.colors.primaryBorder,
  },
  actionBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: Theme.colors.primary,
  },
  actionBtnDanger: {
    backgroundColor: Theme.colors.dangerLight || '#FEE2E2',
    borderColor: Theme.colors.dangerBorder || '#FCA5A5',
  },
  actionBtnTextDanger: {
    color: Theme.colors.danger,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  previewCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: Theme.borderRadius.xxl,
    padding: 20,
    ...Theme.shadows.md,
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Theme.colors.textPrimary,
  },
  previewSub: {
    fontSize: 11,
    color: Theme.colors.textMuted,
    marginTop: 2,
  },
  previewBody: {
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: Theme.colors.background,
    borderRadius: Theme.borderRadius.large,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  previewFileMeta: {
    fontSize: 11,
    color: Theme.colors.textMuted,
    marginTop: 10,
    fontWeight: '600',
  },
  statusRowMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  metaLabel: {
    fontSize: 11,
    color: Theme.colors.textSecondary,
    fontWeight: '600',
  },
  previewDescription: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: 10,
  },
  previewFooter: {
    width: '100%',
  },
  deleteCard: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#FFFFFF',
    borderRadius: Theme.borderRadius.xxl,
    padding: 22,
    alignItems: 'center',
    ...Theme.shadows.md,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Theme.colors.textPrimary,
    marginBottom: 6,
  },
  modalSub: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 18,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  stayBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: Theme.borderRadius.large,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    alignItems: 'center',
  },
  stayText: {
    fontSize: 13,
    fontWeight: '700',
    color: Theme.colors.textSecondary,
  },
  deleteBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: Theme.borderRadius.large,
    backgroundColor: Theme.colors.danger,
    alignItems: 'center',
  },
  deleteText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
