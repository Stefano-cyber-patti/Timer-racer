import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAppStore } from '../src/store/appStore';

export default function RootLayout() {
  const { loadSettings, theme } = useAppStore();

  useEffect(() => {
    loadSettings();
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="standard-timer" />
        <Stack.Screen name="runner-timer" />
        <Stack.Screen name="workout" />
        <Stack.Screen name="history" />
        <Stack.Screen name="ringtones" />
        <Stack.Screen name="pro" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="privacy-policy" />
        <Stack.Screen name="terms-of-service" />
        <Stack.Screen name="disclaimer" />
      </Stack>
    </>
  );
}
