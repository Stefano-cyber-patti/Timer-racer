import React, { useState, useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, FlatList, TextInput, Vibration, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../src/store/appStore';
import { useWorkoutStore } from '../src/store/workoutStore';
import { worldDishes, cookingCategories, CookingItem } from '../src/data/cookingTimes';
import { playRingtone } from '../src/utils/soundPlayer';

export default function CookingScreen() {
  const router = useRouter();
  const { theme, t, language, soundEnabled, selectedRingtone } = useAppStore();
  const { alertSettings } = useWorkoutStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedItem, setSelectedItem] = useState<CookingItem | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [alertTriggered, setAlertTriggered] = useState(false);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const filteredDishes = worldDishes.filter(dish => {
    const matchesSearch = (language === 'it' ? dish.nameIt : dish.name)
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || dish.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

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
    Vibration.vibrate([0, 500, 200, 500, 200, 500]);
  }, [soundEnabled, selectedRingtone]);

  const startTimer = (item: CookingItem) => {
    setSelectedItem(item);
    setTimeRemaining(item.time);
    setIsRunning(true);
    setAlertTriggered(false);
    
    intervalRef.current = setInterval(() => {
      setTimeRemaining(prev => {
        const newTime = prev - 1;
        
        // Check for pre-alert
        if (alertSettings.enabled && newTime === alertSettings.alertTime && !alertTriggered) {
          triggerAlert();
          setAlertTriggered(true);
        }
        
        if (newTime <= 0) {
          stopTimer();
          triggerEndSound();
          return 0;
        }
        return newTime;
      });
    }, 1000);
  };

  const stopTimer = () => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const resetTimer = () => {
    stopTimer();
    setSelectedItem(null);
    setTimeRemaining(0);
    setAlertTriggered(false);
  };

  const pauseResume = () => {
    if (isRunning) {
      stopTimer();
    } else if (selectedItem) {
      setIsRunning(true);
      intervalRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            stopTimer();
            triggerEndSound();
            return 0;
          }
          if (alertSettings.enabled && prev === alertSettings.alertTime + 1) {
            triggerAlert();
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  const getCategoryColor = (catId: string) => {
    return cookingCategories.find(c => c.id === catId)?.color || theme.primary;
  };

  // Active timer view
  if (selectedItem && (isRunning || timeRemaining > 0)) {
    const progress = timeRemaining / selectedItem.time;
    const categoryColor = getCategoryColor(selectedItem.category);
    
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: categoryColor }]}>
        <View style={styles.activeHeader}>
          <TouchableOpacity onPress={resetTimer}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.activeTitle}>
            {language === 'it' ? selectedItem.nameIt : selectedItem.name}
          </Text>
          <View style={{ width: 28 }} />
        </View>

        <View style={styles.activeContent}>
          {/* Icon */}
          <View style={[styles.iconCircle, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
            <Ionicons name={selectedItem.icon as any} size={60} color="#fff" />
          </View>

          {/* Big Timer */}
          <Text style={styles.bigTimer}>{formatTime(timeRemaining)}</Text>

          {/* Progress Ring */}
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { width: `${progress * 100}%`, backgroundColor: 'rgba(255,255,255,0.3)' }]} />
          </View>

          {/* Tips */}
          {(selectedItem.tips || selectedItem.tipsIt) && (
            <View style={styles.tipsBox}>
              <Ionicons name="bulb-outline" size={18} color="rgba(255,255,255,0.8)" />
              <Text style={styles.tipsText}>
                {language === 'it' ? selectedItem.tipsIt : selectedItem.tips}
              </Text>
            </View>
          )}
        </View>

        {/* Controls */}
        <View style={styles.activeControls}>
          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: 'rgba(255,255,255,0.2)' }]}
            onPress={resetTimer}
          >
            <Ionicons name="stop" size={28} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.controlBtn, styles.mainControlBtn, { backgroundColor: '#fff' }]}
            onPress={pauseResume}
          >
            <Ionicons name={isRunning ? "pause" : "play"} size={36} color={categoryColor} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: 'rgba(255,255,255,0.2)' }]}
            onPress={() => setTimeRemaining(prev => Math.max(0, prev + 60))}
          >
            <Ionicons name="add" size={28} color="#fff" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // List view
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.primary} />
        </TouchableOpacity>
        <View style={styles.headerTitle}>
          <Ionicons name="restaurant" size={22} color="#F97316" />
          <Text style={[styles.title, { color: theme.primary }]}>To Cook</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      {/* Search */}
      <View style={[styles.searchContainer, { backgroundColor: theme.primary + '10', borderColor: theme.primary + '30' }]}>
        <Ionicons name="search" size={20} color={theme.primary + '60'} />
        <TextInput
          style={[styles.searchInput, { color: theme.primary }]}
          placeholder={language === 'it' ? 'Cerca piatto o ingrediente...' : 'Search dish or ingredient...'}
          placeholderTextColor={theme.primary + '50'}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={theme.primary + '60'} />
          </TouchableOpacity>
        )}
      </View>

      {/* Categories */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
        {cookingCategories.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[
              styles.categoryChip,
              { 
                backgroundColor: selectedCategory === cat.id ? cat.color : theme.primary + '10',
                borderColor: selectedCategory === cat.id ? cat.color : theme.primary + '30'
              }
            ]}
            onPress={() => setSelectedCategory(cat.id)}
          >
            <Ionicons 
              name={cat.icon as any} 
              size={16} 
              color={selectedCategory === cat.id ? '#fff' : theme.primary} 
            />
            <Text style={[
              styles.categoryText,
              { color: selectedCategory === cat.id ? '#fff' : theme.primary }
            ]}>
              {language === 'it' ? cat.nameIt : cat.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Dishes List */}
      <FlatList
        data={filteredDishes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="search" size={48} color={theme.primary + '30'} />
            <Text style={[styles.emptyText, { color: theme.primary + '60' }]}>
              {language === 'it' ? 'Nessun risultato' : 'No results found'}
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const catColor = getCategoryColor(item.category);
          return (
            <TouchableOpacity
              style={[styles.dishCard, { backgroundColor: catColor + '15', borderColor: catColor + '40' }]}
              onPress={() => startTimer(item)}
            >
              <View style={[styles.dishIcon, { backgroundColor: catColor + '25' }]}>
                <Ionicons name={item.icon as any} size={24} color={catColor} />
              </View>
              <View style={styles.dishInfo}>
                <Text style={[styles.dishName, { color: theme.primary }]}>
                  {language === 'it' ? item.nameIt : item.name}
                </Text>
                {(item.tips || item.tipsIt) && (
                  <Text style={[styles.dishTip, { color: theme.primary + '60' }]} numberOfLines={1}>
                    {language === 'it' ? item.tipsIt : item.tips}
                  </Text>
                )}
              </View>
              <View style={styles.dishTime}>
                <Text style={[styles.timeText, { color: catColor }]}>{formatTime(item.time)}</Text>
                <TouchableOpacity
                  style={[styles.playBtn, { backgroundColor: catColor }]}
                  onPress={() => startTimer(item)}
                >
                  <Ionicons name="play" size={18} color="#fff" />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        }}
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
  headerTitle: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  categoriesScroll: {
    paddingHorizontal: 16,
    marginBottom: 8,
    maxHeight: 50,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
    gap: 6,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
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
    marginTop: 12,
  },
  dishCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  dishIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dishInfo: {
    flex: 1,
  },
  dishName: {
    fontSize: 15,
    fontWeight: '600',
  },
  dishTip: {
    fontSize: 12,
    marginTop: 2,
  },
  dishTime: {
    alignItems: 'flex-end',
    gap: 6,
  },
  timeText: {
    fontSize: 14,
    fontWeight: 'bold',
    fontVariant: ['tabular-nums'],
  },
  playBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Active timer styles
  activeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 20,
  },
  activeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  activeContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },
  bigTimer: {
    color: '#fff',
    fontSize: 80,
    fontWeight: 'bold',
    fontVariant: ['tabular-nums'],
  },
  progressContainer: {
    width: '80%',
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 3,
    marginTop: 30,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 3,
  },
  tipsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 30,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20,
    gap: 8,
  },
  tipsText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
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
