import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, FlatList, Alert, Vibration } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useAppStore } from '../src/store/appStore';
import { useWorkoutStore, WorkoutSet, TimerItem, workoutTemplates } from '../src/store/workoutStore';
import { LanguageSelector } from '../src/components/LanguageSelector';
import { WorkoutSetBuilder } from '../src/components/WorkoutSetBuilder';
import { AlertSettingsModal } from '../src/components/AlertSettingsModal';
import { playRingtone } from '../src/utils/soundPlayer';

export default function WorkoutScreen() {
  const router = useRouter();
  const { theme, t, soundEnabled, selectedRingtone } = useAppStore();
  const { workoutSets, addWorkoutSet, deleteWorkoutSet, loadWorkoutData, alertSettings, keepScreenAwake } = useWorkoutStore();
  
  const [showBuilder, setShowBuilder] = useState(false);
  const [showAlertSettings, setShowAlertSettings] = useState(false);
  const [selectedSet, setSelectedSet] = useState<WorkoutSet | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [currentRound, setCurrentRound] = useState(1);
  const [currentItemIndex, setCurrentItemIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [alertTriggered, setAlertTriggered] = useState(false);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const keepAwakeActive = useRef(false);

  useEffect(() => {
    loadWorkoutData();
  }, []);

  useEffect(() => {
    const activate = async () => {
      if (isRunning && keepScreenAwake) {
        try {
          await activateKeepAwakeAsync();
          keepAwakeActive.current = true;
        } catch (e) {
          // Ignore errors on web
        }
      } else if (keepAwakeActive.current) {
        try {
          deactivateKeepAwake();
          keepAwakeActive.current = false;
        } catch (e) {}
      }
    };
    activate();
    
    return () => {
      if (keepAwakeActive.current) {
        try {
          deactivateKeepAwake();
        } catch (e) {}
      }
    };
  }, [isRunning, keepScreenAwake]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const triggerAlert = useCallback(() => {
    if (alertSettings.sound && soundEnabled) {
      playRingtone(selectedRingtone, true);
    }
    if (alertSettings.vibration) {
      Vibration.vibrate([0, 200, 100, 200]);
    }
  }, [alertSettings, soundEnabled, selectedRingtone]);

  const triggerEndSound = useCallback(() => {
    if (soundEnabled) {
      playRingtone(selectedRingtone, true);
    }
    Vibration.vibrate([0, 500, 200, 500]);
  }, [soundEnabled, selectedRingtone]);

  const startWorkout = (set: WorkoutSet) => {
    setSelectedSet(set);
    setCurrentRound(1);
    setCurrentItemIndex(0);
    setTimeRemaining(set.items[0].duration);
    setIsRunning(true);
    setAlertTriggered(false);
    
    intervalRef.current = setInterval(() => {
      setTimeRemaining(prev => {
        const newTime = prev - 1;
        
        // Check for alert
        if (alertSettings.enabled && newTime === alertSettings.alertTime && !alertTriggered) {
          triggerAlert();
          setAlertTriggered(true);
        }
        
        if (newTime <= 0) {
          triggerEndSound();
          // Move to next item or round
          setCurrentItemIndex(currIndex => {
            setAlertTriggered(false);
            if (currIndex + 1 < set.items.length) {
              setTimeRemaining(set.items[currIndex + 1].duration);
              return currIndex + 1;
            } else {
              // End of round
              setCurrentRound(currRound => {
                if (currRound < set.rounds) {
                  setCurrentItemIndex(0);
                  setTimeRemaining(set.items[0].duration);
                  return currRound + 1;
                } else {
                  // Workout complete
                  stopWorkout();
                  Alert.alert('Workout Complete!', 'Great job!');
                  return currRound;
                }
              });
              return 0;
            }
          });
          return 0;
        }
        return newTime;
      });
    }, 1000);
  };

  const stopWorkout = () => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const pauseWorkout = () => {
    if (isRunning) {
      stopWorkout();
    } else if (selectedSet) {
      setIsRunning(true);
      intervalRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            triggerEndSound();
            // Handle transition
            return prev - 1;
          }
          if (alertSettings.enabled && prev === alertSettings.alertTime + 1) {
            triggerAlert();
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  const resetWorkout = () => {
    stopWorkout();
    setSelectedSet(null);
    setCurrentRound(1);
    setCurrentItemIndex(0);
    setTimeRemaining(0);
  };

  const handleDeleteSet = (id: string) => {
    Alert.alert(
      'Delete Workout',
      'Are you sure you want to delete this workout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteWorkoutSet(id) }
      ]
    );
  };

  const getTotalTime = (set: WorkoutSet) => {
    const singleRound = set.items.reduce((acc, item) => acc + item.duration, 0);
    return singleRound * set.rounds;
  };

  const currentItem = selectedSet?.items[currentItemIndex];

  // Active workout view
  if (selectedSet && (isRunning || timeRemaining > 0)) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: currentItem?.color || theme.background }]}>
        <View style={styles.activeHeader}>
          <TouchableOpacity onPress={resetWorkout}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.activeTitle}>{selectedSet.name}</Text>
          <TouchableOpacity onPress={() => setShowAlertSettings(true)}>
            <Ionicons name="notifications-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.activeContent}>
          {/* Round indicator */}
          <View style={styles.roundIndicator}>
            <Text style={styles.roundText}>Round {currentRound} / {selectedSet.rounds}</Text>
          </View>

          {/* Current item name */}
          <Text style={styles.itemName}>{currentItem?.name}</Text>

          {/* Big timer */}
          <Text style={styles.bigTimer}>{formatTime(timeRemaining)}</Text>

          {/* Progress dots */}
          <View style={styles.progressDots}>
            {selectedSet.items.map((item, index) => (
              <View
                key={item.id}
                style={[
                  styles.dot,
                  { backgroundColor: index === currentItemIndex ? '#fff' : 'rgba(255,255,255,0.3)' }
                ]}
              />
            ))}
          </View>

          {/* Next up */}
          {currentItemIndex + 1 < selectedSet.items.length && (
            <Text style={styles.nextUp}>
              Next: {selectedSet.items[currentItemIndex + 1].name}
            </Text>
          )}
        </View>

        {/* Controls */}
        <View style={styles.activeControls}>
          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: 'rgba(255,255,255,0.2)' }]}
            onPress={resetWorkout}
          >
            <Ionicons name="stop" size={28} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.controlBtn, styles.mainControlBtn, { backgroundColor: '#fff' }]}
            onPress={pauseWorkout}
          >
            <Ionicons name={isRunning ? "pause" : "play"} size={36} color={currentItem?.color || theme.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: 'rgba(255,255,255,0.2)' }]}
            onPress={() => {
              // Skip to next
              if (currentItemIndex + 1 < selectedSet.items.length) {
                setCurrentItemIndex(currentItemIndex + 1);
                setTimeRemaining(selectedSet.items[currentItemIndex + 1].duration);
              }
            }}
          >
            <Ionicons name="play-forward" size={28} color="#fff" />
          </TouchableOpacity>
        </View>

        <AlertSettingsModal visible={showAlertSettings} onClose={() => setShowAlertSettings(false)} />
      </SafeAreaView>
    );
  }

  // Workout list view
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.primary }]}>Workout Sets</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={() => setShowAlertSettings(true)}>
            <Ionicons name="notifications-outline" size={22} color={theme.primary} />
          </TouchableOpacity>
          <LanguageSelector />
        </View>
      </View>

      {/* Create button */}
      <TouchableOpacity
        style={[styles.createBtn, { backgroundColor: theme.primary }]}
        onPress={() => setShowBuilder(true)}
      >
        <Ionicons name="add" size={24} color={theme.background} />
        <Text style={[styles.createBtnText, { color: theme.background }]}>Create Workout</Text>
      </TouchableOpacity>

      {/* Workouts list */}
      <FlatList
        data={workoutSets}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="barbell-outline" size={48} color={theme.primary + '40'} />
            <Text style={[styles.emptyText, { color: theme.primary + '60' }]}>
              No workouts yet
            </Text>
            <Text style={[styles.emptySubtext, { color: theme.primary + '40' }]}>
              Create your first workout set or use a template
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.workoutCard, { backgroundColor: theme.primary + '10', borderColor: theme.primary + '30' }]}
            onPress={() => startWorkout(item)}
          >
            <View style={styles.cardLeft}>
              <View style={[styles.cardIcon, { backgroundColor: theme.primary + '20' }]}>
                <Ionicons name="fitness" size={24} color={theme.primary} />
              </View>
              <View>
                <Text style={[styles.cardTitle, { color: theme.primary }]}>{item.name}</Text>
                <Text style={[styles.cardMeta, { color: theme.primary + '70' }]}>
                  {item.items.length} timers • {item.rounds} rounds • {formatTime(getTotalTime(item))}
                </Text>
              </View>
            </View>
            <View style={styles.cardRight}>
              <TouchableOpacity onPress={() => handleDeleteSet(item.id)}>
                <Ionicons name="trash-outline" size={20} color={theme.primary + '60'} />
              </TouchableOpacity>
              <Ionicons name="play-circle" size={36} color={theme.primary} />
            </View>
          </TouchableOpacity>
        )}
      />

      {/* Templates section */}
      <View style={styles.templatesSection}>
        <Text style={[styles.sectionTitle, { color: theme.primary }]}>Quick Start Templates</Text>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={workoutTemplates}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.templateCard, { backgroundColor: theme.primary + '15', borderColor: theme.primary + '30' }]}
              onPress={() => {
                addWorkoutSet(item.set);
              }}
            >
              <Text style={[styles.templateName, { color: theme.primary }]}>{item.name}</Text>
              <Text style={[styles.templateDesc, { color: theme.primary + '70' }]}>{item.description}</Text>
              <TouchableOpacity
                style={[styles.useTemplateBtn, { borderColor: theme.primary }]}
                onPress={() => addWorkoutSet(item.set)}
              >
                <Ionicons name="add" size={16} color={theme.primary} />
                <Text style={[styles.useTemplateBtnText, { color: theme.primary }]}>Add</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Modals */}
      <WorkoutSetBuilder
        visible={showBuilder}
        onClose={() => setShowBuilder(false)}
        onSave={(set) => addWorkoutSet(set)}
      />
      <AlertSettingsModal visible={showAlertSettings} onClose={() => setShowAlertSettings(false)} />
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
    gap: 12,
  },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  createBtnText: {
    fontSize: 16,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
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
  workoutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  cardMeta: {
    fontSize: 13,
    marginTop: 2,
  },
  cardRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  templatesSection: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  templateCard: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 12,
    minWidth: 160,
  },
  templateName: {
    fontSize: 15,
    fontWeight: '600',
  },
  templateDesc: {
    fontSize: 12,
    marginTop: 4,
    marginBottom: 10,
  },
  useTemplateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    gap: 4,
  },
  useTemplateBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  // Active workout styles
  activeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 50,
  },
  activeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  activeContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundIndicator: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 20,
  },
  roundText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  itemName: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  bigTimer: {
    color: '#fff',
    fontSize: 96,
    fontWeight: 'bold',
    fontVariant: ['tabular-nums'],
  },
  progressDots: {
    flexDirection: 'row',
    marginTop: 30,
    gap: 8,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  nextUp: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
    marginTop: 20,
  },
  activeControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 50,
    gap: 20,
  },
  controlBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainControlBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
});
