import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, FlatList, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useAudioRecorder, RecordingPresets, AudioPlayer, setAudioModeAsync } from 'expo-audio';
import { useAppStore, ringtones } from '../src/store/appStore';
import { useWorkoutStore, CustomRingtone } from '../src/store/workoutStore';
import { LanguageSelector } from '../src/components/LanguageSelector';

// Free royalty-free sounds (represented as presets)
const royaltyFreeSounds = [
  { id: 'rf-boxing-bell', name: 'Boxing Bell', type: 'preset' as const },
  { id: 'rf-countdown', name: 'Countdown Beep', type: 'preset' as const },
  { id: 'rf-success', name: 'Success Chime', type: 'preset' as const },
  { id: 'rf-alert', name: 'Alert Tone', type: 'preset' as const },
  { id: 'rf-whistle', name: 'Sport Whistle', type: 'preset' as const },
  { id: 'rf-gong', name: 'Gong', type: 'preset' as const },
];

export default function RingtonesScreen() {
  const router = useRouter();
  const { theme, t, selectedRingtone, setSelectedRingtone, soundEnabled } = useAppStore();
  const { customRingtones, addCustomRingtone, deleteCustomRingtone, loadWorkoutData } = useWorkoutStore();
  const [isRecording, setIsRecording] = useState(false);
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const playerRef = useRef<AudioPlayer | null>(null);

  useEffect(() => {
    loadWorkoutData();
    
    // Cleanup player on unmount
    return () => {
      if (playerRef.current) {
        playerRef.current.release();
      }
    };
  }, []);

  const pickAudioFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'audio/*',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        addCustomRingtone({
          name: file.name.replace(/\.[^/.]+$/, ''),
          uri: file.uri,
          type: 'local'
        });
        Alert.alert('Success', 'Ringtone added successfully!');
      }
    } catch (err) {
      console.error('Error picking file:', err);
      Alert.alert('Error', 'Failed to pick audio file');
    }
  };

  const startRecording = async () => {
    try {
      const { granted } = await audioRecorder.requestPermission();
      if (!granted) {
        Alert.alert('Permission needed', 'Please grant microphone permission');
        return;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
      setIsRecording(true);
    } catch (err) {
      console.error('Failed to start recording', err);
    }
  };

  const stopRecording = async () => {
    if (!audioRecorder.isRecording) return;

    setIsRecording(false);
    await audioRecorder.stop();
    const uri = audioRecorder.uri;
    
    if (uri) {
      addCustomRingtone({
        name: `Recording ${new Date().toLocaleTimeString()}`,
        uri,
        type: 'recorded'
      });
      Alert.alert('Success', 'Recording saved as ringtone!');
    }
  };

  const playSound = async (ringtone: any) => {
    try {
      // For custom ringtones with URI
      if (ringtone.uri) {
        // Release previous player if exists
        if (playerRef.current) {
          playerRef.current.release();
        }
        
        const player = new AudioPlayer(ringtone.uri);
        playerRef.current = player;
        await player.play();
      } else {
        // For presets, use haptic feedback
        const Haptics = require('expo-haptics');
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (err) {
      console.error('Error playing sound:', err);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.primary }]}>{t('ringtone')}</Text>
        <LanguageSelector />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Add Custom Ringtone Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.primary }]}>Add Custom Sound</Text>
          
          <View style={styles.addButtons}>
            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: theme.primary + '15', borderColor: theme.primary + '40' }]}
              onPress={pickAudioFile}
            >
              <Ionicons name="folder-open-outline" size={24} color={theme.primary} />
              <Text style={[styles.addBtnText, { color: theme.primary }]}>From Device</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.addBtn,
                { 
                  backgroundColor: isRecording ? '#EF4444' + '20' : theme.primary + '15',
                  borderColor: isRecording ? '#EF4444' : theme.primary + '40'
                }
              ]}
              onPress={isRecording ? stopRecording : startRecording}
            >
              <Ionicons 
                name={isRecording ? "stop" : "mic-outline"} 
                size={24} 
                color={isRecording ? '#EF4444' : theme.primary} 
              />
              <Text style={[styles.addBtnText, { color: isRecording ? '#EF4444' : theme.primary }]}>
                {isRecording ? 'Stop Recording' : 'Record Sound'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Custom Ringtones */}
        {customRingtones.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.primary }]}>My Sounds</Text>
            {customRingtones.map((ringtone) => (
              <View
                key={ringtone.id}
                style={[styles.ringtoneItem, { backgroundColor: theme.primary + '08', borderColor: theme.primary + '20' }]}
              >
                <View style={styles.ringtoneLeft}>
                  <Ionicons 
                    name={ringtone.type === 'recorded' ? 'mic' : 'musical-note'} 
                    size={20} 
                    color={theme.primary} 
                  />
                  <Text style={[styles.ringtoneName, { color: theme.primary }]}>{ringtone.name}</Text>
                </View>
                <View style={styles.ringtoneActions}>
                  <TouchableOpacity onPress={() => playSound(ringtone)}>
                    <Ionicons name="play-circle" size={28} color={theme.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteCustomRingtone(ringtone.id)}>
                    <Ionicons name="trash-outline" size={20} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Built-in Ringtones */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.primary }]}>Built-in Sounds</Text>
          {ringtones.map((ringtone) => (
            <TouchableOpacity
              key={ringtone.id}
              style={[
                styles.ringtoneItem,
                { backgroundColor: theme.primary + '08', borderColor: theme.primary + '20' },
                selectedRingtone.id === ringtone.id && { backgroundColor: theme.primary + '20', borderColor: theme.primary }
              ]}
              onPress={() => {
                setSelectedRingtone(ringtone);
                playSound(ringtone);
              }}
            >
              <View style={styles.ringtoneLeft}>
                <Ionicons 
                  name={selectedRingtone.id === ringtone.id ? "radio-button-on" : "radio-button-off"} 
                  size={20} 
                  color={theme.primary} 
                />
                <Text style={[styles.ringtoneName, { color: theme.primary }]}>{ringtone.name}</Text>
              </View>
              <TouchableOpacity onPress={() => playSound(ringtone)}>
                <Ionicons name="play-circle" size={28} color={theme.primary + '80'} />
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>

        {/* Royalty-Free Sounds */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.primary }]}>Free Sound Library</Text>
          <Text style={[styles.sectionSubtitle, { color: theme.primary + '60' }]}>
            Royalty-free sounds - free to use
          </Text>
          {royaltyFreeSounds.map((sound) => (
            <TouchableOpacity
              key={sound.id}
              style={[styles.ringtoneItem, { backgroundColor: theme.primary + '08', borderColor: theme.primary + '20' }]}
              onPress={() => {
                addCustomRingtone({
                  name: sound.name,
                  uri: '',
                  type: 'preset'
                });
                Alert.alert('Added', `${sound.name} added to your sounds`);
              }}
            >
              <View style={styles.ringtoneLeft}>
                <Ionicons name="cloud-download-outline" size={20} color={theme.primary} />
                <Text style={[styles.ringtoneName, { color: theme.primary }]}>{sound.name}</Text>
              </View>
              <Ionicons name="add-circle-outline" size={24} color={theme.primary + '80'} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  sectionSubtitle: {
    fontSize: 12,
    marginTop: -8,
    marginBottom: 12,
  },
  addButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  addBtn: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  addBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  ringtoneItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  ringtoneLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  ringtoneName: {
    fontSize: 15,
    fontWeight: '500',
  },
  ringtoneActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bottomPadding: {
    height: 40,
  },
});
