import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, TextInput, ActivityIndicator, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useAppStore } from '../src/store/appStore';
import { worldDishes, CookingItem } from '../src/data/cookingTimes';

// Weather condition mapping
const WEATHER_ICONS: Record<string, string> = {
  clear: 'sunny',
  clouds: 'cloudy',
  rain: 'rainy',
  drizzle: 'rainy',
  thunderstorm: 'thunderstorm',
  snow: 'snow',
  mist: 'cloudy',
  fog: 'cloudy',
};

// Season detection
const getSeason = (): 'spring' | 'summer' | 'autumn' | 'winter' => {
  const month = new Date().getMonth();
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  if (month >= 8 && month <= 10) return 'autumn';
  return 'winter';
};

// Meal time detection
const getMealTime = (): 'breakfast' | 'lunch' | 'dinner' | 'snack' => {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 11) return 'breakfast';
  if (hour >= 11 && hour < 15) return 'lunch';
  if (hour >= 18 && hour < 22) return 'dinner';
  return 'snack';
};

interface WeatherData {
  temp: number;
  condition: string;
  icon: string;
  description: string;
  humidity: number;
  wind: number;
  hourly: Array<{ hour: number; temp: number; condition: string; icon: string }>;
  daily: Array<{ day: string; tempMax: number; tempMin: number; condition: string; icon: string }>;
}

interface Activity {
  name: string;
  nameIt: string;
  icon: string;
  indoor: boolean;
  minTime: number; // minutes
}

const ACTIVITIES: Activity[] = [
  { name: 'Quick workout', nameIt: 'Allenamento veloce', icon: 'fitness', indoor: true, minTime: 15 },
  { name: 'Meditation', nameIt: 'Meditazione', icon: 'leaf', indoor: true, minTime: 10 },
  { name: 'Reading', nameIt: 'Lettura', icon: 'book', indoor: true, minTime: 20 },
  { name: 'Cooking', nameIt: 'Cucinare', icon: 'restaurant', indoor: true, minTime: 15 },
  { name: 'Running', nameIt: 'Corsa', icon: 'walk', indoor: false, minTime: 20 },
  { name: 'Walking', nameIt: 'Passeggiata', icon: 'footsteps', indoor: false, minTime: 15 },
  { name: 'Cycling', nameIt: 'Ciclismo', icon: 'bicycle', indoor: false, minTime: 30 },
  { name: 'Yoga', nameIt: 'Yoga', icon: 'body', indoor: true, minTime: 20 },
  { name: 'Stretching', nameIt: 'Stretching', icon: 'body', indoor: true, minTime: 10 },
  { name: 'HIIT', nameIt: 'HIIT', icon: 'barbell', indoor: true, minTime: 15 },
  { name: 'Power nap', nameIt: 'Pisolino', icon: 'bed', indoor: true, minTime: 20 },
  { name: 'Gaming', nameIt: 'Videogiochi', icon: 'game-controller', indoor: true, minTime: 30 },
];

