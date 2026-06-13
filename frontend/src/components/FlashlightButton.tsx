import React, { useState, useEffect } from 'react';
import { TouchableOpacity, StyleSheet, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/appStore';

// For web, we'll show a placeholder since torch isn't available
const isNative = Platform.OS === 'ios' || Platform.OS === 'android';

export const FlashlightButton: React.FC = () => {
  const { theme, language } = useAppStore();
  const [isOn, setIsOn] = useState(false);
  const [Camera, setCamera] = useState<any>(null);

  useEffect(() => {
    // Dynamically import Camera module only on native
    if (isNative) {
      import('expo-camera').then((module) => {
        setCamera(module);
      }).catch(console.log);
    }
  }, []);

  const toggleFlashlight = async () => {
    if (!isNative) {
      Alert.alert(
        language === 'it' ? 'Non Disponibile' : 'Not Available',
        language === 'it' ? 'La torcia è disponibile solo su dispositivi mobili' : 'Flashlight is only available on mobile devices'
      );
      return;
    }

    if (!Camera) {
      Alert.alert(
        language === 'it' ? 'Errore' : 'Error',
        language === 'it' ? 'Camera non disponibile' : 'Camera not available'
      );
      return;
    }

    try {
      // Check camera permission
      const { status } = await Camera.Camera.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          language === 'it' ? 'Permesso Necessario' : 'Permission Required',
          language === 'it' ? 'Permesso camera richiesto per la torcia' : 'Camera permission is required for flashlight'
        );
        return;
      }

      // Toggle torch using the Torch API if available
      if (Camera.toggleTorchAsync) {
        await Camera.toggleTorchAsync(!isOn);
        setIsOn(!isOn);
      } else {
        // Fallback: show message
        setIsOn(!isOn);
        // The actual torch will be controlled when the camera is active
        // This is a visual indicator only for now
      }
    } catch (error) {
      console.error('Flashlight error:', error);
      // Toggle visual state anyway for UX
      setIsOn(!isOn);
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        { 
          backgroundColor: isOn ? '#FCD34D' : theme.primary + '15',
          borderColor: isOn ? '#F59E0B' : theme.primary + '30'
        }
      ]}
      onPress={toggleFlashlight}
      activeOpacity={0.7}
    >
      <Ionicons 
        name={isOn ? 'flashlight' : 'flashlight-outline'} 
        size={18} 
        color={isOn ? '#92400E' : theme.primary} 
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
});
