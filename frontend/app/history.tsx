import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, FlatList, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AudioPlayer } from 'expo-audio';
import { useAppStore } from '../src/store/appStore';
import { useWorkoutStore, SavedTime } from '../src/store/workoutStore';
import { LanguageSelector } from '../src/components/LanguageSelector';
import { exportToCSV, exportToPDF, exportToText } from '../src/utils/exportUtils';
import * as Sharing from 'expo-sharing';

export default function HistoryScreen() {
  const router = useRouter();
  const { theme, t, language } = useAppStore();
  const { savedTimes, deleteSavedTime, loadWorkoutData } = useWorkoutStore();
  const [selectedTime, setSelectedTime] = useState<SavedTime | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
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

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString(language === 'it' ? 'it-IT' : undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const playVoiceNote = async (uri: string) => {
    try {
      // Release previous player if exists
      if (playerRef.current) {
        playerRef.current.release();
      }
      
      const player = new AudioPlayer(uri);
      playerRef.current = player;
      await player.play();
    } catch (err) {
      console.error('Failed to play recording', err);
    }
  };

  const getTimerTypeIcon = (type: string) => {
    switch (type) {
      case 'standard': return 'time-outline';
      case 'runner': return 'fitness-outline';
      case 'workout': return 'barbell-outline';
      default: return 'timer-outline';
    }
  };

  const getTimerTypeColor = (type: string) => {
    switch (type) {
      case 'standard': return '#3B82F6';
      case 'runner': return '#10B981';
      case 'workout': return '#F97316';
      default: return theme.primary;
    }
  };

  const handleExportCSV = async () => {
    setShowExportMenu(false);
    setIsExporting(true);
    const success = await exportToCSV(savedTimes);
    setIsExporting(false);
    if (!success) {
      Alert.alert(
        language === 'it' ? 'Errore' : 'Error',
        language === 'it' ? 'Impossibile esportare i dati' : 'Failed to export data'
      );
    }
  };

  const handleExportPDF = async () => {
    setShowExportMenu(false);
    setIsExporting(true);
    const success = await exportToPDF(savedTimes);
    setIsExporting(false);
    if (!success) {
      Alert.alert(
        language === 'it' ? 'Errore' : 'Error',
        language === 'it' ? 'Impossibile esportare i dati' : 'Failed to export data'
      );
    }
  };

  const handleShareText = async () => {
    setShowExportMenu(false);
    const textContent = exportToText(savedTimes);
    if (await Sharing.isAvailableAsync()) {
      // For simple text sharing, we can use clipboard or a simple alert
      Alert.alert(
        language === 'it' ? 'Esporta' : 'Export',
        language === 'it' ? 'Contenuto copiato!' : 'Content ready!',
        [{ text: 'OK' }]
      );
    }
  };

  const handleDeleteTime = (id: string) => {
    Alert.alert(
      language === 'it' ? 'Elimina Tempo' : 'Delete Time',
      language === 'it' ? 'Vuoi eliminare questo tempo?' : 'Do you want to delete this time?',
      [
        { text: language === 'it' ? 'Annulla' : 'Cancel', style: 'cancel' },
        { text: language === 'it' ? 'Elimina' : 'Delete', style: 'destructive', onPress: () => deleteSavedTime(id) }
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.primary }]}>{t('history')}</Text>
        <View style={styles.headerRight}>
          {savedTimes.length > 0 && (
            <TouchableOpacity
              style={[styles.exportBtn, { borderColor: theme.primary + '50' }]}
              onPress={() => setShowExportMenu(!showExportMenu)}
            >
              <Ionicons name="share-outline" size={18} color={theme.primary} />
            </TouchableOpacity>
          )}
          <LanguageSelector />
        </View>
      </View>

      {/* Export Menu */}
      {showExportMenu && (
        <View style={[styles.exportMenu, { backgroundColor: theme.background, borderColor: theme.primary + '30' }]}>
          <TouchableOpacity style={styles.exportMenuItem} onPress={handleExportCSV}>
            <Ionicons name="document-text-outline" size={20} color={theme.primary} />
            <Text style={[styles.exportMenuText, { color: theme.primary }]}>
              {language === 'it' ? 'Esporta CSV' : 'Export CSV'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.exportMenuItem} onPress={handleExportPDF}>
            <Ionicons name="document-outline" size={20} color={theme.primary} />
            <Text style={[styles.exportMenuText, { color: theme.primary }]}>
              {language === 'it' ? 'Esporta PDF' : 'Export PDF'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.exportMenuItem} onPress={() => setShowExportMenu(false)}>
            <Ionicons name="close" size={20} color={theme.primary + '60'} />
            <Text style={[styles.exportMenuText, { color: theme.primary + '60' }]}>
              {language === 'it' ? 'Annulla' : 'Cancel'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Stats Summary */}
      {savedTimes.length > 0 && (
        <View style={[styles.statsBar, { backgroundColor: theme.primary + '10' }]}>
          <View style={styles.statItem}>
            <Ionicons name="time-outline" size={16} color={theme.primary} />
            <Text style={[styles.statText, { color: theme.primary }]}>{savedTimes.length} {language === 'it' ? 'tempi' : 'times'}</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="fitness-outline" size={16} color="#10B981" />
            <Text style={[styles.statText, { color: theme.primary }]}>
              {savedTimes.filter(t => t.timerType === 'runner').length} runner
            </Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="barbell-outline" size={16} color="#F97316" />
            <Text style={[styles.statText, { color: theme.primary }]}>
              {savedTimes.filter(t => t.timerType === 'workout').length} workout
            </Text>
          </View>
        </View>
      )}

      {/* Loading */}
      {isExporting && (
        <View style={[styles.loadingOverlay, { backgroundColor: theme.background + 'E0' }]}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={[styles.loadingText, { color: theme.primary }]}>
            {language === 'it' ? 'Esportando...' : 'Exporting...'}
          </Text>
        </View>
      )}

      {/* Times list */}
      <FlatList
        data={savedTimes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="time-outline" size={48} color={theme.primary + '40'} />
            <Text style={[styles.emptyText, { color: theme.primary + '60' }]}>
              {language === 'it' ? 'Nessun tempo salvato' : 'No saved times yet'}
            </Text>
            <Text style={[styles.emptySubtext, { color: theme.primary + '40' }]}>
              {language === 'it' ? 'Inizia a cronometrare e salva i tuoi record' : 'Start timing and save your records'}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.timeCard, { backgroundColor: theme.primary + '08', borderColor: theme.primary + '20' }]}
            onPress={() => setSelectedTime(selectedTime?.id === item.id ? null : item)}
          >
            <View style={styles.cardHeader}>
              <View style={[styles.typeIcon, { backgroundColor: getTimerTypeColor(item.timerType) + '20' }]}>
                <Ionicons name={getTimerTypeIcon(item.timerType) as any} size={20} color={getTimerTypeColor(item.timerType)} />
              </View>
              <View style={styles.cardHeaderText}>
                <Text style={[styles.timeText, { color: theme.primary }]}>{item.formattedTime}</Text>
                <Text style={[styles.dateText, { color: theme.primary + '60' }]}>{formatDate(item.date)}</Text>
              </View>
              <View style={styles.cardActions}>
                {item.note && <Ionicons name="document-text" size={14} color={theme.primary + '40'} style={{ marginRight: 6 }} />}
                {item.voiceNoteUri && <Ionicons name="mic" size={14} color={theme.primary + '40'} style={{ marginRight: 6 }} />}
                {item.laps && item.laps.length > 0 && <Ionicons name="flag" size={14} color={theme.primary + '40'} style={{ marginRight: 6 }} />}
                <TouchableOpacity onPress={() => handleDeleteTime(item.id)}>
                  <Ionicons name="trash-outline" size={18} color={theme.primary + '50'} />
                </TouchableOpacity>
              </View>
            </View>

            {selectedTime?.id === item.id && (
              <View style={styles.cardDetails}>
                {/* Note */}
                {item.note && (
                  <View style={[styles.noteBox, { backgroundColor: theme.primary + '10' }]}>
                    <Ionicons name="document-text-outline" size={16} color={theme.primary + '70'} />
                    <Text style={[styles.noteText, { color: theme.primary + '80' }]}>{item.note}</Text>
                  </View>
                )}

                {/* Voice Note */}
                {item.voiceNoteUri && (
                  <TouchableOpacity
                    style={[styles.voiceNoteBtn, { backgroundColor: theme.primary + '15', borderColor: theme.primary + '30' }]}
                    onPress={() => playVoiceNote(item.voiceNoteUri!)}
                  >
                    <Ionicons name="play-circle" size={24} color={theme.primary} />
                    <Text style={[styles.voiceNoteText, { color: theme.primary }]}>
                      {language === 'it' ? 'Riproduci Nota Vocale' : 'Play Voice Note'}
                    </Text>
                  </TouchableOpacity>
                )}

                {/* Laps */}
                {item.laps && item.laps.length > 0 && (
                  <View style={styles.lapsSection}>
                    <Text style={[styles.lapsTitle, { color: theme.primary + '80' }]}>
                      Laps ({item.laps.length})
                    </Text>
                    {item.laps.map((lap) => (
                      <View key={lap.lap} style={styles.lapRow}>
                        <Text style={[styles.lapLabel, { color: theme.primary + '60' }]}>Lap {lap.lap}</Text>
                        <Text style={[styles.lapTime, { color: theme.primary }]}>{lap.formattedTime}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            )}
          </TouchableOpacity>
        )}
      />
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  exportBtn: {
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  exportMenu: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  exportMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  exportMenuText: {
    fontSize: 15,
    fontWeight: '500',
  },
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 13,
    fontWeight: '500',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '500',
  },
  listContent: {
    padding: 16,
    paddingTop: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 13,
    marginTop: 4,
    textAlign: 'center',
  },
  timeCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeaderText: {
    flex: 1,
    marginLeft: 12,
  },
  timeText: {
    fontSize: 20,
    fontWeight: 'bold',
    fontVariant: ['tabular-nums'],
  },
  dateText: {
    fontSize: 12,
    marginTop: 2,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardDetails: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    borderRadius: 10,
    gap: 10,
    marginBottom: 12,
  },
  noteText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  voiceNoteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 10,
    marginBottom: 12,
  },
  voiceNoteText: {
    fontSize: 14,
    fontWeight: '500',
  },
  lapsSection: {
    marginTop: 4,
  },
  lapsTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  lapRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  lapLabel: {
    fontSize: 13,
  },
  lapTime: {
    fontSize: 14,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
});
