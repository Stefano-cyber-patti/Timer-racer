import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ScrollView,
  Keyboard
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppStore } from '../store/appStore';

interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  iconColor: string;
  route: string;
  category: 'timer' | 'cooking' | 'fitness' | 'settings' | 'stats';
}

const SEARCH_ITEMS: SearchResult[] = [
  // Timers
  { id: 'standard-timer', title: 'Standard Timer', subtitle: 'H : M : S countdown', icon: 'time-outline', iconColor: '#3B82F6', route: '/standard-timer', category: 'timer' },
  { id: 'runner-timer', title: 'Runner Timer', subtitle: 'Stopwatch with laps', icon: 'fitness-outline', iconColor: '#10B981', route: '/runner-timer', category: 'timer' },
  { id: 'multiple-timers', title: 'Multiple Timers', subtitle: '2+ simultaneous timers', icon: 'layers-outline', iconColor: '#6366F1', route: '/multiple-timers', category: 'timer' },
  { id: 'alarm', title: 'Alarm Clock', subtitle: 'Set alarms', icon: 'alarm-outline', iconColor: '#F97316', route: '/alarm', category: 'timer' },
  
  // Cooking
  { id: 'cooking', title: 'To Cook', subtitle: '50+ recipes with timers', icon: 'restaurant-outline', iconColor: '#10B981', route: '/cooking', category: 'cooking' },
  { id: 'multi-timer', title: 'Kitchen Multi Timer', subtitle: 'Multiple dishes at once', icon: 'grid-outline', iconColor: '#EC4899', route: '/multi-timer', category: 'cooking' },
  { id: 'pasta', title: 'Pasta', subtitle: 'Spaghetti, Penne, Rigatoni...', icon: 'restaurant', iconColor: '#F97316', route: '/cooking', category: 'cooking' },
  { id: 'eggs', title: 'Eggs', subtitle: 'Boiled, Poached, Omelette...', icon: 'egg-outline', iconColor: '#FBBF24', route: '/cooking', category: 'cooking' },
  { id: 'meat', title: 'Meat', subtitle: 'Steak, Chicken, Pork...', icon: 'flame-outline', iconColor: '#EF4444', route: '/cooking', category: 'cooking' },
  { id: 'vegetables', title: 'Vegetables', subtitle: 'Steamed, Roasted, Grilled...', icon: 'leaf-outline', iconColor: '#22C55E', route: '/cooking', category: 'cooking' },
  { id: 'rice', title: 'Rice', subtitle: 'White, Brown, Risotto...', icon: 'nutrition-outline', iconColor: '#A3A3A3', route: '/cooking', category: 'cooking' },
  
  // Fitness
  { id: 'workout', title: 'Workout Sets', subtitle: 'HIIT, Tabata, Pomodoro', icon: 'barbell-outline', iconColor: '#F97316', route: '/workout', category: 'fitness' },
  { id: 'running-stats', title: 'Running Stats', subtitle: 'Records & world records', icon: 'trophy-outline', iconColor: '#FFD700', route: '/running-stats', category: 'fitness' },
  { id: 'hiit', title: 'HIIT Workout', subtitle: 'High Intensity Intervals', icon: 'flame-outline', iconColor: '#EF4444', route: '/workout', category: 'fitness' },
  { id: 'tabata', title: 'Tabata', subtitle: '20s work, 10s rest', icon: 'timer-outline', iconColor: '#8B5CF6', route: '/workout', category: 'fitness' },
  { id: 'pomodoro', title: 'Pomodoro', subtitle: '25min work, 5min break', icon: 'cafe-outline', iconColor: '#DC2626', route: '/workout', category: 'fitness' },
  
  // Stats
  { id: 'weekly-stats', title: 'Weekly Stats', subtitle: 'Charts and progress', icon: 'bar-chart-outline', iconColor: '#8B5CF6', route: '/weekly-stats', category: 'stats' },
  { id: 'full-history', title: 'Full History', subtitle: 'All your timer history', icon: 'time-outline', iconColor: '#6366F1', route: '/full-history', category: 'stats' },
  { id: 'history', title: 'Recent History', subtitle: 'Recent saved times', icon: 'list-outline', iconColor: '#3B82F6', route: '/history', category: 'stats' },
  
  // Settings & Pro
  { id: 'settings', title: 'Settings', subtitle: 'App preferences', icon: 'settings-outline', iconColor: '#6B7280', route: '/settings', category: 'settings' },
  { id: 'weather-pro', title: 'Weather Pro', subtitle: 'Weather-based suggestions', icon: 'partly-sunny-outline', iconColor: '#3B82F6', route: '/weather-pro', category: 'settings' },
  { id: 'pro', title: 'Pro Features', subtitle: 'Unlock premium features', icon: 'star', iconColor: '#F59E0B', route: '/pro', category: 'settings' },
  { id: 'ringtones', title: 'Ringtones', subtitle: '15 alert sounds', icon: 'musical-notes-outline', iconColor: '#EC4899', route: '/ringtones', category: 'settings' },
];

