import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/appStore';
import { useWorkoutStore, AlertSettings } from '../store/workoutStore';

interface AlertSettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

const alertTimeOptions = [3, 5, 10, 15, 30, 60];

export const AlertSettingsModal: React.FC<AlertSettingsModalProps> = ({ visible, onClose }) => {
  const { theme, t } = useAppStore();
  const { alertSettings, setAlertSettings } = useWorkoutStore();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <View style={[styles.content, { backgroundColor: theme.background }]} onStartShouldSetResponder={() => true}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.primary }]}>Alert Settings</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={theme.primary} />
            </TouchableOpacity>
          </View>

          {/* Enable Alerts */}
          <View style={[styles.row, { borderColor: theme.primary + '20' }]}>
            <View style={styles.rowLeft}>
              <Ionicons name="notifications-outline" size={22} color={theme.primary} />
              <Text style={[styles.rowLabel, { color: theme.primary }]}>Enable Alerts</Text>
            </View>
            <Switch
              value={alertSettings.enabled}
              onValueChange={(value) => setAlertSettings({ enabled: value })}
              trackColor={{ false: theme.primary + '30', true: theme.primary + '60' }}
              thumbColor={alertSettings.enabled ? theme.primary : theme.primary + '50'}
            />
          </View>

          {/* Alert Time */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.primary }]}>Alert before end</Text>
            <View style={styles.timeOptions}>
              {alertTimeOptions.map((time) => (
                <TouchableOpacity
                  key={time}
                  style={[
                    styles.timeOption,
                    { borderColor: theme.primary + '40' },
                    alertSettings.alertTime === time && { backgroundColor: theme.primary, borderColor: theme.primary }
                  ]}
                  onPress={() => setAlertSettings({ alertTime: time })}
                  disabled={!alertSettings.enabled}
                >
                  <Text style={[
                    styles.timeText,
                    { color: alertSettings.alertTime === time ? theme.background : theme.primary },
                    !alertSettings.enabled && { opacity: 0.4 }
                  ]}>
                    {time}s
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Sound */}
          <View style={[styles.row, { borderColor: theme.primary + '20' }]}>
            <View style={styles.rowLeft}>
              <Ionicons name="volume-high-outline" size={22} color={alertSettings.enabled ? theme.primary : theme.primary + '40'} />
              <Text style={[styles.rowLabel, { color: alertSettings.enabled ? theme.primary : theme.primary + '40' }]}>Sound</Text>
            </View>
            <Switch
              value={alertSettings.sound}
              onValueChange={(value) => setAlertSettings({ sound: value })}
              trackColor={{ false: theme.primary + '30', true: theme.primary + '60' }}
              thumbColor={alertSettings.sound ? theme.primary : theme.primary + '50'}
              disabled={!alertSettings.enabled}
            />
          </View>

          {/* Vibration */}
          <View style={[styles.row, { borderColor: theme.primary + '20' }]}>
            <View style={styles.rowLeft}>
              <Ionicons name="phone-portrait-outline" size={22} color={alertSettings.enabled ? theme.primary : theme.primary + '40'} />
              <Text style={[styles.rowLabel, { color: alertSettings.enabled ? theme.primary : theme.primary + '40' }]}>Vibration</Text>
            </View>
            <Switch
              value={alertSettings.vibration}
              onValueChange={(value) => setAlertSettings({ vibration: value })}
              trackColor={{ false: theme.primary + '30', true: theme.primary + '60' }}
              thumbColor={alertSettings.vibration ? theme.primary : theme.primary + '50'}
              disabled={!alertSettings.enabled}
            />
          </View>

          {/* Preview */}
          <View style={[styles.previewBox, { backgroundColor: theme.primary + '10', borderColor: theme.primary + '30' }]}>
            <Ionicons name="information-circle-outline" size={18} color={theme.primary + '80'} />
            <Text style={[styles.previewText, { color: theme.primary + '80' }]}>
              {alertSettings.enabled 
                ? `Alert ${alertSettings.alertTime}s before timer ends with ${[alertSettings.sound && 'sound', alertSettings.vibration && 'vibration'].filter(Boolean).join(' and ') || 'no notification'}`
                : 'Alerts are disabled'
              }
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 20,
  },
  content: {
    borderRadius: 20,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowLabel: {
    fontSize: 16,
  },
  section: {
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  timeOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  timeOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  timeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  previewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 16,
    gap: 10,
  },
  previewText: {
    fontSize: 13,
    flex: 1,
  },
});