export default function WeatherProScreen() {
  const router = useRouter();
  const { theme, language } = useAppStore();
  
  const [availableTime, setAvailableTime] = useState('30');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [suggestedDishes, setSuggestedDishes] = useState<CookingItem[]>([]);
  const [suggestedActivities, setSuggestedActivities] = useState<Activity[]>([]);

  useEffect(() => {
    fetchWeather();
  }, []);

  useEffect(() => {
    if (weather) {
      generateSuggestions();
    }
  }, [availableTime, weather]);

  const fetchWeather = async () => {
    setLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationError(language === 'it' ? 'Permesso posizione negato' : 'Location permission denied');
        // Use mock data
        setWeather(getMockWeather());
        setLoading(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      // In production, use a real weather API like OpenWeatherMap
      // For now, generate realistic mock data based on season
      const weatherData = getMockWeather();
      setWeather(weatherData);
    } catch (error) {
      console.error('Weather fetch error:', error);
      setWeather(getMockWeather());
    }
    setLoading(false);
  };

  const getMockWeather = (): WeatherData => {
    const season = getSeason();
    const hour = new Date().getHours();
    
    let baseTemp = 20;
    let condition = 'clear';
    
    switch (season) {
      case 'summer': baseTemp = 28; condition = hour > 12 ? 'clouds' : 'clear'; break;
      case 'winter': baseTemp = 8; condition = 'clouds'; break;
      case 'spring': baseTemp = 18; condition = 'clouds'; break;
      case 'autumn': baseTemp = 15; condition = 'rain'; break;
    }

    const hourly = Array.from({ length: 24 }, (_, i) => ({
      hour: (hour + i) % 24,
      temp: baseTemp + Math.round((Math.random() - 0.5) * 6),
      condition: i < 6 ? condition : ['clear', 'clouds', 'rain'][Math.floor(Math.random() * 3)],
      icon: WEATHER_ICONS[condition] || 'cloudy',
    }));

    const days = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
    const daysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date().getDay();
    const daily = Array.from({ length: 7 }, (_, i) => ({
      day: language === 'it' ? days[(today + i) % 7] : daysEn[(today + i) % 7],
      tempMax: baseTemp + Math.round(Math.random() * 5),
      tempMin: baseTemp - Math.round(Math.random() * 5),
      condition: ['clear', 'clouds', 'rain'][Math.floor(Math.random() * 3)],
      icon: WEATHER_ICONS[['clear', 'clouds', 'rain'][Math.floor(Math.random() * 3)]],
    }));

    return {
      temp: baseTemp,
      condition,
      icon: WEATHER_ICONS[condition] || 'cloudy',
      description: condition === 'clear' ? 'Sereno' : condition === 'rain' ? 'Pioggia' : 'Nuvoloso',
      humidity: 60 + Math.round(Math.random() * 20),
      wind: 5 + Math.round(Math.random() * 15),
      hourly,
      daily,
    };
  };

  const generateSuggestions = () => {
    const time = parseInt(availableTime) || 30;
    const season = getSeason();
    const mealTime = getMealTime();
    const isRaining = weather?.condition === 'rain' || weather?.condition === 'thunderstorm';
    const isCold = (weather?.temp || 20) < 15;

    // Filter dishes by available time
    let dishes = worldDishes.filter(d => d.time <= time * 60);

    // Prioritize based on season and meal time
    dishes = dishes.sort((a, b) => {
      let scoreA = 0, scoreB = 0;

      // Season preferences
      if (season === 'summer') {
        if (a.category === 'vegetables') scoreA += 2;
        if (b.category === 'vegetables') scoreB += 2;
      } else if (season === 'winter') {
        if (a.category === 'pasta' || a.category === 'meat') scoreA += 2;
        if (b.category === 'pasta' || b.category === 'meat') scoreB += 2;
      }

      // Meal time preferences
      if (mealTime === 'breakfast') {
        if (a.category === 'eggs') scoreA += 3;
        if (b.category === 'eggs') scoreB += 3;
      } else if (mealTime === 'lunch' || mealTime === 'dinner') {
        if (a.category === 'pasta' || a.category === 'meat') scoreA += 2;
        if (b.category === 'pasta' || b.category === 'meat') scoreB += 2;
      }

      return scoreB - scoreA;
    });

    setSuggestedDishes(dishes.slice(0, 6));

    // Filter activities
    let activities = ACTIVITIES.filter(a => a.minTime <= time);
    
    // If raining or cold, prefer indoor activities
    if (isRaining || isCold) {
      activities = activities.sort((a, b) => (b.indoor ? 1 : 0) - (a.indoor ? 1 : 0));
    }

    setSuggestedActivities(activities.slice(0, 4));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    return `${mins} min`;
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={[styles.loadingText, { color: theme.primary }]}>
            {language === 'it' ? 'Caricamento meteo...' : 'Loading weather...'}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.primary} />
        </TouchableOpacity>
        <View style={styles.headerTitle}>
          <Ionicons name="partly-sunny" size={22} color="#F59E0B" />
          <Text style={[styles.title, { color: theme.primary }]}>
            {language === 'it' ? 'Meteo & Consigli' : 'Weather & Suggestions'}
          </Text>
          <View style={[styles.proBadge, { backgroundColor: theme.primary }]}>
            <Text style={[styles.proBadgeText, { color: theme.background }]}>PRO</Text>
          </View>
        </View>
        <TouchableOpacity onPress={fetchWeather}>
          <Ionicons name="refresh" size={24} color={theme.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Current Weather Card */}
        <View style={[styles.weatherCard, { backgroundColor: '#3B82F6' }]}>
          <View style={styles.weatherMain}>
            <Ionicons name={weather?.icon as any || 'cloudy'} size={64} color="#fff" />
            <Text style={styles.temperature}>{weather?.temp}°C</Text>
          </View>
          <Text style={styles.weatherDesc}>{weather?.description}</Text>
          <View style={styles.weatherDetails}>
            <View style={styles.weatherDetail}>
              <Ionicons name="water-outline" size={18} color="rgba(255,255,255,0.8)" />
              <Text style={styles.weatherDetailText}>{weather?.humidity}%</Text>
            </View>
            <View style={styles.weatherDetail}>
              <Ionicons name="speedometer-outline" size={18} color="rgba(255,255,255,0.8)" />
              <Text style={styles.weatherDetailText}>{weather?.wind} km/h</Text>
            </View>
          </View>
        </View>

        {/* Hourly Forecast */}
        <Text style={[styles.sectionTitle, { color: theme.primary }]}>
          {language === 'it' ? 'Previsioni Orarie' : 'Hourly Forecast'}
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hourlyScroll}>
          {weather?.hourly.slice(0, 12).map((h, i) => (
            <View key={i} style={[styles.hourlyItem, { backgroundColor: theme.primary + '10' }]}>
              <Text style={[styles.hourlyHour, { color: theme.primary + '80' }]}>
                {h.hour.toString().padStart(2, '0')}:00
              </Text>
              <Ionicons name={h.icon as any} size={24} color={theme.primary} />
              <Text style={[styles.hourlyTemp, { color: theme.primary }]}>{h.temp}°</Text>
            </View>
          ))}
        </ScrollView>

        {/* 7 Day Forecast */}
        <Text style={[styles.sectionTitle, { color: theme.primary }]}>
          {language === 'it' ? 'Prossimi 7 Giorni' : 'Next 7 Days'}
        </Text>
        <View style={[styles.dailyCard, { backgroundColor: theme.primary + '08', borderColor: theme.primary + '20' }]}>
          {weather?.daily.map((d, i) => (
            <View key={i} style={[styles.dailyRow, i < 6 && { borderBottomWidth: 1, borderBottomColor: theme.primary + '15' }]}>
              <Text style={[styles.dailyDay, { color: theme.primary }]}>{d.day}</Text>
              <Ionicons name={d.icon as any} size={22} color={theme.primary} />
              <View style={styles.dailyTemps}>
                <Text style={[styles.dailyTempMax, { color: theme.primary }]}>{d.tempMax}°</Text>
                <Text style={[styles.dailyTempMin, { color: theme.primary + '60' }]}>{d.tempMin}°</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Available Time Input */}
        <Text style={[styles.sectionTitle, { color: theme.primary }]}>
          {language === 'it' ? 'Tempo a Disposizione' : 'Available Time'}
        </Text>
        <View style={[styles.timeInputRow, { backgroundColor: theme.primary + '10', borderColor: theme.primary + '30' }]}>
          <Ionicons name="time-outline" size={24} color={theme.primary} />
          <TextInput
            style={[styles.timeInput, { color: theme.primary }]}
            value={availableTime}
            onChangeText={setAvailableTime}
            keyboardType="number-pad"
            placeholder="30"
            placeholderTextColor={theme.primary + '50'}
          />
          <Text style={[styles.timeUnit, { color: theme.primary + '70' }]}>
            {language === 'it' ? 'minuti' : 'minutes'}
          </Text>
        </View>

        {/* Activity Suggestions */}
        <Text style={[styles.sectionTitle, { color: theme.primary }]}>
          {language === 'it' ? 'Attività Consigliate' : 'Suggested Activities'}
        </Text>
        <View style={styles.activitiesGrid}>
          {suggestedActivities.map((activity, i) => (
            <View 
              key={i} 
              style={[
                styles.activityCard, 
                { backgroundColor: theme.primary + '10', borderColor: theme.primary + '30' }
              ]}
            >
              <Ionicons name={activity.icon as any} size={28} color={theme.primary} />
              <Text style={[styles.activityName, { color: theme.primary }]}>
                {language === 'it' ? activity.nameIt : activity.name}
              </Text>
              <View style={styles.activityMeta}>
                <Ionicons 
                  name={activity.indoor ? 'home' : 'leaf'} 
                  size={12} 
                  color={theme.primary + '60'} 
                />
                <Text style={[styles.activityTime, { color: theme.primary + '60' }]}>
                  {activity.minTime}+ min
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Cooking Suggestions */}
        <Text style={[styles.sectionTitle, { color: theme.primary }]}>
          {language === 'it' ? 'Cosa Cucinare' : 'What to Cook'}
        </Text>
        <Text style={[styles.sectionSubtitle, { color: theme.primary + '60' }]}>
          {language === 'it' 
            ? `Piatti in base a stagione (${getSeason()}), orario e meteo`
            : `Dishes based on season (${getSeason()}), time and weather`}
        </Text>
        <View style={styles.dishesGrid}>
          {suggestedDishes.map((dish, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.dishCard, { backgroundColor: '#F97316' + '15', borderColor: '#F97316' + '40' }]}
              onPress={() => router.push('/cooking')}
            >
              <Ionicons name={dish.icon as any} size={24} color="#F97316" />
              <Text style={[styles.dishName, { color: theme.primary }]} numberOfLines={1}>
                {language === 'it' ? dish.nameIt : dish.name}
              </Text>
              <Text style={[styles.dishTime, { color: '#F97316' }]}>
                {formatTime(dish.time)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 12, fontSize: 16 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  backButton: { padding: 8 },
  headerTitle: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  title: { fontSize: 18, fontWeight: 'bold' },
  proBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  proBadgeText: { fontSize: 9, fontWeight: 'bold' },
  content: { flex: 1, paddingHorizontal: 20 },
  weatherCard: { borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: 24 },
  weatherMain: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  temperature: { color: '#fff', fontSize: 56, fontWeight: 'bold' },
  weatherDesc: { color: 'rgba(255,255,255,0.9)', fontSize: 18, marginTop: 8 },
  weatherDetails: { flexDirection: 'row', gap: 24, marginTop: 16 },
  weatherDetail: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  weatherDetailText: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
  sectionSubtitle: { fontSize: 13, marginTop: -8, marginBottom: 12 },
  hourlyScroll: { marginBottom: 24 },
  hourlyItem: { alignItems: 'center', padding: 12, borderRadius: 12, marginRight: 10, minWidth: 70 },
  hourlyHour: { fontSize: 12, marginBottom: 6 },
  hourlyTemp: { fontSize: 16, fontWeight: '600', marginTop: 6 },
  dailyCard: { borderRadius: 16, borderWidth: 1, marginBottom: 24 },
  dailyRow: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  dailyDay: { width: 50, fontSize: 14, fontWeight: '500' },
  dailyTemps: { flex: 1, flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  dailyTempMax: { fontSize: 15, fontWeight: '600' },
  dailyTempMin: { fontSize: 15 },
  timeInputRow: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 12, borderWidth: 1, marginBottom: 24, gap: 12 },
  timeInput: { flex: 1, fontSize: 24, fontWeight: 'bold', textAlign: 'center' },
  timeUnit: { fontSize: 16 },
  activitiesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  activityCard: { width: '48%', padding: 16, borderRadius: 14, borderWidth: 1, alignItems: 'center', gap: 8 },
  activityName: { fontSize: 14, fontWeight: '600', textAlign: 'center' },
  activityMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  activityTime: { fontSize: 11 },
  dishesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 40 },
  dishCard: { width: '48%', padding: 14, borderRadius: 12, borderWidth: 1, alignItems: 'center', gap: 6 },
  dishName: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
  dishTime: { fontSize: 12, fontWeight: '500' },
});