const CATEGORIES = [
  { key: 'all', label: 'All', labelIt: 'Tutto' },
  { key: 'timer', label: 'Timers', labelIt: 'Timer' },
  { key: 'cooking', label: 'Cooking', labelIt: 'Cucina' },
  { key: 'fitness', label: 'Fitness', labelIt: 'Fitness' },
  { key: 'stats', label: 'Stats', labelIt: 'Statistiche' },
  { key: 'settings', label: 'Settings', labelIt: 'Impostazioni' },
];

export const GlobalSearchBar: React.FC = () => {
  const router = useRouter();
  const { theme, language } = useAppStore();
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const isItalian = language === 'it';

  const filteredResults = useMemo(() => {
    let results = SEARCH_ITEMS;
    
    // Filter by category
    if (selectedCategory !== 'all') {
      results = results.filter(item => item.category === selectedCategory);
    }
    
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      results = results.filter(item =>
        item.title.toLowerCase().includes(query) ||
        item.subtitle.toLowerCase().includes(query)
      );
    }
    
    return results;
  }, [searchQuery, selectedCategory]);

  const handleSelectResult = (result: SearchResult) => {
    setShowModal(false);
    setSearchQuery('');
    Keyboard.dismiss();
    router.push(result.route as any);
  };

  const openSearch = () => {
    setShowModal(true);
  };

  return (
    <>
      {/* Search Trigger */}
      <TouchableOpacity
        style={[styles.searchTrigger, { backgroundColor: theme.primary + '10', borderColor: theme.primary + '30' }]}
        onPress={openSearch}
        activeOpacity={0.7}
      >
        <Ionicons name="search-outline" size={18} color={theme.primary + '60'} />
        <Text style={[styles.searchPlaceholder, { color: theme.primary + '50' }]}>
          {isItalian ? 'Cerca timer, ricette...' : 'Search timers, recipes...'}
        </Text>
      </TouchableOpacity>

      {/* Search Modal */}
      <Modal visible={showModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { backgroundColor: theme.background }]}>
            {/* Search Input */}
            <View style={styles.searchHeader}>
              <View style={[styles.searchInputContainer, { backgroundColor: theme.primary + '10', borderColor: theme.primary + '30' }]}>
                <Ionicons name="search-outline" size={20} color={theme.primary} />
                <TextInput
                  style={[styles.searchInput, { color: theme.primary }]}
                  placeholder={isItalian ? 'Cerca...' : 'Search...'}
                  placeholderTextColor={theme.primary + '50'}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  autoFocus
                  returnKeyType="search"
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity onPress={() => setSearchQuery('')}>
                    <Ionicons name="close-circle" size={20} color={theme.primary + '60'} />
                  </TouchableOpacity>
                )}
              </View>
              <TouchableOpacity 
                style={styles.cancelBtn}
                onPress={() => {
                  setShowModal(false);
                  setSearchQuery('');
                }}
              >
                <Text style={[styles.cancelText, { color: theme.primary }]}>
                  {isItalian ? 'Annulla' : 'Cancel'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Category Filters */}
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.categoriesContainer}
              contentContainerStyle={styles.categoriesContent}
            >
              {CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.key;
                return (
                  <TouchableOpacity
                    key={cat.key}
                    style={[
                      styles.categoryChip,
                      { borderColor: theme.primary + '30' },
                      isSelected && { backgroundColor: theme.primary, borderColor: theme.primary }
                    ]}
                    onPress={() => setSelectedCategory(cat.key)}
                  >
                    <Text style={[
                      styles.categoryText,
                      { color: isSelected ? theme.background : theme.primary }
                    ]}>
                      {isItalian ? cat.labelIt : cat.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Results */}
            <ScrollView style={styles.resultsContainer} showsVerticalScrollIndicator={false}>
              {filteredResults.length === 0 ? (
                <View style={styles.noResults}>
                  <Ionicons name="search-outline" size={48} color={theme.primary + '30'} />
                  <Text style={[styles.noResultsText, { color: theme.primary + '60' }]}>
                    {isItalian ? 'Nessun risultato' : 'No results found'}
                  </Text>
                </View>
              ) : (
                filteredResults.map((result) => (
                  <TouchableOpacity
                    key={result.id}
                    style={[styles.resultItem, { borderColor: theme.primary + '15' }]}
                    onPress={() => handleSelectResult(result)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.resultIcon, { backgroundColor: result.iconColor + '20' }]}>
                      <Ionicons name={result.icon as any} size={22} color={result.iconColor} />
                    </View>
                    <View style={styles.resultInfo}>
                      <Text style={[styles.resultTitle, { color: theme.primary }]}>
                        {result.title}
                      </Text>
                      <Text style={[styles.resultSubtitle, { color: theme.primary + '60' }]}>
                        {result.subtitle}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={theme.primary + '40'} />
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  searchTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
    marginBottom: 16,
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContainer: {
    flex: 1,
    marginTop: 50,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 16,
  },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 12,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 0,
  },
  cancelBtn: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '500',
  },
  categoriesContainer: {
    maxHeight: 50,
    marginTop: 12,
  },
  categoriesContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
  },
  resultsContainer: {
    flex: 1,
    paddingHorizontal: 16,
    marginTop: 16,
  },
  noResults: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  noResultsText: {
    fontSize: 16,
    marginTop: 12,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  resultIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultInfo: {
    flex: 1,
  },
  resultTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  resultSubtitle: {
    fontSize: 12,
  },
});
