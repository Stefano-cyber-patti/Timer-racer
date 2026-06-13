// Store Products Data

export interface StoreProduct {
  id: string;
  name: string;
  description: string;
  price: string;
  priceValue: number;
  currency: string;
  category: 'planner' | 'guide' | 'template' | 'audio';
  language: 'en' | 'it' | 'bi';
  fileName: string;
  icon: string;
  color: string;
  tags: string[];
  preview?: string;
}

export interface PurchasedProduct {
  productId: string;
  purchaseDate: number;
  transactionId?: string;
}

// Planner products based on uploaded files
export const storeProducts: StoreProduct[] = [
  // English Planners
  {
    id: 'planner_en_2days_mo_th',
    name: '2-Day Planner (Mon-Thu)',
    description: 'Weekly planner for Monday and Thursday workout schedule',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'en',
    fileName: 'EN_2days_MO_TH.pdf',
    icon: 'calendar-outline',
    color: '#3B82F6',
    tags: ['2 days', 'Monday', 'Thursday']
  },
  {
    id: 'planner_en_2days_tu_fr',
    name: '2-Day Planner (Tue-Fri)',
    description: 'Weekly planner for Tuesday and Friday workout schedule',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'en',
    fileName: 'EN_2days_TU_FR.pdf',
    icon: 'calendar-outline',
    color: '#3B82F6',
    tags: ['2 days', 'Tuesday', 'Friday']
  },
  {
    id: 'planner_en_3days_mo_we_fr',
    name: '3-Day Planner (Mon-Wed-Fri)',
    description: 'Classic 3-day split workout planner',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'en',
    fileName: 'EN_3days_MO_WE_FR.pdf',
    icon: 'calendar-outline',
    color: '#10B981',
    tags: ['3 days', 'Monday', 'Wednesday', 'Friday']
  },
  {
    id: 'planner_en_3days_mo_we_sa',
    name: '3-Day Planner (Mon-Wed-Sat)',
    description: 'Weekend warrior 3-day workout planner',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'en',
    fileName: 'EN_3days_MO_WE_SA.pdf',
    icon: 'calendar-outline',
    color: '#10B981',
    tags: ['3 days', 'Monday', 'Wednesday', 'Saturday']
  },
  {
    id: 'planner_en_3days_tu_th_sa',
    name: '3-Day Planner (Tue-Thu-Sat)',
    description: 'Alternative 3-day workout schedule',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'en',
    fileName: 'EN_3days_TU_TH_SA.pdf',
    icon: 'calendar-outline',
    color: '#10B981',
    tags: ['3 days', 'Tuesday', 'Thursday', 'Saturday']
  },
  {
    id: 'planner_en_4days_mo_tu_th_fr',
    name: '4-Day Planner (Upper/Lower Split)',
    description: 'Popular 4-day upper/lower body split',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'en',
    fileName: 'EN_4days_MO_TU_TH_FR.pdf',
    icon: 'calendar-outline',
    color: '#F97316',
    tags: ['4 days', 'Monday', 'Tuesday', 'Thursday', 'Friday']
  },
  {
    id: 'planner_en_4days_mo_we_fr_sa',
    name: '4-Day Planner (Alternate)',
    description: '4-day workout with weekend session',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'en',
    fileName: 'EN_4days_MO_WE_FR_SA.pdf',
    icon: 'calendar-outline',
    color: '#F97316',
    tags: ['4 days', 'Monday', 'Wednesday', 'Friday', 'Saturday']
  },
  {
    id: 'planner_en_5days',
    name: '5-Day Planner (Full Week)',
    description: 'Comprehensive 5-day workout program',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'en',
    fileName: 'EN_5days_MO_TU_WE_TH_FR.pdf',
    icon: 'calendar-outline',
    color: '#8B5CF6',
    tags: ['5 days', 'weekdays']
  },
  {
    id: 'planner_en_6days',
    name: '6-Day Planner (Advanced)',
    description: 'Advanced 6-day training split',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'en',
    fileName: 'EN_6days_MO_TU_WE_TH_FR_SA.pdf',
    icon: 'calendar-outline',
    color: '#EC4899',
    tags: ['6 days', 'advanced']
  },
  // Italian Planners
  {
    id: 'planner_it_2days_mo_th',
    name: 'Planner 2 Giorni (Lun-Gio)',
    description: 'Planner settimanale per allenamento Lunedì e Giovedì',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'it',
    fileName: 'IT_2days_MO_TH-1.pdf',
    icon: 'calendar-outline',
    color: '#3B82F6',
    tags: ['2 giorni', 'Lunedì', 'Giovedì']
  },
  {
    id: 'planner_it_2days_tu_fr',
    name: 'Planner 2 Giorni (Mar-Ven)',
    description: 'Planner settimanale per allenamento Martedì e Venerdì',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'it',
    fileName: 'IT_2days_TU_FR-1.pdf',
    icon: 'calendar-outline',
    color: '#3B82F6',
    tags: ['2 giorni', 'Martedì', 'Venerdì']
  },
  {
    id: 'planner_it_3days_mo_we_sa',
    name: 'Planner 3 Giorni (Lun-Mer-Sab)',
    description: 'Planner 3 giorni con sessione weekend',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'it',
    fileName: 'IT_3days_MO_WE_SA.pdf',
    icon: 'calendar-outline',
    color: '#10B981',
    tags: ['3 giorni', 'Lunedì', 'Mercoledì', 'Sabato']
  },
  {
    id: 'planner_it_3days_tu_th_sa',
    name: 'Planner 3 Giorni (Mar-Gio-Sab)',
    description: 'Planner alternativo 3 giorni',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'it',
    fileName: 'IT_3days_TU_TH_SA.pdf',
    icon: 'calendar-outline',
    color: '#10B981',
    tags: ['3 giorni', 'Martedì', 'Giovedì', 'Sabato']
  },
  {
    id: 'planner_it_4days_mo_tu_th_fr',
    name: 'Planner 4 Giorni (Upper/Lower)',
    description: 'Split 4 giorni upper/lower body',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'it',
    fileName: 'IT_4days_MO_TU_TH_FR.pdf',
    icon: 'calendar-outline',
    color: '#F97316',
    tags: ['4 giorni', 'Lunedì', 'Martedì', 'Giovedì', 'Venerdì']
  },
  {
    id: 'planner_it_4days_mo_we_fr_sa',
    name: 'Planner 4 Giorni (Alternativo)',
    description: 'Planner 4 giorni con weekend',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'it',
    fileName: 'IT_4days_MO_WE_FR_SA.pdf',
    icon: 'calendar-outline',
    color: '#F97316',
    tags: ['4 giorni', 'Lunedì', 'Mercoledì', 'Venerdì', 'Sabato']
  },
  {
    id: 'planner_it_5days',
    name: 'Planner 5 Giorni (Settimana Completa)',
    description: 'Programma completo 5 giorni',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'it',
    fileName: 'IT_5days_MO_TU_WE_TH_FR.pdf',
    icon: 'calendar-outline',
    color: '#8B5CF6',
    tags: ['5 giorni', 'feriali']
  },
  {
    id: 'planner_it_6days',
    name: 'Planner 6 Giorni (Avanzato)',
    description: 'Split avanzato 6 giorni',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'it',
    fileName: 'IT_6days_MO_TU_WE_TH_FR_SA.pdf',
    icon: 'calendar-outline',
    color: '#EC4899',
    tags: ['6 giorni', 'avanzato']
  },
  // Bilingual Planners
  {
    id: 'planner_bi_2days_mo_th',
    name: 'Planner 2 Days / 2 Giorni (Mon-Thu)',
    description: 'Bilingual planner EN/IT - Monday & Thursday',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'bi',
    fileName: 'BI_2days_MO_TH.pdf',
    icon: 'globe-outline',
    color: '#6366F1',
    tags: ['bilingual', '2 days', '2 giorni']
  },
  {
    id: 'planner_bi_2days_tu_fr',
    name: 'Planner 2 Days / 2 Giorni (Tue-Fri)',
    description: 'Bilingual planner EN/IT - Tuesday & Friday',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'bi',
    fileName: 'BI_2days_TU_FR.pdf',
    icon: 'globe-outline',
    color: '#6366F1',
    tags: ['bilingual', '2 days', '2 giorni']
  },
  {
    id: 'planner_bi_3days_mo_we_fr',
    name: 'Planner 3 Days / 3 Giorni (Mon-Wed-Fri)',
    description: 'Bilingual planner EN/IT - Classic 3-day split',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'bi',
    fileName: 'BI_3days_MO_WE_FR.pdf',
    icon: 'globe-outline',
    color: '#6366F1',
    tags: ['bilingual', '3 days', '3 giorni']
  },
  {
    id: 'planner_bi_3days_mo_we_sa',
    name: 'Planner 3 Days / 3 Giorni (Mon-Wed-Sat)',
    description: 'Bilingual planner EN/IT - Weekend warrior',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'bi',
    fileName: 'BI_3days_MO_WE_SA.pdf',
    icon: 'globe-outline',
    color: '#6366F1',
    tags: ['bilingual', '3 days', '3 giorni']
  },
  {
    id: 'planner_bi_3days_tu_th_sa',
    name: 'Planner 3 Days / 3 Giorni (Tue-Thu-Sat)',
    description: 'Bilingual planner EN/IT - Alternative split',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'bi',
    fileName: 'BI_3days_TU_TH_SA.pdf',
    icon: 'globe-outline',
    color: '#6366F1',
    tags: ['bilingual', '3 days', '3 giorni']
  },
  {
    id: 'planner_bi_4days_mo_tu_th_fr',
    name: 'Planner 4 Days / 4 Giorni (Upper/Lower)',
    description: 'Bilingual planner EN/IT - 4-day split',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'bi',
    fileName: 'BI_4days_MO_TU_TH_FR.pdf',
    icon: 'globe-outline',
    color: '#6366F1',
    tags: ['bilingual', '4 days', '4 giorni']
  },
  {
    id: 'planner_bi_4days_mo_we_fr_sa',
    name: 'Planner 4 Days / 4 Giorni (Alternate)',
    description: 'Bilingual planner EN/IT - 4-day with weekend',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'bi',
    fileName: 'BI_4days_MO_WE_FR_SA.pdf',
    icon: 'globe-outline',
    color: '#6366F1',
    tags: ['bilingual', '4 days', '4 giorni']
  },
  {
    id: 'planner_bi_5days',
    name: 'Planner 5 Days / 5 Giorni (Full Week)',
    description: 'Bilingual planner EN/IT - 5-day program',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'bi',
    fileName: 'BI_5days_MO_TU_WE_TH_FR.pdf',
    icon: 'globe-outline',
    color: '#6366F1',
    tags: ['bilingual', '5 days', '5 giorni']
  },
  {
    id: 'planner_bi_6days',
    name: 'Planner 6 Days / 6 Giorni (Advanced)',
    description: 'Bilingual planner EN/IT - 6-day advanced',
    price: '€0.99',
    priceValue: 0.99,
    currency: 'EUR',
    category: 'planner',
    language: 'bi',
    fileName: 'BI_6days_MO_TU_WE_TH_FR_SA.pdf',
    icon: 'globe-outline',
    color: '#6366F1',
    tags: ['bilingual', '6 days', '6 giorni']
  }
];

// Product IDs for Google Play / App Store (must match console configuration)
export const IAP_PRODUCT_IDS = storeProducts.map(p => p.id);

export const getProductsByLanguage = (lang: 'en' | 'it' | 'bi' | 'all') => {
  if (lang === 'all') return storeProducts;
  return storeProducts.filter(p => p.language === lang);
};

export const getProductsByDays = (days: number) => {
  return storeProducts.filter(p => p.tags.some(t => t.includes(`${days} day`) || t.includes(`${days} giorn`)));
};
