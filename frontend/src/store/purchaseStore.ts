import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PurchasedProduct, StoreProduct } from './storeData';

interface PurchaseState {
  purchasedProducts: PurchasedProduct[];
  isLoading: boolean;
  
  // Actions
  loadPurchases: () => Promise<void>;
  addPurchase: (productId: string, transactionId?: string) => Promise<void>;
  isPurchased: (productId: string) => boolean;
  restorePurchases: () => Promise<void>;
}

export const usePurchaseStore = create<PurchaseState>((set, get) => ({
  purchasedProducts: [],
  isLoading: true,

  loadPurchases: async () => {
    try {
      const saved = await AsyncStorage.getItem('timer_run_purchases');
      if (saved) {
        set({ purchasedProducts: JSON.parse(saved), isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Error loading purchases:', error);
      set({ isLoading: false });
    }
  },

  addPurchase: async (productId: string, transactionId?: string) => {
    const { purchasedProducts } = get();
    
    // Check if already purchased
    if (purchasedProducts.find(p => p.productId === productId)) {
      return;
    }

    const newPurchase: PurchasedProduct = {
      productId,
      purchaseDate: Date.now(),
      transactionId
    };

    const updated = [...purchasedProducts, newPurchase];
    set({ purchasedProducts: updated });
    
    await AsyncStorage.setItem('timer_run_purchases', JSON.stringify(updated));
  },

  isPurchased: (productId: string) => {
    return get().purchasedProducts.some(p => p.productId === productId);
  },

  restorePurchases: async () => {
    // This would integrate with the actual IAP restore functionality
    // For now, it just reloads from AsyncStorage
    await get().loadPurchases();
  }
}));
