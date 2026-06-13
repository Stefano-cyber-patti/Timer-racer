import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, Modal, TextInput, Switch, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import * as DocumentPicker from 'expo-document-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAppStore, ringtones } from '../src/store/appStore';
import { playRingtone } from '../src/utils/soundPlayer';

interface Alarm {
  id: string;
  time: Date;
  label: string;
  enabled: boolean;
  ringtoneId: string;
  customRingtoneUri?: string;
  repeat: string[]; // ['Mon', 'Tue', ...]
  vibrate: boolean;
}

const DAYS = [
  { key: 'Sun', label: 'D', labelIt: 'D' },
  { key: 'Mon', label: 'M', labelIt: 'L' },
  { key: 'Tue', label: 'T', labelIt: 'M' },
  { key: 'Wed', label: 'W', labelIt: 'M' },
  { key: 'Thu', label: 'T', labelIt: 'G' },
  { key: 'Fri', label: 'F', labelIt: 'V' },
  { key: 'Sat', label: 'S', labelIt: 'S' },
];

export default function AlarmScreen() {
  const router = useRouter();
  const { theme, t, language, soundEnabled } = useAppStore();
  
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingAlarm, setEditingAlarm] = useState<Alarm | null>(null);
  
  // New alarm form state
  const [newTime, setNewTime] = useState(new Date());
  const [newLabel, setNewLabel] = useState('');
  const [newRingtone, setNewRingtone] = useState(ringtones[0].id);
  const [newCustomRingtone, setNewCustomRingtone] = useState<string | undefined>();
  const [newRepeat, setNewRepeat] = useState<string[]>([]);
  const [newVibrate, setNewVibrate] = useState(true);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showRingtonePicker, setShowRingtonePicker] = useState(false);

  useEffect(() => {
    loadAlarms();
    requestNotificationPermissions();
  }, []);

  const requestNotificationPermissions = async () => {
    if (Platform.OS !== 'web') {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          language === 'it' ? 'Permesso Necessario' : 'Permission Required',
          language === 'it' ? 'Abilita le notifiche per le sveglie' : 'Enable notifications for alarms'
        );
      }
    }
  };

  const loadAlarms = async () => {
    try {
      const saved = await AsyncStorage.getItem('timer_run_alarms');
      if (saved) {
        const parsed = JSON.parse(saved);
        setAlarms(parsed.map((a: any) => ({ ...a, time: new Date(a.time) })));
      }
    } catch (e) {
      console.error('Failed to load alarms:', e);
    }
  };

  const saveAlarms = async (newAlarms: Alarm[]) => {
    try {
      await AsyncStorage.setItem('timer_run_alarms', JSON.stringify(newAlarms));
      setAlarms(newAlarms);
    } catch (e) {
      console.error('Failed to save alarms:', e);
    }
  };

  const scheduleAlarm = async (alarm: Alarm) => {
    if (Platform.OS === 'web') return;
    
    // Cancel existing notification for this alarm
    await Notifications.cancelScheduledNotificationAsync(alarm.id).catch(() => {});
    
    if (!alarm.enabled) return;

    const trigger = new Date(alarm.time);
    trigger.setSeconds(0);
    
    // If the time has passed today, schedule for tomorrow
    if (trigger <= new Date()) {
      trigger.setDate(trigger.getDate() + 1);
    }

    await Notifications.scheduleNotificationAsync({
      identifier: alarm.id,
      content: {
        title: 'Timer Run - Sveglia',
        body: alarm.label || (language === 'it' ? 'Sveglia!' : 'Wake up!'),
        sound: true,
        vibrate: alarm.vibrate ? [0, 250, 250, 250] : undefined,
      },
      trigger: {
        date: trigger,
      },
    });
  };

  const handleAddAlarm = () => {
    const newAlarm: Alarm = {
      id: Date.now().toString(),
      time: newTime,
      label: newLabel,
      enabled: true,
      ringtoneId: newRingtone,
      customRingtoneUri: newCustomRingtone,
      repeat: newRepeat,
      vibrate: newVibrate,
    };
    
    const updated = [...alarms, newAlarm];
    saveAlarms(updated);
    scheduleAlarm(newAlarm);
    resetForm();
    setShowAddModal(false);
  };

  const handleToggleAlarm = (id: string) => {
    const updated = alarms.map(a => {
      if (a.id === id) {
        const toggled = { ...a, enabled: !a.enabled };
        scheduleAlarm(toggled);
        return toggled;
      }
      return a;
    });
    saveAlarms(updated);
  };

  const handleDeleteAlarm = (id: string) => {
    Alert.alert(
      language === 'it' ? 'Elimina Sveglia' : 'Delete Alarm',
      language === 'it' ? 'Sei sicuro?' : 'Are you sure?',
      [
        { text: language === 'it' ? 'Annulla' : 'Cancel', style: 'cancel' },
        {
          text: language === 'it' ? 'Elimina' : 'Delete',
          style: 'destructive',
          onPress: async () => {
            await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
            saveAlarms(alarms.filter(a => a.id !== id));
          }
        }
      ]
    );
  };

  const handlePickCustomSound = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'audio/*',
        copyToCacheDirectory: true,
      });
      
      if (!result.canceled && result.assets[0]) {
        setNewCustomRingtone(result.assets[0].uri);
        setNewRingtone('custom');
      }
    } catch (e) {
      console.error('Failed to pick audio:', e);
    }
  };

  const resetForm = () => {
    setNewTime(new Date());
    setNewLabel('');
    setNewRingtone(ringtones[0].id);
    setNewCustomRingtone(undefined);
    setNewRepeat([]);
    setNewVibrate(true);
    setEditingAlarm(null);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString(language === 'it' ? 'it-IT' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: language !== 'it'
    });
  };

  const testRingtone = (ringtoneId: string) => {
    const ringtone = ringtones.find(r => r.id === ringtoneId);
    if (ringtone) {
      playRingtone(ringtone, true);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.primary} />
        </TouchableOpacity>
        <View style={styles.headerTitle}>
          <Ionicons name="alarm" size={22} color="#F97316" />
          <Text style={[styles.title, { color: theme.primary }]}>
            {language === 'it' ? 'Sveglia' : 'Alarm'}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: theme.primary }]}
          onPress={() => setShowAddModal(true)}
        >
          <Ionicons name="add" size={24} color={theme.background} />
        </TouchableOpacity>
      </View>

      {/* Alarms List */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {alarms.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="alarm-outline" size={64} color={theme.primary + '30'} />
            <Text style={[styles.emptyText, { color: theme.primary + '60' }]}>
              {language === 'it' ? 'Nessuna sveglia' : 'No alarms yet'}
            </Text>
            <TouchableOpacity
              style={[styles.emptyButton, { borderColor: theme.primary }]}
              onPress={() => setShowAddModal(true)}
            >
              <Text style={[styles.emptyButtonText, { color: theme.primary }]}>
                {language === 'it' ? 'Aggiungi Sveglia' : 'Add Alarm'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          alarms.map((alarm) => (
            <TouchableOpacity
              key={alarm.id}
              style={[
                styles.alarmCard,
                { 
                  backgroundColor: alarm.enabled ? theme.primary + '10' : theme.primary + '05',
                  borderColor: alarm.enabled ? theme.primary + '30' : theme.primary + '15'
                }
              ]}
              onLongPress={() => handleDeleteAlarm(alarm.id)}
            >
              <View style={styles.alarmTime}>
                <Text style={[
                  styles.timeText,
                  { color: alarm.enabled ? theme.primary : theme.primary + '50' }
                ]}>
                  {formatTime(alarm.time)}
                </Text>
                {alarm.label && (
                  <Text style={[styles.labelText, { color: theme.primary + '70' }]}>
                    {alarm.label}
                  </Text>
                )}
                {alarm.repeat.length > 0 && (
                  <View style={styles.repeatDays}>
                    {DAYS.map(day => (
                      <Text
                        key={day.key}
                        style={[
                          styles.dayText,
                          { color: alarm.repeat.includes(day.key) ? theme.primary : theme.primary + '30' }
                        ]}
                      >
                        {language === 'it' ? day.labelIt : day.label}
                      </Text>
                    ))}
                  </View>
                )}
              </View>
              <Switch
                value={alarm.enabled}
                onValueChange={() => handleToggleAlarm(alarm.id)}
                trackColor={{ false: theme.primary + '30', true: theme.primary + '60' }}
                thumbColor={alarm.enabled ? theme.primary : theme.primary + '50'}
              />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Add/Edit Alarm Modal */}
      <Modal visible={showAddModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.primary }]}>
                {language === 'it' ? 'Nuova Sveglia' : 'New Alarm'}
              </Text>
              <TouchableOpacity onPress={() => { resetForm(); setShowAddModal(false); }}>
                <Ionicons name="close" size={24} color={theme.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Time Picker */}
              <TouchableOpacity
                style={[styles.timePickerButton, { backgroundColor: theme.primary + '10' }]}
                onPress={() => setShowTimePicker(true)}
              >
                <Text style={[styles.bigTime, { color: theme.primary }]}>
                  {formatTime(newTime)}
                </Text>
              </TouchableOpacity>

              {showTimePicker && (
                <DateTimePicker
                  value={newTime}
                  mode="time"
                  is24Hour={language === 'it'}
                  display="spinner"
                  onChange={(_, date) => {
                    setShowTimePicker(Platform.OS === 'ios');
                    if (date) setNewTime(date);
                  }}
                />
              )}

              {/* Label */}
              <View style={[styles.inputRow, { borderColor: theme.primary + '30' }]}>
                <Ionicons name="create-outline" size={20} color={theme.primary} />
                <TextInput
                  style={[styles.input, { color: theme.primary }]}
                  placeholder={language === 'it' ? 'Etichetta (opzionale)' : 'Label (optional)'}
                  placeholderTextColor={theme.primary + '50'}
                  value={newLabel}
                  onChangeText={setNewLabel}
                />
              </View>

              {/* Repeat Days */}
              <Text style={[styles.sectionLabel, { color: theme.primary }]}>
                {language === 'it' ? 'Ripeti' : 'Repeat'}
              </Text>
              <View style={styles.daysRow}>
                {DAYS.map(day => (
                  <TouchableOpacity
                    key={day.key}
                    style={[
                      styles.dayButton,
                      { borderColor: theme.primary + '40' },
                      newRepeat.includes(day.key) && { backgroundColor: theme.primary, borderColor: theme.primary }
                    ]}
                    onPress={() => {
                      setNewRepeat(prev =>
                        prev.includes(day.key)
                          ? prev.filter(d => d !== day.key)
                          : [...prev, day.key]
                      );
                    }}
                  >
                    <Text style={[
                      styles.dayButtonText,
                      { color: newRepeat.includes(day.key) ? theme.background : theme.primary }
                    ]}>
                      {language === 'it' ? day.labelIt : day.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Ringtone */}
              <Text style={[styles.sectionLabel, { color: theme.primary }]}>
                {language === 'it' ? 'Suoneria' : 'Ringtone'}
              </Text>
              <View style={styles.ringtoneList}>
                {ringtones.map(tone => (
                  <TouchableOpacity
                    key={tone.id}
                    style={[
                      styles.ringtoneItem,
                      { borderColor: theme.primary + '30' },
                      newRingtone === tone.id && { backgroundColor: theme.primary + '20' }
                    ]}
                    onPress={() => {
                      setNewRingtone(tone.id);
                      setNewCustomRingtone(undefined);
                      testRingtone(tone.id);
                    }}
                  >
                    <Text style={[styles.ringtoneName, { color: theme.primary }]}>{tone.name}</Text>
                    {newRingtone === tone.id && (
                      <Ionicons name="checkmark-circle" size={20} color={theme.primary} />
                    )}
                  </TouchableOpacity>
                ))}
                
                {/* Custom Sound Option */}
                <TouchableOpacity
                  style={[
                    styles.ringtoneItem,
                    styles.customSoundBtn,
                    { borderColor: '#10B981' },
                    newCustomRingtone && { backgroundColor: '#10B981' + '20' }
                  ]}
                  onPress={handlePickCustomSound}
                >
                  <View style={styles.customSoundRow}>
                    <Ionicons name="musical-notes" size={20} color="#10B981" />
                    <Text style={[styles.ringtoneName, { color: '#10B981' }]}>
                      {newCustomRingtone
                        ? (language === 'it' ? 'Suono personalizzato' : 'Custom sound')
                        : (language === 'it' ? 'Aggiungi da telefono...' : 'Add from phone...')}
                    </Text>
                  </View>
                  {newCustomRingtone && <Ionicons name="checkmark-circle" size={20} color="#10B981" />}
                </TouchableOpacity>
              </View>

              {/* Vibrate */}
              <View style={[styles.vibrateRow, { borderColor: theme.primary + '30' }]}>
                <View style={styles.vibrateLeft}>
                  <Ionicons name="phone-portrait-outline" size={20} color={theme.primary} />
                  <Text style={[styles.vibrateText, { color: theme.primary }]}>
                    {language === 'it' ? 'Vibrazione' : 'Vibrate'}
                  </Text>
                </View>
                <Switch
                  value={newVibrate}
                  onValueChange={setNewVibrate}
                  trackColor={{ false: theme.primary + '30', true: theme.primary + '60' }}
                  thumbColor={newVibrate ? theme.primary : theme.primary + '50'}
                />
              </View>

              {/* Save Button */}
              <TouchableOpacity
                style={[styles.saveButton, { backgroundColor: theme.primary }]}
                onPress={handleAddAlarm}
              >
                <Ionicons name="checkmark" size={20} color={theme.background} />
                <Text style={[styles.saveButtonText, { color: theme.background }]}>
                  {language === 'it' ? 'Salva Sveglia' : 'Save Alarm'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  backButton: { padding: 8 },
  headerTitle: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  title: { fontSize: 18, fontWeight: 'bold' },
  addButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1, paddingHorizontal: 20 },
  emptyState: { alignItems: 'center', paddingVertical: 80 },
  emptyText: { fontSize: 16, marginTop: 16, marginBottom: 24 },
  emptyButton: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 20, borderWidth: 1 },
  emptyButtonText: { fontSize: 14, fontWeight: '600' },
  alarmCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 12 },
  alarmTime: { flex: 1 },
  timeText: { fontSize: 32, fontWeight: 'bold', fontVariant: ['tabular-nums'] },
  labelText: { fontSize: 14, marginTop: 4 },
  repeatDays: { flexDirection: 'row', gap: 8, marginTop: 8 },
  dayText: { fontSize: 12, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalContent: { maxHeight: '90%', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  timePickerButton: { alignItems: 'center', padding: 20, borderRadius: 16, marginBottom: 20 },
  bigTime: { fontSize: 48, fontWeight: 'bold', fontVariant: ['tabular-nums'] },
  inputRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderRadius: 12, marginBottom: 20, gap: 10 },
  input: { flex: 1, fontSize: 16 },
  sectionLabel: { fontSize: 14, fontWeight: '600', marginBottom: 10, marginTop: 10 },
  daysRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  dayButton: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  dayButtonText: { fontSize: 14, fontWeight: '600' },
  ringtoneList: { gap: 8, marginBottom: 20 },
  ringtoneItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderWidth: 1, borderRadius: 10 },
  ringtoneName: { fontSize: 15 },
  customSoundBtn: { marginTop: 8 },
  customSoundRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  vibrateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, marginBottom: 24 },
  vibrateLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  vibrateText: { fontSize: 16 },
  saveButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, borderRadius: 14, gap: 8, marginBottom: 20 },
  saveButtonText: { fontSize: 16, fontWeight: 'bold' },
});
