import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore, AppMode } from '../store/appStore';

export const ModeSelector: React.FC = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const { theme, mode, setMode, t } = useAppStore();

  const modes: { id: AppMode; name: string; icon: string }[] = [
    { id: 'light', name: t('lightMode') || 'Light', icon: 'sunny' },
    { id: 'dark', name: t('darkMode') || 'Dark', icon: 'moon' },
    { id: 'system', name: t('systemMode') || 'System', icon: 'phone-portrait' },
  ];

  const currentMode = modes.find(m => m.id === mode) || modes[1];

  return (
    <>
      <TouchableOpacity
        style={[styles.selectorButton, { borderColor: theme.primary + '50' }]}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.7}
      >
        <Ionicons name={currentMode.icon as any} size={18} color={theme.primary} />
        <Ionicons name="chevron-down" size={14} color={theme.primary} />
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.primary }]}>
                {t('selectMode') || 'Display Mode'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={theme.primary} />
              </TouchableOpacity>
            </View>
            
            <View style={styles.modeList}>
              {modes.map((modeItem) => (
                <TouchableOpacity
                  key={modeItem.id}
                  style={[
                    styles.modeItem,
                    { backgroundColor: mode === modeItem.id ? theme.primary + '20' : 'transparent' }
                  ]}
                  onPress={() => {
                    setMode(modeItem.id);
                    setModalVisible(false);
                  }}
                >
                  <View style={[styles.modeIcon, { backgroundColor: theme.primary + '15' }]}>
                    <Ionicons name={modeItem.icon as any} size={24} color={theme.primary} />
                  </View>
                  <Text style={[styles.modeName, { color: theme.primary }]}>
                    {modeItem.name}
                  </Text>
                  {mode === modeItem.id && (
                    <Ionicons name="checkmark-circle" size={22} color={theme.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  selectorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    gap: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 320,
    borderRadius: 20,
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  modeList: {
    gap: 8,
    paddingVertical: 8,
  },
  modeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    gap: 14,
  },
  modeIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeName: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
});
