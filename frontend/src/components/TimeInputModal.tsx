import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/appStore';

interface TimeInputModalProps {
  visible: boolean;
  onClose: () => void;
  onSetTime: (hours: number, minutes: number, seconds: number) => void;
  showMilliseconds?: boolean;
}

export const TimeInputModal: React.FC<TimeInputModalProps> = ({
  visible,
  onClose,
  onSetTime,
  showMilliseconds = false
}) => {
  const { theme, t } = useAppStore();
  const [hours, setHours] = useState('0');
  const [minutes, setMinutes] = useState('0');
  const [seconds, setSeconds] = useState('0');

  const handleConfirm = () => {
    const h = Math.min(99, Math.max(0, parseInt(hours) || 0));
    const m = Math.min(59, Math.max(0, parseInt(minutes) || 0));
    const s = Math.min(59, Math.max(0, parseInt(seconds) || 0));
    onSetTime(h, m, s);
    onClose();
  };

  const handleReset = () => {
    setHours('0');
    setMinutes('0');
    setSeconds('0');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View 
          style={[styles.modalContent, { backgroundColor: theme.background }]}
          onStartShouldSetResponder={() => true}
        >
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: theme.primary }]}>
              {t('setTime')}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={theme.primary} />
            </TouchableOpacity>
          </View>

          <View style={styles.inputRow}>
            {/* Hours */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: theme.primary }]}>
                {t('hours')}
              </Text>
              <TextInput
                style={[styles.input, { color: theme.primary, borderColor: theme.primary }]}
                value={hours}
                onChangeText={setHours}
                keyboardType="number-pad"
                maxLength={2}
                selectTextOnFocus
                placeholderTextColor={theme.primary + '50'}
              />
            </View>

            <Text style={[styles.separator, { color: theme.primary }]}>:</Text>

            {/* Minutes */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: theme.primary }]}>
                {t('minutes')}
              </Text>
              <TextInput
                style={[styles.input, { color: theme.primary, borderColor: theme.primary }]}
                value={minutes}
                onChangeText={setMinutes}
                keyboardType="number-pad"
                maxLength={2}
                selectTextOnFocus
                placeholderTextColor={theme.primary + '50'}
              />
            </View>

            <Text style={[styles.separator, { color: theme.primary }]}>:</Text>

            {/* Seconds */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: theme.primary }]}>
                {t('seconds')}
              </Text>
              <TextInput
                style={[styles.input, { color: theme.primary, borderColor: theme.primary }]}
                value={seconds}
                onChangeText={setSeconds}
                keyboardType="number-pad"
                maxLength={2}
                selectTextOnFocus
                placeholderTextColor={theme.primary + '50'}
              />
            </View>
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, { borderColor: theme.primary }]}
              onPress={handleReset}
            >
              <Text style={[styles.buttonText, { color: theme.primary }]}>
                {t('reset')}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.button, styles.confirmButton, { backgroundColor: theme.primary }]}
              onPress={handleConfirm}
            >
              <Text style={[styles.buttonText, { color: theme.background }]}>
                {t('start')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 20,
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  inputGroup: {
    alignItems: 'center',
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    width: 60,
    height: 60,
    borderWidth: 2,
    borderRadius: 12,
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  separator: {
    fontSize: 32,
    fontWeight: 'bold',
    marginHorizontal: 8,
    marginTop: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
  },
  confirmButton: {
    borderWidth: 0,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
