import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/appStore';

interface GreetingProps {
  userName?: string;
}

export const Greeting: React.FC<GreetingProps> = ({ userName }) => {
  const { theme, language } = useAppStore();
  const [greeting, setGreeting] = useState('');
  const [icon, setIcon] = useState<string>('sunny');
  const [iconColor, setIconColor] = useState('#F59E0B');

  useEffect(() => {
    const updateGreeting = () => {
      const hour = new Date().getHours();
      
      if (hour >= 3 && hour < 13) {
        // Buongiorno (03:00 - 13:00)
        setGreeting(language === 'it' ? 'Buongiorno' : 'Good Morning');
        setIcon('sunny');
        setIconColor('#F59E0B');
      } else if (hour >= 13 && hour < 18) {
        // Buon pomeriggio (13:00 - 18:00)
        setGreeting(language === 'it' ? 'Buon pomeriggio' : 'Good Afternoon');
        setIcon('partly-sunny');
        setIconColor('#F97316');
      } else {
        // Buonasera (18:00 - 03:00)
        setGreeting(language === 'it' ? 'Buonasera' : 'Good Evening');
        setIcon('moon');
        setIconColor('#8B5CF6');
      }
    };

    updateGreeting();
    // Update every minute
    const interval = setInterval(updateGreeting, 60000);
    return () => clearInterval(interval);
  }, [language]);

  return (
    <View style={styles.container}>
      <Ionicons name={icon as any} size={24} color={iconColor} />
      <View style={styles.textContainer}>
        <Text style={[styles.greeting, { color: theme.primary }]}>
          {greeting}{userName ? ',' : ''}
        </Text>
        {userName && (
          <Text style={[styles.userName, { color: theme.primary }]}>
            {userName}
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  textContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  greeting: {
    fontSize: 18,
    fontWeight: '600',
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});
