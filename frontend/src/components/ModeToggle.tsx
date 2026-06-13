import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/appStore';

interface ModeToggleProps {
  mode: 'stopwatch' | 'countdown';
  onModeChange: (mode: 'stopwatch' | 'countdown') => void;
}

export const ModeToggle: React.FC<ModeToggleProps> = ({ mode, onModeChange }) => {
  const { theme, t } = useAppStore();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <TouchableOpacity
        style={[
          styles.toggleButton,
          mode === 'stopwatch' && { backgroundColor: theme.primary }
        ]}
        onPress={() => onModeChange('stopwatch')}
        activeOpacity={0.8}
      >
        <Ionicons
          name="stopwatch-outline"
          size={20}
          color={mode === 'stopwatch' ? theme.background : theme.primary}
        />
        <Text
          style={[
            styles.toggleText,
            { color: mode === 'stopwatch' ? theme.background : theme.primary }
          ]}
        >
          {t('stopwatch')}
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[
          styles.toggleButton,
          mode === 'countdown' && { backgroundColor: theme.primary }
        ]}
        onPress={() => onModeChange('countdown')}
        activeOpacity={0.8}
      >
        <Ionicons
          name="timer-outline"
          size={20}
          color={mode === 'countdown' ? theme.background : theme.primary}
        />
        <Text
          style={[
            styles.toggleText,
            { color: mode === 'countdown' ? theme.background : theme.primary }
          ]}
        >
          {t('countdown')}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 25,
    padding: 4,
    gap: 4,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    gap: 6,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
