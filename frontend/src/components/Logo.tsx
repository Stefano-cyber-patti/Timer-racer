import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Path, Defs, LinearGradient, Stop, G, Rect } from 'react-native-svg';
import { useAppStore } from '../store/appStore';

interface LogoProps {
  size?: number;
  showBackground?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ size = 100, showBackground = true }) => {
  const { theme } = useAppStore();
  
  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={theme.primary} stopOpacity="0.2" />
            <Stop offset="100%" stopColor={theme.secondary === '#000000' ? theme.primary : theme.secondary} stopOpacity="0.1" />
          </LinearGradient>
          <LinearGradient id="timerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={theme.primary} />
            <Stop offset="100%" stopColor={theme.secondary === '#000000' ? theme.primary : theme.secondary} />
          </LinearGradient>
        </Defs>
        
        {/* Background Circle */}
        {showBackground && (
          <Circle
            cx="50"
            cy="50"
            r="48"
            fill="url(#bgGradient)"
            stroke={theme.primary}
            strokeWidth="2"
          />
        )}
        
        {/* Outer Timer Ring */}
        <Circle
          cx="50"
          cy="50"
          r="38"
          fill="none"
          stroke={theme.primary}
          strokeWidth="4"
          strokeLinecap="round"
        />
        
        {/* Progress Arc (decorative) */}
        <Path
          d="M 50 12 A 38 38 0 0 1 88 50"
          fill="none"
          stroke={theme.secondary === '#000000' ? theme.primary + '80' : theme.secondary}
          strokeWidth="4"
          strokeLinecap="round"
        />
        
        {/* Timer Marks */}
        <G>
          {/* 12 o'clock */}
          <Rect x="48" y="16" width="4" height="8" rx="2" fill={theme.primary} />
          {/* 3 o'clock */}
          <Rect x="76" y="48" width="8" height="4" rx="2" fill={theme.primary} />
          {/* 6 o'clock */}
          <Rect x="48" y="76" width="4" height="8" rx="2" fill={theme.primary} />
          {/* 9 o'clock */}
          <Rect x="16" y="48" width="8" height="4" rx="2" fill={theme.primary} />
        </G>
        
        {/* Center Dot */}
        <Circle
          cx="50"
          cy="50"
          r="4"
          fill={theme.primary}
        />
        
        {/* Hour Hand */}
        <Path
          d="M 50 50 L 50 32"
          stroke={theme.primary}
          strokeWidth="4"
          strokeLinecap="round"
        />
        
        {/* Minute Hand */}
        <Path
          d="M 50 50 L 68 40"
          stroke={theme.primary}
          strokeWidth="3"
          strokeLinecap="round"
        />
        
        {/* Running Figure */}
        <G transform="translate(50, 70)">
          {/* Runner silhouette - simplified */}
          <Circle cx="0" cy="-4" r="3" fill={theme.primary} />
          {/* Body */}
          <Path
            d="M 0 -1 L 0 6 M -4 2 L 0 4 L 4 2 M -3 6 L 0 9 L 3 12 M 3 6 L 0 9 L -3 12"
            stroke={theme.primary}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </G>
        
        {/* Small decorative circles */}
        <Circle cx="25" cy="25" r="2" fill={theme.primary} opacity="0.5" />
        <Circle cx="75" cy="25" r="2" fill={theme.primary} opacity="0.5" />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
