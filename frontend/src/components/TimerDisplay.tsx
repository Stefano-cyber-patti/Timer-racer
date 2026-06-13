import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useAppStore } from '../store/appStore';

interface TimerDisplayProps {
  hours: number;
  minutes: number;
  seconds: number;
  milliseconds?: number;
  showMilliseconds?: boolean;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  hours,
  minutes,
  seconds,
  milliseconds = 0,
  showMilliseconds = false
}) => {
  const { theme } = useAppStore();

  const formatNumber = (num: number, digits: number = 2) => {
    return num.toString().padStart(digits, '0');
  };

  return (
    <View style={styles.container}>
      <View style={styles.timeRow}>
        <View style={[styles.timeBlock, { borderColor: theme.primary }]}>
          <Text style={[styles.timeText, { color: theme.primary }]}>
            {formatNumber(hours)}
          </Text>
          <Text style={[styles.labelText, { color: theme.secondary === '#000000' ? theme.primary : theme.secondary }]}>
            H
          </Text>
        </View>
        <Text style={[styles.separator, { color: theme.primary }]}>:</Text>
        <View style={[styles.timeBlock, { borderColor: theme.primary }]}>
          <Text style={[styles.timeText, { color: theme.primary }]}>
            {formatNumber(minutes)}
          </Text>
          <Text style={[styles.labelText, { color: theme.secondary === '#000000' ? theme.primary : theme.secondary }]}>
            M
          </Text>
        </View>
        <Text style={[styles.separator, { color: theme.primary }]}>:</Text>
        <View style={[styles.timeBlock, { borderColor: theme.primary }]}>
          <Text style={[styles.timeText, { color: theme.primary }]}>
            {formatNumber(seconds)}
          </Text>
          <Text style={[styles.labelText, { color: theme.secondary === '#000000' ? theme.primary : theme.secondary }]}>
            S
          </Text>
        </View>
        {showMilliseconds && (
          <>
            <Text style={[styles.separator, { color: theme.primary }]}>.</Text>
            <View style={[styles.timeBlock, styles.msBlock, { borderColor: theme.primary }]}>
              <Text style={[styles.timeText, styles.msText, { color: theme.primary }]}>
                {formatNumber(milliseconds, 3)}
              </Text>
              <Text style={[styles.labelText, { color: theme.secondary === '#000000' ? theme.primary : theme.secondary }]}>
                MS
              </Text>
            </View>
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeBlock: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 70,
  },
  msBlock: {
    minWidth: 80,
  },
  timeText: {
    fontSize: 48,
    fontWeight: 'bold',
    fontVariant: ['tabular-nums'],
  },
  msText: {
    fontSize: 36,
  },
  labelText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  separator: {
    fontSize: 48,
    fontWeight: 'bold',
    marginHorizontal: 4,
  },
});
