import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Dimensions
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAppStore } from '../src/store/appStore';

const { width } = Dimensions.get('window');

interface DailyStats {
  date: string;
  totalTime: number; // in seconds
  sessions: number;
  workouts: number;
  cooking: number;
}

interface WeeklyData {
  week: string;
  days: DailyStats[];
  totalTime: number;
  totalSessions: number;
}

const STATS_KEY = 'timer_run_weekly_stats';

// Generate mock data for demonstration
const generateMockData = (): WeeklyData => {
  const days: DailyStats[] = [];
  const today = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    days.push({
      date: date.toISOString().split('T')[0],
      totalTime: Math.floor(Math.random() * 3600) + 600, // 10 min to 1 hour
      sessions: Math.floor(Math.random() * 5) + 1,
      workouts: Math.floor(Math.random() * 3),
      cooking: Math.floor(Math.random() * 4)
    });
  }
  
  return {
    week: `${days[0].date} - ${days[6].date}`,
    days,
    totalTime: days.reduce((acc, d) => acc + d.totalTime, 0),
    totalSessions: days.reduce((acc, d) => acc + d.sessions, 0)
  };
};

export default function WeeklyStatsScreen() {
  const router = useRouter();
  const { theme, language } = useAppStore();
  const [weeklyData, setWeeklyData] = useState<WeeklyData | null>(null);
  const [selectedDay, setSelectedDay] = useState<DailyStats | null>(null);

  const t = useMemo(() => ({
    title: language === 'it' ? 'Statistiche Settimanali' : 'Weekly Stats',
    thisWeek: language === 'it' ? 'Questa Settimana' : 'This Week',
    totalTime: language === 'it' ? 'Tempo Totale' : 'Total Time',
    sessions: language === 'it' ? 'Sessioni' : 'Sessions',
    workouts: language === 'it' ? 'Allenamenti' : 'Workouts',
    cooking: language === 'it' ? 'Cotture' : 'Cooking',
    dailyAverage: language === 'it' ? 'Media Giornaliera' : 'Daily Average',
    noData: language === 'it' ? 'Nessun dato disponibile' : 'No data available',
    startTracking: language === 'it' ? 'Inizia ad usare i timer!' : 'Start using timers!',
    bestDay: language === 'it' ? 'Miglior Giorno' : 'Best Day',
    streak: language === 'it' ? 'Serie Attiva' : 'Active Streak',
    days: language === 'it' ? 'giorni' : 'days',
    hours: language === 'it' ? 'ore' : 'hours',
    minutes: language === 'it' ? 'min' : 'min',
  }), [language]);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const saved = await AsyncStorage.getItem(STATS_KEY);
      if (saved) {
        setWeeklyData(JSON.parse(saved));
      } else {
        // Generate mock data for demo
        const mockData = generateMockData();
        setWeeklyData(mockData);
        await AsyncStorage.setItem(STATS_KEY, JSON.stringify(mockData));
      }
    } catch (e) {
      console.error('Failed to load stats:', e);
      setWeeklyData(generateMockData());
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const formatShortTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    return `${mins}`;
  };

  const getDayName = (dateStr: string) => {
    const date = new Date(dateStr);
    const dayNames = language === 'it' 
      ? ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab']
      : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return dayNames[date.getDay()];
  };

  const maxTime = useMemo(() => {
    if (!weeklyData) return 3600;
    return Math.max(...weeklyData.days.map(d => d.totalTime), 3600);
  }, [weeklyData]);

  const bestDay = useMemo(() => {
    if (!weeklyData) return null;
    return weeklyData.days.reduce((best, day) => 
      day.totalTime > best.totalTime ? day : best
    , weeklyData.days[0]);
  }, [weeklyData]);

  const streak = useMemo(() => {
    if (!weeklyData) return 0;
    let count = 0;
    for (let i = weeklyData.days.length - 1; i >= 0; i--) {
      if (weeklyData.days[i].sessions > 0) {
        count++;
      } else {
        break;
      }
    }
    return count;
  }, [weeklyData]);

  if (!weeklyData) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: theme.primary }]}>{t.noData}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={theme.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.primary }]}>{t.title}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Summary Cards */}
        <View style={styles.summaryContainer}>
          <View style={[styles.summaryCard, { backgroundColor: '#3B82F620', borderColor: '#3B82F6' }]}>
            <Ionicons name="time-outline" size={28} color="#3B82F6" />
            <Text style={[styles.summaryValue, { color: '#3B82F6' }]}>
              {formatTime(weeklyData.totalTime)}
            </Text>
            <Text style={[styles.summaryLabel, { color: '#3B82F680' }]}>{t.totalTime}</Text>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: '#10B98120', borderColor: '#10B981' }]}>
            <Ionicons name="fitness-outline" size={28} color="#10B981" />
            <Text style={[styles.summaryValue, { color: '#10B981' }]}>
              {weeklyData.totalSessions}
            </Text>
            <Text style={[styles.summaryLabel, { color: '#10B98180' }]}>{t.sessions}</Text>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: '#F59E0B20', borderColor: '#F59E0B' }]}>
            <Ionicons name="flame-outline" size={28} color="#F59E0B" />
            <Text style={[styles.summaryValue, { color: '#F59E0B' }]}>
              {streak}
            </Text>
            <Text style={[styles.summaryLabel, { color: '#F59E0B80' }]}>{t.streak}</Text>
          </View>
        </View>

        {/* Bar Chart */}
        <View style={[styles.chartContainer, { backgroundColor: theme.primary + '08' }]}>
          <Text style={[styles.chartTitle, { color: theme.primary }]}>{t.thisWeek}</Text>
          
          <View style={styles.chartBars}>
            {weeklyData.days.map((day, index) => {
              const barHeight = (day.totalTime / maxTime) * 150;
              const isSelected = selectedDay?.date === day.date;
              const isToday = day.date === new Date().toISOString().split('T')[0];
              
              return (
                <TouchableOpacity
                  key={day.date}
                  style={styles.barContainer}
                  onPress={() => setSelectedDay(isSelected ? null : day)}
                >
                  <Text style={[styles.barValue, { color: theme.primary + '80' }]}>
                    {formatShortTime(day.totalTime)}
                  </Text>
                  <View style={styles.barWrapper}>
                    <View
                      style={[
                        styles.bar,
                        { 
                          height: Math.max(barHeight, 8),
                          backgroundColor: isToday ? '#3B82F6' : 
                                          isSelected ? theme.primary :
                                          day.sessions > 0 ? '#10B981' : theme.primary + '30'
                        }
                      ]}
                    />
                  </View>
                  <Text style={[
                    styles.barLabel, 
                    { 
                      color: isToday ? '#3B82F6' : theme.primary,
                      fontWeight: isToday ? '700' : '500'
                    }
                  ]}>
                    {getDayName(day.date)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Legend */}
          <View style={styles.legendContainer}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#3B82F6' }]} />
              <Text style={[styles.legendText, { color: theme.primary + '60' }]}>
                {language === 'it' ? 'Oggi' : 'Today'}
              </Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#10B981' }]} />
              <Text style={[styles.legendText, { color: theme.primary + '60' }]}>
                {language === 'it' ? 'Attivo' : 'Active'}
              </Text>
            </View>
          </View>
        </View>

        {/* Selected Day Details */}
        {selectedDay && (
          <View style={[styles.dayDetails, { backgroundColor: theme.primary + '10', borderColor: theme.primary + '30' }]}>
            <Text style={[styles.dayDetailsTitle, { color: theme.primary }]}>
              {getDayName(selectedDay.date)} - {new Date(selectedDay.date).toLocaleDateString()}
            </Text>
            <View style={styles.dayDetailsGrid}>
              <View style={styles.dayDetailItem}>
                <Ionicons name="time" size={20} color={theme.primary} />
                <Text style={[styles.dayDetailValue, { color: theme.primary }]}>
                  {formatTime(selectedDay.totalTime)}
                </Text>
                <Text style={[styles.dayDetailLabel, { color: theme.primary + '60' }]}>{t.totalTime}</Text>
              </View>
              <View style={styles.dayDetailItem}>
                <Ionicons name="fitness" size={20} color="#F97316" />
                <Text style={[styles.dayDetailValue, { color: theme.primary }]}>
                  {selectedDay.workouts}
                </Text>
                <Text style={[styles.dayDetailLabel, { color: theme.primary + '60' }]}>{t.workouts}</Text>
              </View>
              <View style={styles.dayDetailItem}>
                <Ionicons name="restaurant" size={20} color="#10B981" />
                <Text style={[styles.dayDetailValue, { color: theme.primary }]}>
                  {selectedDay.cooking}
                </Text>
                <Text style={[styles.dayDetailLabel, { color: theme.primary + '60' }]}>{t.cooking}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Best Day Card */}
        {bestDay && (
          <View style={[styles.bestDayCard, { backgroundColor: '#FFD70015', borderColor: '#FFD700' }]}>
            <View style={styles.bestDayHeader}>
              <Text style={styles.trophyEmoji}>🏆</Text>
              <Text style={[styles.bestDayTitle, { color: '#B8860B' }]}>{t.bestDay}</Text>
            </View>
            <Text style={[styles.bestDayValue, { color: '#B8860B' }]}>
              {getDayName(bestDay.date)} - {formatTime(bestDay.totalTime)}
            </Text>
            <Text style={[styles.bestDaySessions, { color: '#B8860B80' }]}>
              {bestDay.sessions} {t.sessions.toLowerCase()}
            </Text>
          </View>
        )}

        {/* Daily Average */}
        <View style={[styles.averageCard, { backgroundColor: theme.primary + '08' }]}>
          <Text style={[styles.averageTitle, { color: theme.primary }]}>{t.dailyAverage}</Text>
          <Text style={[styles.averageValue, { color: theme.primary }]}>
            {formatTime(Math.floor(weeklyData.totalTime / 7))}
          </Text>
          <Text style={[styles.averageSessions, { color: theme.primary + '60' }]}>
            {(weeklyData.totalSessions / 7).toFixed(1)} {t.sessions.toLowerCase()}/{language === 'it' ? 'giorno' : 'day'}
          </Text>
        </View>

        <View style={{ height: 100 }} />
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  summaryContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 8,
  },
  summaryLabel: {
    fontSize: 11,
    marginTop: 4,
  },
  chartContainer: {
    marginHorizontal: 16,
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
  },
  chartBars: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 200,
  },
  barContainer: {
    alignItems: 'center',
    flex: 1,
  },
  barValue: {
    fontSize: 10,
    marginBottom: 4,
  },
  barWrapper: {
    height: 150,
    justifyContent: 'flex-end',
    width: '100%',
    alignItems: 'center',
  },
  bar: {
    width: '60%',
    borderRadius: 6,
    minHeight: 8,
  },
  barLabel: {
    fontSize: 12,
    marginTop: 8,
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginTop: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
  },
  dayDetails: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  dayDetailsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  dayDetailsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  dayDetailItem: {
    alignItems: 'center',
  },
  dayDetailValue: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 4,
  },
  dayDetailLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  bestDayCard: {
    marginHorizontal: 16,
    padding: 20,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    marginBottom: 16,
  },
  bestDayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  trophyEmoji: {
    fontSize: 24,
  },
  bestDayTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  bestDayValue: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 8,
  },
  bestDaySessions: {
    fontSize: 13,
    marginTop: 4,
  },
  averageCard: {
    marginHorizontal: 16,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  averageTitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  averageValue: {
    fontSize: 32,
    fontWeight: '700',
    marginTop: 8,
  },
  averageSessions: {
    fontSize: 13,
    marginTop: 4,
  },
});
