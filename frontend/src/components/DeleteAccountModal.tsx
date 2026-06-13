import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, TextInput, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/appStore';
import { useWorkoutStore } from '../store/workoutStore';

interface DeleteAccountModalProps {
  visible: boolean;
  onClose: () => void;
  onDeleted: () => void;
}

export const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({ visible, onClose, onDeleted }) => {
  const { theme, t, clearAllData } = useAppStore();
  const [confirmText, setConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (confirmText.toLowerCase() !== 'delete') {
      Alert.alert(
        t('error') || 'Error',
        t('typeDeleteToConfirm') || 'Please type "DELETE" to confirm'
      );
      return;
    }

    setIsDeleting(true);
    try {
      await clearAllData();
      setConfirmText('');
      onDeleted();
      Alert.alert(
        t('accountDeleted') || 'Account Deleted',
        t('accountDeletedMessage') || 'All your data has been permanently deleted.'
      );
    } catch (error) {
      Alert.alert(
        t('error') || 'Error',
        t('deleteError') || 'Failed to delete account. Please try again.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: theme.background }]}>
          <View style={styles.header}>
            <View style={[styles.iconCircle, { backgroundColor: '#EF444420' }]}>
              <Ionicons name="warning" size={32} color="#EF4444" />
            </View>
            <Text style={[styles.title, { color: '#EF4444' }]}>
              {t('deleteAccount') || 'Delete Account'}
            </Text>
          </View>

          <Text style={[styles.warning, { color: theme.primary }]}>
            {t('deleteWarning') || 'This action is permanent and cannot be undone. All your data will be deleted:'}
          </Text>

          <View style={styles.dataList}>
            <View style={styles.dataItem}>
              <Ionicons name="checkmark-circle" size={18} color="#EF4444" />
              <Text style={[styles.dataText, { color: theme.primary + 'CC' }]}>
                {t('savedTimers') || 'All saved timers and history'}
              </Text>
            </View>
            <View style={styles.dataItem}>
              <Ionicons name="checkmark-circle" size={18} color="#EF4444" />
              <Text style={[styles.dataText, { color: theme.primary + 'CC' }]}>
                {t('workoutSets') || 'Custom workout sets'}
              </Text>
            </View>
            <View style={styles.dataItem}>
              <Ionicons name="checkmark-circle" size={18} color="#EF4444" />
              <Text style={[styles.dataText, { color: theme.primary + 'CC' }]}>
                {t('preferences') || 'Preferences and settings'}
              </Text>
            </View>
          </View>

          <Text style={[styles.confirmLabel, { color: theme.primary }]}>
            {t('typeDeleteConfirm') || 'Type "DELETE" to confirm:'}
          </Text>
          
          <TextInput
            style={[styles.input, { borderColor: theme.primary + '40', color: theme.primary }]}
            value={confirmText}
            onChangeText={setConfirmText}
            placeholder="DELETE"
            placeholderTextColor={theme.primary + '40'}
            autoCapitalize="characters"
          />

          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton, { borderColor: theme.primary + '40' }]}
              onPress={onClose}
              disabled={isDeleting}
            >
              <Text style={[styles.buttonText, { color: theme.primary }]}>
                {t('cancel') || 'Cancel'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.deleteButton, { backgroundColor: '#EF4444', opacity: confirmText.toLowerCase() === 'delete' ? 1 : 0.5 }]}
              onPress={handleDelete}
              disabled={confirmText.toLowerCase() !== 'delete' || isDeleting}
            >
              <Ionicons name="trash" size={18} color="#fff" />
              <Text style={[styles.buttonText, { color: '#fff' }]}>
                {isDeleting ? (t('deleting') || 'Deleting...') : (t('deleteForever') || 'Delete Forever')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 20,
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  warning: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
    textAlign: 'center',
  },
  dataList: {
    gap: 10,
    marginBottom: 20,
  },
  dataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dataText: {
    fontSize: 14,
  },
  confirmLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 6,
  },
  cancelButton: {
    borderWidth: 1,
  },
  deleteButton: {},
  buttonText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
