import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, ScrollView, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/appStore';

// All timezones with UTC offset
const TIMEZONES = [
  { id: 'UTC-12', name: 'Baker Island', offset: -12 },
  { id: 'UTC-11', name: 'American Samoa', offset: -11 },
  { id: 'UTC-10', name: 'Hawaii', offset: -10 },
  { id: 'UTC-9', name: 'Alaska', offset: -9 },
  { id: 'UTC-8', name: 'Los Angeles, Vancouver', offset: -8 },
  { id: 'UTC-7', name: 'Denver, Phoenix', offset: -7 },
  { id: 'UTC-6', name: 'Chicago, Mexico City', offset: -6 },
  { id: 'UTC-5', name: 'New York, Toronto', offset: -5 },
  { id: 'UTC-4', name: 'Santiago, Halifax', offset: -4 },
  { id: 'UTC-3', name: 'Buenos Aires, São Paulo', offset: -3 },
  { id: 'UTC-2', name: 'South Georgia', offset: -2 },
  { id: 'UTC-1', name: 'Azores, Cape Verde', offset: -1 },
  { id: 'UTC+0', name: 'London, Dublin, Lisbon', offset: 0 },
  { id: 'UTC+1', name: 'Rome, Paris, Berlin', offset: 1 },
  { id: 'UTC+2', name: 'Cairo, Athens, Helsinki', offset: 2 },
  { id: 'UTC+3', name: 'Moscow, Istanbul, Nairobi', offset: 3 },
  { id: 'UTC+4', name: 'Dubai, Baku', offset: 4 },
  { id: 'UTC+5', name: 'Karachi, Tashkent', offset: 5 },
  { id: 'UTC+5:30', name: 'Mumbai, New Delhi', offset: 5.5 },
  { id: 'UTC+6', name: 'Dhaka, Almaty', offset: 6 },
  { id: 'UTC+7', name: 'Bangkok, Jakarta', offset: 7 },
  { id: 'UTC+8', name: 'Singapore, Hong Kong, Beijing', offset: 8 },
  { id: 'UTC+9', name: 'Tokyo, Seoul', offset: 9 },
  { id: 'UTC+9:30', name: 'Adelaide', offset: 9.5 },
  { id: 'UTC+10', name: 'Sydney, Melbourne', offset: 10 },
  { id: 'UTC+11', name: 'Solomon Islands', offset: 11 },
  { id: 'UTC+12', name: 'Auckland, Fiji', offset: 12 },
  { id: 'UTC+13', name: 'Samoa, Tonga', offset: 13 },
  { id: 'UTC+14', name: 'Line Islands', offset: 14 },
];

interface ClockDisplayProps {
  compact?: boolean;
}

