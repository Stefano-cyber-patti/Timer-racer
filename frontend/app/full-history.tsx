import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Modal,
  Alert,
  RefreshControl
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAppStore } from '../src/store/appStore';
import { exportToCSV, exportToPDF } from '../src/utils/exportUtils';

interface HistoryEntry {
  id: string;
  name: string;
  category: 'sport' | 'cooking' | 'general' | 'workout' | 'standard' | 'runner';
  type: 'stopwatch' | 'countdown';
  time: number; // ms
  formattedTime: string;
  date: string;
  color?: string;
  note?: string;
  voiceNote?: string;
  laps?: { lap: number; time: number; formattedTime: string }[];
}

type FilterCategory = 'all' | 'sport' | 'cooking' | 'general' | 'workout';
type SortOrder = 'newest' | 'oldest' | 'longest' | 'shortest';

const HISTORY_KEY = 'timer_run_history';

export default function FullHistoryScreen() {
  const router = useRouter();
  const { theme, language } = useAppStore();
  
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterCategory, setFilterCategory] = useState<FilterCategory>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<HistoryEntry | null>(null);

  const t = useMemo(() => ({
    title: language === 'it' ? 'Cronologia Completa' : 'Full History',
    all: language === 'it' ? 'Tutti' : 'All',
    sport: 'Sport',
    cooking: language === 'it' ? 'Cucina' : 'Cooking',
    general: language === 'it' ? 'Generale' : 'General',
    workout: 'Workout',
    filter: language === 'it' ? 'Filtra' : 'Filter',
    sort: language === 'it' ? 'Ordina' : 'Sort',
    newest: language === 'it' ? 'Più recenti' : 'Newest',
    oldest: language === 'it' ? 'Più vecchi' : 'Oldest',
    longest: language === 'it' ? 'Più lunghi' : 'Longest',
    shortest: language === 'it' ? 'Più corti' : 'Shortest',
    noHistory: language === 'it' ? 'Nessuna cronologia' : 'No history',
    startUsing: language === 'it' ? 'Inizia ad usare i timer!' : 'Start using timers!',
    export: language === 'it' ? 'Esporta' : 'Export',
    exportCSV: language === 'it' ? 'Esporta CSV' : 'Export CSV',
    exportPDF: language === 'it' ? 'Esporta PDF' : 'Export PDF',
    delete: language === 'it' ? 'Elimina' : 'Delete',
    deleteAll: language === 'it' ? 'Elimina Tutto' : 'Delete All',
    confirmDelete: language === 'it' ? 'Eliminare questo tempo?' : 'Delete this entry?',
    confirmDeleteAll: language === 'it' ? 'Eliminare tutta la cronologia?' : 'Delete all history?',
    cancel: language === 'it' ? 'Annulla' : 'Cancel',
    entries: language === 'it' ? 'voci' : 'entries',
    today: language === 'it' ? 'Oggi' : 'Today',
    yesterday: language === 'it' ? 'Ieri' : 'Yesterday',
    thisWeek: language === 'it' ? 'Questa settimana' : 'This week',
    earlier: language === 'it' ? 'Precedenti' : 'Earlier',
  }), [language]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const saved = await AsyncStorage.getItem(HISTORY_KEY);
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Failed to load history:', e);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  }, []);

  const deleteEntry = async (id: string) => {
    Alert.alert(
      t.delete,
      t.confirmDelete,
      [
        { text: t.cancel, style: 'cancel' },
        {
          text: t.delete,
          style: 'destructive',
          onPress: async () => {
            const updated = history.filter(h => h.id !== id);
            setHistory(updated);
            await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
            setSelectedEntry(null);
          }
        }
      ]
    );
  };

  const deleteAll = async () => {
    Alert.alert(
      t.deleteAll,
      t.confirmDeleteAll,
      [
        { text: t.cancel, style: 'cancel' },
        {
          text: t.deleteAll,
          style: 'destructive',
          onPress: async () => {
            setHistory([]);
            await AsyncStorage.removeItem(HISTORY_KEY);
          }
        }
      ]
    );
  };

  const handleExportCSV = async () => {
    try {
      await exportToCSV(filteredHistory);
      Alert.alert('Success', language === 'it' ? 'CSV esportato!' : 'CSV exported!');
    } catch (e) {
      Alert.alert('Error', language === 'it' ? 'Errore durante l\'esportazione' : 'Export failed');
    }
  };

  const handleExportPDF = async () => {
    try {
      await exportToPDF(filteredHistory);
      Alert.alert('Success', language === 'it' ? 'PDF esportato!' : 'PDF exported!');
    } catch (e) {
      Alert.alert('Error', language === 'it' ? 'Errore durante l\'esportazione' : 'Export failed');
    }
  };

  const filteredHistory = useMemo(() => {
    let filtered = [...history];
    
    // Filter by category
    if (filterCategory !== 'all') {
      filtered = filtered.filter(h => {
        if (filterCategory === 'sport') {
          return h.category === 'sport' || h.category === 'runner' || h.category === 'workout';
        }
        if (filterCategory === 'cooking') {
          return h.category === 'cooking';
        }
        if (filterCategory === 'workout') {
          return h.category === 'workout';
        }
        return h.category === filterCategory || h.category === 'standard' || h.category === 'general';
      });
    }
    
    // Sort
    switch (sortOrder) {
      case 'oldest':
        filtered.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        break;
      case 'longest':
        filtered.sort((a, b) => b.time - a.time);
        break;
      case 'shortest':
        filtered.sort((a, b) => a.time - b.time);
        break;
      case 'newest':
      default:
        filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }
    
    return filtered;
  }, [history, filterCategory, sortOrder]);

  const groupedHistory = useMemo(() => {
    const groups: { title: string; data: HistoryEntry[] }[] = [];
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    const weekAgo = Date.now() - 7 * 86400000;
    
    const todayItems: HistoryEntry[] = [];
    const yesterdayItems: HistoryEntry[] = [];
    const thisWeekItems: HistoryEntry[] = [];
    const earlierItems: HistoryEntry[] = [];
    
    filteredHistory.forEach(entry => {
      const entryDate = new Date(entry.date);
      const entryDateString = entryDate.toDateString();
      
      if (entryDateString === today) {
        todayItems.push(entry);
      } else if (entryDateString === yesterday) {
        yesterdayItems.push(entry);
      } else if (entryDate.getTime() > weekAgo) {
        thisWeekItems.push(entry);
      } else {
        earlierItems.push(entry);
      }
    });
    
    if (todayItems.length > 0) groups.push({ title: t.today, data: todayItems });
    if (yesterdayItems.length > 0) groups.push({ title: t.yesterday, data: yesterdayItems });
    if (thisWeekItems.length > 0) groups.push({ title: t.thisWeek, data: thisWeekItems });
    if (earlierItems.length > 0) groups.push({ title: t.earlier, data: earlierItems });
    
    return groups;
  }, [filteredHistory, t]);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'sport':
      case 'runner':
        return 'fitness';
      case 'cooking':
        return 'restaurant';
      case 'workout':
        return 'barbell';
      default:
        return 'timer';
    }
  };

  const getCategoryColor = (category: string, defaultColor?: string) => {
    if (defaultColor) return defaultColor;
    switch (category) {
      case 'sport':
      case 'runner':
        return '#3B82F6';
      case 'cooking':
        return '#10B981';
      case 'workout':
        return '#F97316';
      default:
        return '#8B5CF6';
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString(language === 'it' ? 'it-IT' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderEntry = ({ item }: { item: HistoryEntry }) => {
    const color = getCategoryColor(item.category, item.color);
    
    return (
      <TouchableOpacity
        style={[styles.entryCard, { backgroundColor: color + '10', borderLeftColor: color }]}
        onPress={() => setSelectedEntry(item)}
        activeOpacity={0.7}
      >
        <View style={styles.entryLeft}>
          <View style={[styles.entryIcon, { backgroundColor: color + '20' }]}>
            <Ionicons name={getCategoryIcon(item.category) as any} size={20} color={color} />
          </View>
          <View style={styles.entryInfo}>
            <Text style={[styles.entryName, { color: theme.primary }]} numberOfLines={1}>
              {item.name || (item.type === 'stopwatch' ? 'Stopwatch' : 'Countdown')}
            </Text>
            <Text style={[styles.entryMeta, { color: theme.primary + '60' }]}>
              {formatDate(item.date)} • {item.type === 'stopwatch' ? '⏱️' : '⏳'}
            </Text>
          </View>
        </View>
        <Text style={[styles.entryTime, { color }]}>
          {item.formattedTime}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderSectionHeader = (title: string) => (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: theme.primary + '80' }]}>{title}</Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={theme.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.primary }]}>{t.title}</Text>
        <TouchableOpacity onPress={() => setShowFilterModal(true)} style={styles.filterBtn}>
          <Ionicons name="options-outline" size={24} color={theme.primary} />
        </TouchableOpacity>
      </View>

      {/* Category Filter Pills */}
      <View style={styles.filterPills}>
        {(['all', 'sport', 'cooking', 'workout', 'general'] as FilterCategory[]).map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[
              styles.filterPill,
              { borderColor: theme.primary + '30' },
              filterCategory === cat && { backgroundColor: theme.primary, borderColor: theme.primary }
            ]}
            onPress={() => setFilterCategory(cat)}
          >
            <Text style={[
              styles.filterPillText,
              { color: filterCategory === cat ? theme.background : theme.primary }
            ]}>
              {t[cat]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Stats Bar */}
      <View style={[styles.statsBar, { backgroundColor: theme.primary + '08' }]}>
        <Text style={[styles.statsText, { color: theme.primary + '60' }]}>
          {filteredHistory.length} {t.entries}
        </Text>
        <View style={styles.statsActions}>
          <TouchableOpacity style={styles.statsBtn} onPress={handleExportCSV}>
            <Ionicons name="download-outline" size={18} color={theme.primary} />
            <Text style={[styles.statsBtnText, { color: theme.primary }]}>CSV</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.statsBtn} onPress={handleExportPDF}>
            <Ionicons name="document-outline" size={18} color={theme.primary} />
            <Text style={[styles.statsBtnText, { color: theme.primary }]}>PDF</Text>
          </TouchableOpacity>
          {history.length > 0 && (
            <TouchableOpacity style={styles.statsBtn} onPress={deleteAll}>
              <Ionicons name="trash-outline" size={18} color="#EF4444" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* History List */}
      {filteredHistory.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="time-outline" size={64} color={theme.primary + '30'} />
          <Text style={[styles.emptyText, { color: theme.primary + '50' }]}>{t.noHistory}</Text>
          <Text style={[styles.emptyHint, { color: theme.primary + '30' }]}>{t.startUsing}</Text>
        </View>
      ) : (
        <FlatList
          data={filteredHistory}
          renderItem={renderEntry}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Filter/Sort Modal */}
      <Modal visible={showFilterModal} transparent animationType="fade">
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1}
          onPress={() => setShowFilterModal(false)}
        >
          <View style={[styles.filterModal, { backgroundColor: theme.background }]}>
            <Text style={[styles.filterModalTitle, { color: theme.primary }]}>{t.sort}</Text>
            
            {(['newest', 'oldest', 'longest', 'shortest'] as SortOrder[]).map((order) => (
              <TouchableOpacity
                key={order}
                style={[
                  styles.sortOption,
                  sortOrder === order && { backgroundColor: theme.primary + '15' }
                ]}
                onPress={() => {
                  setSortOrder(order);
                  setShowFilterModal(false);
                }}
              >
                <Text style={[
                  styles.sortOptionText,
                  { color: sortOrder === order ? theme.primary : theme.primary + '80' }
                ]}>
                  {t[order]}
                </Text>
                {sortOrder === order && (
                  <Ionicons name="checkmark" size={20} color={theme.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Entry Detail Modal */}
      <Modal visible={!!selectedEntry} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.detailModal, { backgroundColor: theme.background }]}>
            {selectedEntry && (
              <>
                <View style={styles.detailHeader}>
                  <View style={[
                    styles.detailIcon, 
                    { backgroundColor: getCategoryColor(selectedEntry.category, selectedEntry.color) + '20' }
                  ]}>
                    <Ionicons 
                      name={getCategoryIcon(selectedEntry.category) as any} 
                      size={32} 
                      color={getCategoryColor(selectedEntry.category, selectedEntry.color)} 
                    />
                  </View>
                  <Text style={[styles.detailName, { color: theme.primary }]}>
                    {selectedEntry.name || 'Timer'}
                  </Text>
                  <Text style={[
                    styles.detailTime, 
                    { color: getCategoryColor(selectedEntry.category, selectedEntry.color) }
                  ]}>
                    {selectedEntry.formattedTime}
                  </Text>
                </View>

                <View style={styles.detailInfo}>
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: theme.primary + '60' }]}>
                      {language === 'it' ? 'Data' : 'Date'}
                    </Text>
                    <Text style={[styles.detailValue, { color: theme.primary }]}>
                      {new Date(selectedEntry.date).toLocaleDateString()} {formatDate(selectedEntry.date)}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: theme.primary + '60' }]}>
                      {language === 'it' ? 'Categoria' : 'Category'}
                    </Text>
                    <Text style={[styles.detailValue, { color: theme.primary }]}>
                      {selectedEntry.category}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: theme.primary + '60' }]}>
                      {language === 'it' ? 'Tipo' : 'Type'}
                    </Text>
                    <Text style={[styles.detailValue, { color: theme.primary }]}>
                      {selectedEntry.type === 'stopwatch' ? '⏱️ Stopwatch' : '⏳ Countdown'}
                    </Text>
                  </View>
                  {selectedEntry.note && (
                    <View style={styles.detailRow}>
                      <Text style={[styles.detailLabel, { color: theme.primary + '60' }]}>
                        {language === 'it' ? 'Nota' : 'Note'}
                      </Text>
                      <Text style={[styles.detailValue, { color: theme.primary }]}>
                        {selectedEntry.note}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Laps if present */}
                {selectedEntry.laps && selectedEntry.laps.length > 0 && (
                  <View style={styles.lapsSection}>
                    <Text style={[styles.lapsTitle, { color: theme.primary }]}>
                      {language === 'it' ? 'Giri' : 'Laps'} ({selectedEntry.laps.length})
                    </Text>
                    {selectedEntry.laps.slice(0, 5).map((lap, i) => (
                      <View key={i} style={styles.lapRow}>
                        <Text style={[styles.lapNum, { color: theme.primary + '60' }]}>#{lap.lap}</Text>
                        <Text style={[styles.lapTime, { color: theme.primary }]}>{lap.formattedTime}</Text>
                      </View>
                    ))}
                    {selectedEntry.laps.length > 5 && (
                      <Text style={[styles.moreLaps, { color: theme.primary + '50' }]}>
                        +{selectedEntry.laps.length - 5} {language === 'it' ? 'altri' : 'more'}
                      </Text>
                    )}
                  </View>
                )}

                <View style={styles.detailActions}>
                  <TouchableOpacity
                    style={[styles.detailBtn, { backgroundColor: theme.primary + '15' }]}
                    onPress={() => setSelectedEntry(null)}
                  >
                    <Text style={[styles.detailBtnText, { color: theme.primary }]}>{t.cancel}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.detailBtn, { backgroundColor: '#EF444420' }]}
                    onPress={() => deleteEntry(selectedEntry.id)}
                  >
                    <Ionicons name="trash" size={18} color="#EF4444" />
                    <Text style={[styles.detailBtnText, { color: '#EF4444' }]}>{t.delete}</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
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
  filterBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterPills: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    flexWrap: 'wrap',
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterPillText: {
    fontSize: 13,
    fontWeight: '500',
  },
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
  },
  statsText: {
    fontSize: 13,
  },
  statsActions: {
    flexDirection: 'row',
    gap: 12,
  },
  statsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statsBtnText: {
    fontSize: 12,
    fontWeight: '500',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 100,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptyHint: {
    fontSize: 14,
    marginTop: 8,
  },
  listContent: {
    padding: 16,
  },
  sectionHeader: {
    paddingVertical: 8,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  entryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 12,
    borderLeftWidth: 4,
    marginBottom: 10,
  },
  entryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  entryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  entryInfo: {
    marginLeft: 12,
    flex: 1,
  },
  entryName: {
    fontSize: 15,
    fontWeight: '600',
  },
  entryMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  entryTime: {
    fontSize: 18,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterModal: {
    width: '80%',
    borderRadius: 16,
    padding: 20,
  },
  filterModalTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  sortOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 4,
  },
  sortOptionText: {
    fontSize: 15,
  },
  detailModal: {
    width: '90%',
    maxHeight: '80%',
    borderRadius: 20,
    padding: 24,
  },
  detailHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  detailIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  detailTime: {
    fontSize: 32,
    fontWeight: '700',
  },
  detailInfo: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  detailLabel: {
    fontSize: 14,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  lapsSection: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.03)',
    borderRadius: 12,
  },
  lapsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  lapRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  lapNum: {
    fontSize: 13,
  },
  lapTime: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  moreLaps: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
  detailActions: {
    flexDirection: 'row',
    gap: 12,
  },
  detailBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  detailBtnText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
