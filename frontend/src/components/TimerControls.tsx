import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/appStore';

interface TimerControlsProps {
  isRunning: boolean;
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
}

export const TimerControls: React.FC<TimerControlsProps> = ({
  isRunning,
  onStart,
  onStop,
  onReset
}) => {
  const { theme, t } = useAppStore();

  return (
    <View style={styles.container}>
      {!isRunning ? (
        <TouchableOpacity
          style={[styles.mainButton, { backgroundColor: theme.primary }]}
          onPress={onStart}
          activeOpacity={0.8}
        >
          <Ionicons name="play" size={32} color={theme.secondary === '#000000' ? '#000' : theme.background} />
          <Text style={[styles.buttonText, { color: theme.secondary === '#000000' ? '#000' : theme.background }]}>
            {t('start')}
          </Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={[styles.mainButton, { backgroundColor: '#EF4444' }]}
          onPress={onStop}
          activeOpacity={0.8}
        >
          <Ionicons name="pause" size={32} color="#fff" />
          <Text style={[styles.buttonText, { color: '#fff' }]}>
            {t('stop')}
          </Text>
        </TouchableOpacity>
      )}
      
      <TouchableOpacity
        style={[styles.resetButton, { borderColor: theme.primary }]}
        onPress={onReset}
        activeOpacity={0.8}
      >
        <Ionicons name="refresh" size={24} color={theme.primary} />
        <Text style={[styles.resetText, { color: theme.primary }]}>
          {t('reset')}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    paddingVertical: 20,
  },
  mainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 50,
    gap: 8,
    minWidth: 140,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 50,
    borderWidth: 2,
    gap: 6,
  },
  resetText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