export const ClockDisplay: React.FC<ClockDisplayProps> = ({ compact = false }) => {
  const { theme, language } = useAppStore();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedTimezone, setSelectedTimezone] = useState<typeof TIMEZONES[0] | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // Detect local timezone offset
    const localOffset = -new Date().getTimezoneOffset() / 60;
    const localTz = TIMEZONES.find(tz => tz.offset === localOffset) || TIMEZONES.find(tz => tz.id === 'UTC+0');
    if (!selectedTimezone && localTz) {
      setSelectedTimezone(localTz);
    }

    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const getTimeInTimezone = () => {
    if (!selectedTimezone) return currentTime;
    
    const utc = currentTime.getTime() + (currentTime.getTimezoneOffset() * 60000);
    return new Date(utc + (selectedTimezone.offset * 3600000));
  };

  const timeInZone = getTimeInTimezone();
  const hours = timeInZone.getHours().toString().padStart(2, '0');
  const minutes = timeInZone.getMinutes().toString().padStart(2, '0');
  const seconds = timeInZone.getSeconds().toString().padStart(2, '0');

  const filteredTimezones = TIMEZONES.filter(tz => 
    tz.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tz.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (compact) {
    return (
      <>
        <TouchableOpacity
          style={[styles.compactClock, { backgroundColor: theme.primary + '15', borderColor: theme.primary + '30' }]}
          onPress={() => setShowModal(true)}
        >
          <Ionicons name="time-outline" size={14} color={theme.primary} />
          <Text style={[styles.compactTime, { color: theme.primary }]}>
            {hours}:{minutes}
          </Text>
        </TouchableOpacity>

        <TimezoneModal
          visible={showModal}
          onClose={() => setShowModal(false)}
          timezones={filteredTimezones}
          selectedTimezone={selectedTimezone}
          onSelect={(tz) => { setSelectedTimezone(tz); setShowModal(false); }}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          theme={theme}
          language={language}
        />
      </>
    );
  }

  return (
    <>
      <TouchableOpacity
        style={[styles.clockContainer, { backgroundColor: theme.primary + '10', borderColor: theme.primary + '30' }]}
        onPress={() => setShowModal(true)}
      >
        <View style={styles.clockMain}>
          <Text style={[styles.time, { color: theme.primary }]}>
            {hours}:{minutes}
            <Text style={styles.seconds}>:{seconds}</Text>
          </Text>
        </View>
        <View style={styles.clockInfo}>
          <Ionicons name="globe-outline" size={14} color={theme.primary + '80'} />
          <Text style={[styles.timezone, { color: theme.primary + '80' }]}>
            {selectedTimezone?.id || 'Local'}
          </Text>
        </View>
      </TouchableOpacity>

      <TimezoneModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        timezones={filteredTimezones}
        selectedTimezone={selectedTimezone}
        onSelect={(tz) => { setSelectedTimezone(tz); setShowModal(false); }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        theme={theme}
        language={language}
      />
    </>
  );
};

interface TimezoneModalProps {
  visible: boolean;
  onClose: () => void;
  timezones: typeof TIMEZONES;
  selectedTimezone: typeof TIMEZONES[0] | null;
  onSelect: (tz: typeof TIMEZONES[0]) => void;
  searchQuery: string;
  onSearchChange: (text: string) => void;
  theme: any;
  language: string;
}

const TimezoneModal: React.FC<TimezoneModalProps> = ({
  visible, onClose, timezones, selectedTimezone, onSelect, searchQuery, onSearchChange, theme, language
}) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
    <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={onClose}>
      <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
        <View style={styles.modalHeader}>
          <Text style={[styles.modalTitle, { color: theme.primary }]}>
            {language === 'it' ? 'Seleziona Fuso Orario' : 'Select Timezone'}
          </Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color={theme.primary} />
          </TouchableOpacity>
        </View>

        <View style={[styles.searchBox, { backgroundColor: theme.primary + '10', borderColor: theme.primary + '30' }]}>
          <Ionicons name="search" size={18} color={theme.primary + '60'} />
          <TextInput
            style={[styles.searchInput, { color: theme.primary }]}
            placeholder={language === 'it' ? 'Cerca...' : 'Search...'}
            placeholderTextColor={theme.primary + '50'}
            value={searchQuery}
            onChangeText={onSearchChange}
          />
        </View>

        <ScrollView style={styles.timezoneList} showsVerticalScrollIndicator={false}>
          {timezones.map((tz) => (
            <TouchableOpacity
              key={tz.id}
              style={[
                styles.timezoneItem,
                { borderColor: theme.primary + '20' },
                selectedTimezone?.id === tz.id && { backgroundColor: theme.primary + '20' }
              ]}
              onPress={() => onSelect(tz)}
            >
              <View>
                <Text style={[styles.tzId, { color: theme.primary }]}>{tz.id}</Text>
                <Text style={[styles.tzName, { color: theme.primary + '70' }]}>{tz.name}</Text>
              </View>
              {selectedTimezone?.id === tz.id && (
                <Ionicons name="checkmark-circle" size={22} color={theme.primary} />
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </TouchableOpacity>
  </Modal>
);

const styles = StyleSheet.create({
  compactClock: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
  },
  compactTime: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  clockContainer: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
  },
  clockMain: {
    marginBottom: 4,
  },
  time: {
    fontSize: 36,
    fontWeight: 'bold',
    fontVariant: ['tabular-nums'],
  },
  seconds: {
    fontSize: 24,
    opacity: 0.6,
  },
  clockInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timezone: {
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 360,
    maxHeight: '80%',
    borderRadius: 20,
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  timezoneList: {
    maxHeight: 400,
  },
  timezoneItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderRadius: 8,
    marginBottom: 4,
  },
  tzId: {
    fontSize: 15,
    fontWeight: '600',
  },
  tzName: {
    fontSize: 12,
    marginTop: 2,
  },
});
