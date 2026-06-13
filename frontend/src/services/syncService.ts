import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Application from 'expo-application';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

const API_BASE = process.env.EXPO_PUBLIC_BACKEND_URL || '';

// Get unique device ID
export const getDeviceId = async (): Promise<string> => {
  let deviceId = await AsyncStorage.getItem('timer_run_device_id');
  
  if (!deviceId) {
    // Generate a unique ID based on platform
    if (Platform.OS === 'ios') {
      deviceId = Application.getIosIdForVendorAsync ? 
        await Application.getIosIdForVendorAsync() || '' : '';
    }
    
    if (!deviceId || Platform.OS === 'android' || Platform.OS === 'web') {
      // Generate random UUID
      deviceId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
    }
    
    await AsyncStorage.setItem('timer_run_device_id', deviceId);
  }
  
  return deviceId;
};

// Sync data to cloud
export const syncToCloud = async (data: any): Promise<{ success: boolean; message?: string }> => {
  try {
    const deviceId = await getDeviceId();
    
    const response = await fetch(`${API_BASE}/api/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        device_id: deviceId,
        data: data,
        timestamp: Date.now()
      })
    });
    
    if (!response.ok) {
      throw new Error('Sync failed');
    }
    
    const result = await response.json();
    return { success: result.success, message: result.message };
  } catch (error) {
    console.error('Sync error:', error);
    return { success: false, message: 'Sync failed - data saved locally' };
  }
};

// Get data from cloud
export const getFromCloud = async (): Promise<{ success: boolean; data?: any; message?: string }> => {
  try {
    const deviceId = await getDeviceId();
    
    const response = await fetch(`${API_BASE}/api/sync/${deviceId}`);
    
    if (!response.ok) {
      throw new Error('Failed to get cloud data');
    }
    
    const result = await response.json();
    return { success: result.success, data: result.data, message: result.message };
  } catch (error) {
    console.error('Get cloud data error:', error);
    return { success: false, message: 'Failed to retrieve cloud data' };
  }
};

// Check subscription status
export const checkSubscriptionStatus = async (): Promise<{ isPro: boolean; expiresAt?: number }> => {
  try {
    const deviceId = await getDeviceId();
    
    const response = await fetch(`${API_BASE}/api/stripe/subscription-status/${deviceId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });
    
    if (!response.ok) {
      console.log('Subscription check failed, defaulting to free');
      return { isPro: false };
    }
    
    const result = await response.json();
    return { isPro: result.is_pro || false, expiresAt: result.expires_at };
  } catch (error) {
    console.log('Subscription check error (offline mode):', error);
    return { isPro: false };
  }
};

// Create checkout session
export const createCheckoutSession = async (priceId: string): Promise<{ checkoutUrl?: string; error?: string }> => {
  try {
    const deviceId = await getDeviceId();
    
    const response = await fetch(`${API_BASE}/api/stripe/create-checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        device_id: deviceId,
        price_id: priceId,
        success_url: `${API_BASE}/pro?success=true`,
        cancel_url: `${API_BASE}/pro?canceled=true`
      })
    });
    
    if (!response.ok) {
      throw new Error('Failed to create checkout session');
    }
    
    const result = await response.json();
    return { checkoutUrl: result.checkout_url };
  } catch (error) {
    console.error('Checkout error:', error);
    return { error: 'Failed to create checkout session' };
  }
};
