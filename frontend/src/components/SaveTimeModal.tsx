import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, TextInput, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAudioRecorder, RecordingPresets, AudioPlayer, setAudioModeAsync } from 'expo-audio';
import { useAppStore } from '../store/appStore';
import { useWorkoutStore, SavedTime } from '../store/workoutStore';

interface SaveTimeModalProps {
  visible: boolean;
  onClose: () => void;
  time: number;
  formattedTime: string;
  timerType: 'standard' | 'runner' | 'workout';
  laps?: { lap: number; time: number; formattedTime: string }[];
}

export const SaveTimeModal: React.FC<SaveTimeModalProps> = ({
  visible,
  onClose,
  time,
  formattedTime,
  timerType,
  laps
}) => {
  const { theme, t } = useAppStore();
  const { addSavedTime } = useWorkoutStore();
  const [note, setNote] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [voiceNoteUri, setVoiceNoteUri] = useState<string | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const playerRef = useRef<AudioPlayer | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingDuration(d => d + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  // Cleanup player on unmount
  useEffect(() => {
    return () => {
      if (playerRef.current) {
        playerRef.current.release();
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      // Request permission via expo-audio
      const { granted } = await audioRecorder.requestPermission();
      if (!granted) {
        Alert.alert('Permission needed', 'Please grant microphone permission to record voice notes');
        return;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
      setIsRecording(true);
      setRecordingDuration(0);
    } catch (err) {
      console.error('Failed to start recording', err);
      Alert.alert('Error', 'Failed to start recording');
    }
  };

  const stopRecording = async () => {
    if (!audioRecorder.isRecording) return;

    setIsRecording(false);
    await audioRecorder.stop();
    const uri = audioRecorder.uri;
    setVoiceNoteUri(uri || null);
  };

  const deleteVoiceNote = () => {
    setVoiceNoteUri(null);
    setRecordingDuration(0);
  };

  const playVoiceNote = async () => {
    if (!voiceNoteUri) return;
    try {
      // Release previous player if exists
      if (playerRef.current) {
        playerRef.current.release();
      }
      
      const player = new AudioPlayer(voiceNoteUri);
      playerRef.current = player;
      await player.play();
    } catch (err) {
      console.error('Failed to play recording', err);
    }
  };

  const handleSave = () => {
    addSavedTime({
      time,
      formattedTime,
      timerType,
      date: Date.now(),
      note: note.trim() || undefined,
      voiceNoteUri: voiceNoteUri || undefined,
      laps
    });
    
    // Reset and close
    setNote('');
    setVoiceNoteUri(null);
    setRecordingDuration(0);
    onClose();
    Alert.alert('Saved!', 'Your time has been saved successfully');
  };

  const formatRecordingTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <View style={[styles.content, { backgroundColor: theme.background }]} onStartShouldSetResponder={() => true}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.primary }]}>Save Time</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={theme.primary} />
            </TouchableOpacity>
          </View>

          {/* Time Display */}
          <View style={[styles.timeBox, { borderColor: theme.primary }]}>
            <Ionicons name="time-outline" size={24} color={theme.primary} />
            <Text style={[styles.timeText, { color: theme.primary }]}>{formattedTime}</Text>
          </View>

          {/* Laps if any */}
          {laps && laps.length > 0 && (
            <View style={[styles.lapsBox, { backgroundColor: theme.primary + '10' }]}>
              <Text style={[styles.lapsTitle, { color: theme.primary }]}>Laps ({laps.length})</Text>
              {laps.slice(0, 5).map((lap) => (
                <View key={lap.lap} style={styles.lapRow}>
                  <Text style={[styles.lapText, { color: theme.primary + '80' }]}>Lap {lap.lap}</Text>
                  <Text style={[styles.lapTime, { color: theme.primary }]}>{lap.formattedTime}</Text>
                </View>
              ))}
              {laps.length > 5 && (
                <Text style={[styles.moreLaps, { color: theme.primary + '60' }]}>+{laps.length - 5} more</Text>
              )}
            </View>
          )}

          {/* Written Note */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: theme.primary }]}>Note (optional)</Text>
            <TextInput
              style={[styles.noteInput, { color: theme.primary, borderColor: theme.primary + '40' }]}
              value={note}
              onChangeText={setNote}
              placeholder="Add a note about this time..."
              placeholderTextColor={theme.primary + '50'}
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Voice Note */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: theme.primary }]}>Voice Note (optional)</Text>
            
            {voiceNoteUri ? (
              <View style={[styles.voiceNoteBox, { backgroundColor: theme.primary + '10', borderColor: theme.primary + '30' }]}>
                <TouchableOpacity onPress={playVoiceNote} style={styles.playBtn}>
                  <Ionicons name="play-circle" size={40} color={theme.primary} />
                </TouchableOpacity>
                <View style={styles.voiceInfo}>
                  <Text style={[styles.voiceText, { color: theme.primary }]}>Voice Note</Text>
                  <Text style={[styles.voiceDuration, { color: theme.primary + '60' }]}>
                    {formatRecordingTime(recordingDuration)}
                  </Text>
                </View>
                <TouchableOpacity onPress={deleteVoiceNote}>
                  <Ionicons name="trash-outline" size={22} color="#EF4444" />
                </TouchableOpacity>
              </View>
            ) : isRecording ? (
              <View style={[styles.recordingBox, { backgroundColor: '#EF4444' + '20', borderColor: '#EF4444' }]}>
                <View style={styles.recordingIndicator}>
                  <View style={[styles.recordingDot, { backgroundColor: '#EF4444' }]} />
                  <Text style={[styles.recordingText, { color: '#EF4444' }]}>Recording...</Text>
                </View>
                <Text style={[styles.recordingTime, { color: '#EF4444' }]}>
                  {formatRecordingTime(recordingDuration)}
                </Text>
                <TouchableOpacity
                  style={[styles.stopBtn, { backgroundColor: '#EF4444' }]}
                  onPress={stopRecording}
                >
                  <Ionicons name="stop" size={20} color="#fff" />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.recordBtn, { borderColor: theme.primary + '40' }]}
                onPress={startRecording}
              >
                <Ionicons name="mic-outline" size={24} color={theme.primary} />
                <Text style={[styles.recordBtnText, { color: theme.primary }]}>Record Voice Note</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Save Button */}
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: theme.primary }]}
            onPress={handleSave}
          >
            <Ionicons name="bookmark" size={20} color={theme.background} />
            <Text style={[styles.saveBtnText, { color: theme.background }]}>Save Time</Text>
          </TouchableOpacity>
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
    maxHeight: '80%',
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
  timeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderWidth: 2,
    borderRadius: 12,
    marginBottom: 16,
    gap: 10,
  },
  timeText: {
    fontSize: 28,
    fontWeight: 'bold',
    fontVariant: ['tabular-nums'],
  },
  lapsBox: {
    padding: 14,
    borderRadius: 12,
    marginBottom: 16,
  },
  lapsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  lapRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  lapText: {
    fontSize: 13,
  },
  lapTime: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  moreLaps: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  section: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  noteInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  voiceNoteBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  playBtn: {
    padding: 4,
  },
  voiceInfo: {
    flex: 1,
  },
  voiceText: {
    fontSize: 15,
    fontWeight: '500',
  },
  voiceDuration: {
    fontSize: 13,
  },
  recordingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  recordingText: {
    fontSize: 15,
    fontWeight: '500',
  },
  recordingTime: {
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 12,
    fontVariant: ['tabular-nums'],
  },
  stopBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    gap: 8,
  },
  recordBtnText: {
    fontSize: 15,
    fontWeight: '500',
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  saveBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
