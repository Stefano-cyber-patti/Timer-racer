import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView, 
  FlatList,
  Alert,
  ActivityIndicator,
  Platform,
  Modal
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useAppStore } from '../src/store/appStore';
import { usePurchaseStore } from '../src/store/purchaseStore';
import { storeProducts, StoreProduct, getProductsByLanguage } from '../src/store/storeData';

type LanguageFilter = 'all' | 'en' | 'it' | 'bi';
type DaysFilter = 'all' | '2' | '3' | '4' | '5' | '6';

export default function StoreScreen() {
  const router = useRouter();
  const { theme, t, language } = useAppStore();
  const { purchasedProducts, isPurchased, addPurchase, loadPurchases } = usePurchaseStore();
  
  const [languageFilter, setLanguageFilter] = useState<LanguageFilter>('all');
  const [daysFilter, setDaysFilter] = useState<DaysFilter>('all');
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [isDownloading, setIsDownloading] = useState<string | null>(null);

  const isItalian = language === 'it';

  useEffect(() => {
    loadPurchases();
  }, []);

  // Filter products
  const filteredProducts = storeProducts.filter(product => {
    const langMatch = languageFilter === 'all' || product.language === languageFilter;
    const daysMatch = daysFilter === 'all' || product.tags.some(tag => 
      tag.includes(`${daysFilter} day`) || tag.includes(`${daysFilter} giorn`)
    );
    return langMatch && daysMatch;
  });

  // Group by language for display
  const groupedProducts = {
    en: filteredProducts.filter(p => p.language === 'en'),
    it: filteredProducts.filter(p => p.language === 'it'),
    bi: filteredProducts.filter(p => p.language === 'bi')
  };

  const handlePurchase = async (product: StoreProduct) => {
    setIsPurchasing(true);
    
    try {
      // In production, this would integrate with expo-in-app-purchases
      // For now, we simulate the purchase flow
      
      if (Platform.OS === 'web') {
        // Web simulation - in production, redirect to web payment
        Alert.alert(
          isItalian ? 'Acquisto' : 'Purchase',
          isItalian 
            ? `Vuoi acquistare "${product.name}" per ${product.price}?`
            : `Do you want to purchase "${product.name}" for ${product.price}?`,
          [
            { text: isItalian ? 'Annulla' : 'Cancel', style: 'cancel' },
            { 
              text: isItalian ? 'Acquista' : 'Buy',
              onPress: async () => {
                // Simulate successful purchase
                await addPurchase(product.id, `web_${Date.now()}`);
                Alert.alert(
                  '✅ ' + (isItalian ? 'Acquisto completato!' : 'Purchase complete!'),
                  isItalian 
                    ? 'Ora puoi scaricare il tuo planner.'
                    : 'You can now download your planner.'
                );
              }
            }
          ]
        );
      } else {
        // Native - would use expo-in-app-purchases
        // For demo purposes, simulate purchase
        Alert.alert(
          isItalian ? 'Acquisto In-App' : 'In-App Purchase',
          isItalian 
            ? `Conferma acquisto di "${product.name}" per ${product.price}`
            : `Confirm purchase of "${product.name}" for ${product.price}`,
          [
            { text: isItalian ? 'Annulla' : 'Cancel', style: 'cancel' },
            { 
              text: isItalian ? 'Conferma' : 'Confirm',
              onPress: async () => {
                await addPurchase(product.id, `native_${Date.now()}`);
                Alert.alert('✅', isItalian ? 'Acquisto completato!' : 'Purchase complete!');
              }
            }
          ]
        );
      }
    } catch (error) {
      console.error('Purchase error:', error);
      Alert.alert(
        isItalian ? 'Errore' : 'Error',
        isItalian ? 'Acquisto non riuscito. Riprova.' : 'Purchase failed. Please try again.'
      );
    } finally {
      setIsPurchasing(false);
      setSelectedProduct(null);
    }
  };

  const handleDownload = async (product: StoreProduct) => {
    if (!isPurchased(product.id)) {
      Alert.alert(
        isItalian ? 'Non acquistato' : 'Not purchased',
        isItalian ? 'Devi prima acquistare questo prodotto.' : 'You need to purchase this product first.'
      );
      return;
    }

    setIsDownloading(product.id);

    try {
      // In production, this would download from your server
      // For now, we'll share the bundled asset or show a success message
      
      const fileUri = `${FileSystem.documentDirectory}${product.fileName}`;
      
      // Check if sharing is available
      const canShare = await Sharing.isAvailableAsync();
      
      if (canShare) {
        // In production, you would first download the file from your server
        // await FileSystem.downloadAsync(serverUrl + product.fileName, fileUri);
        // await Sharing.shareAsync(fileUri);
        
        Alert.alert(
          '📄 ' + product.name,
          isItalian 
            ? `Il file "${product.fileName}" è pronto!\n\nIn produzione, il PDF verrà scaricato e aperto automaticamente.`
            : `File "${product.fileName}" is ready!\n\nIn production, the PDF will be downloaded and opened automatically.`
        );
      } else {
        Alert.alert(
          isItalian ? 'Download' : 'Download',
          isItalian 
            ? `File: ${product.fileName}\n\nIl download sarà disponibile nella versione pubblicata.`
            : `File: ${product.fileName}\n\nDownload will be available in the published version.`
        );
      }
    } catch (error) {
      console.error('Download error:', error);
      Alert.alert(
        isItalian ? 'Errore' : 'Error',
        isItalian ? 'Download non riuscito.' : 'Download failed.'
      );
    } finally {
      setIsDownloading(null);
    }
  };

  const renderProductCard = (product: StoreProduct) => {
    const owned = isPurchased(product.id);
    const downloading = isDownloading === product.id;

    return (
      <TouchableOpacity
        key={product.id}
        style={[styles.productCard, { backgroundColor: theme.background, borderColor: product.color + '40' }]}
        onPress={() => owned ? handleDownload(product) : setSelectedProduct(product)}
        activeOpacity={0.7}
      >
        {/* Icon */}
        <View style={[styles.productIcon, { backgroundColor: product.color + '20' }]}>
          <Ionicons name={product.icon as any} size={28} color={product.color} />
        </View>

        {/* Info */}
        <View style={styles.productInfo}>
          <Text style={[styles.productName, { color: theme.primary }]} numberOfLines={1}>
            {product.name}
          </Text>
          <Text style={[styles.productDesc, { color: theme.primary + '70' }]} numberOfLines={2}>
            {product.description}
          </Text>
          <View style={styles.productTags}>
            {product.tags.slice(0, 2).map((tag, i) => (
              <View key={i} style={[styles.tag, { backgroundColor: product.color + '15' }]}>
                <Text style={[styles.tagText, { color: product.color }]}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Price / Status */}
        <View style={styles.productAction}>
          {owned ? (
            <TouchableOpacity 
              style={[styles.downloadBtn, { backgroundColor: '#10B981' }]}
              onPress={() => handleDownload(product)}
              disabled={downloading}
            >
              {downloading ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <>
                  <Ionicons name="download-outline" size={16} color="#FFF" />
                  <Text style={styles.downloadText}>
                    {isItalian ? 'Scarica' : 'Download'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          ) : (
            <View style={[styles.priceBtn, { backgroundColor: product.color }]}>
              <Text style={styles.priceText}>{product.price}</Text>
            </View>
          )}
        </View>

        {/* Owned badge */}
        {owned && (
          <View style={styles.ownedBadge}>
            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderSection = (title: string, products: StoreProduct[], icon: string, color: string) => {
    if (products.length === 0) return null;
    
    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionIcon, { backgroundColor: color + '20' }]}>
            <Ionicons name={icon as any} size={20} color={color} />
          </View>
          <Text style={[styles.sectionTitle, { color: theme.primary }]}>{title}</Text>
          <Text style={[styles.sectionCount, { color: theme.primary + '50' }]}>
            ({products.length})
          </Text>
        </View>
        {products.map(renderProductCard)}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.primary + '20' }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={theme.primary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Ionicons name="storefront-outline" size={24} color={theme.primary} />
          <Text style={[styles.headerTitle, { color: theme.primary }]}>Store</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.cartBtn}>
            <Ionicons name="bag-outline" size={24} color={theme.primary} />
            {purchasedProducts.length > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{purchasedProducts.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        {/* Language Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          {[
            { key: 'all', label: isItalian ? 'Tutte' : 'All', icon: 'apps-outline' },
            { key: 'en', label: 'English', icon: 'language-outline' },
            { key: 'it', label: 'Italiano', icon: 'language-outline' },
            { key: 'bi', label: 'Bilingual', icon: 'globe-outline' }
          ].map((filter) => (
            <TouchableOpacity
              key={filter.key}
              style={[
                styles.filterChip,
                { borderColor: theme.primary + '30' },
                languageFilter === filter.key && { backgroundColor: theme.primary, borderColor: theme.primary }
              ]}
              onPress={() => setLanguageFilter(filter.key as LanguageFilter)}
            >
              <Ionicons 
                name={filter.icon as any} 
                size={14} 
                color={languageFilter === filter.key ? theme.background : theme.primary} 
              />
              <Text style={[
                styles.filterText,
                { color: languageFilter === filter.key ? theme.background : theme.primary }
              ]}>
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Days Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          {[
            { key: 'all', label: isItalian ? 'Tutti i giorni' : 'All days' },
            { key: '2', label: '2 ' + (isItalian ? 'giorni' : 'days') },
            { key: '3', label: '3 ' + (isItalian ? 'giorni' : 'days') },
            { key: '4', label: '4 ' + (isItalian ? 'giorni' : 'days') },
            { key: '5', label: '5 ' + (isItalian ? 'giorni' : 'days') },
            { key: '6', label: '6 ' + (isItalian ? 'giorni' : 'days') }
          ].map((filter) => (
            <TouchableOpacity
              key={filter.key}
              style={[
                styles.filterChip,
                styles.filterChipSmall,
                { borderColor: theme.primary + '30' },
                daysFilter === filter.key && { backgroundColor: '#F97316', borderColor: '#F97316' }
              ]}
              onPress={() => setDaysFilter(filter.key as DaysFilter)}
            >
              <Text style={[
                styles.filterText,
                { color: daysFilter === filter.key ? '#FFF' : theme.primary }
              ]}>
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Products */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Stats Banner */}
        <View style={[styles.statsBanner, { backgroundColor: theme.primary + '08' }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: theme.primary }]}>{storeProducts.length}</Text>
            <Text style={[styles.statLabel, { color: theme.primary + '60' }]}>
              {isItalian ? 'Planner' : 'Planners'}
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.primary + '20' }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: '#10B981' }]}>{purchasedProducts.length}</Text>
            <Text style={[styles.statLabel, { color: theme.primary + '60' }]}>
              {isItalian ? 'Acquistati' : 'Owned'}
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.primary + '20' }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: '#F97316' }]}>€0.99</Text>
            <Text style={[styles.statLabel, { color: theme.primary + '60' }]}>
              {isItalian ? 'Ciascuno' : 'Each'}
            </Text>
          </View>
        </View>

        {/* Grouped Products */}
        {languageFilter === 'all' ? (
          <>
            {renderSection(
              '🇬🇧 English Planners',
              groupedProducts.en,
              'language-outline',
              '#3B82F6'
            )}
            {renderSection(
              '🇮🇹 Planner Italiani',
              groupedProducts.it,
              'language-outline',
              '#10B981'
            )}
            {renderSection(
              '🌍 Bilingual / Bilingue',
              groupedProducts.bi,
              'globe-outline',
              '#6366F1'
            )}
          </>
        ) : (
          <View style={styles.section}>
            {filteredProducts.map(renderProductCard)}
          </View>
        )}

        {filteredProducts.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="search-outline" size={48} color={theme.primary + '30'} />
            <Text style={[styles.emptyText, { color: theme.primary + '60' }]}>
              {isItalian ? 'Nessun planner trovato' : 'No planners found'}
            </Text>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Product Detail Modal */}
      <Modal
        visible={selectedProduct !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedProduct(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
            {selectedProduct && (
              <>
                <View style={[styles.modalIcon, { backgroundColor: selectedProduct.color + '20' }]}>
                  <Ionicons name={selectedProduct.icon as any} size={40} color={selectedProduct.color} />
                </View>
                
                <Text style={[styles.modalTitle, { color: theme.primary }]}>
                  {selectedProduct.name}
                </Text>
                
                <Text style={[styles.modalDesc, { color: theme.primary + '70' }]}>
                  {selectedProduct.description}
                </Text>

                <View style={styles.modalTags}>
                  {selectedProduct.tags.map((tag, i) => (
                    <View key={i} style={[styles.tag, { backgroundColor: selectedProduct.color + '15' }]}>
                      <Text style={[styles.tagText, { color: selectedProduct.color }]}>{tag}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.modalPrice}>
                  <Text style={[styles.modalPriceLabel, { color: theme.primary + '60' }]}>
                    {isItalian ? 'Prezzo' : 'Price'}
                  </Text>
                  <Text style={[styles.modalPriceValue, { color: selectedProduct.color }]}>
                    {selectedProduct.price}
                  </Text>
                </View>

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={[styles.modalBtn, styles.modalBtnCancel, { borderColor: theme.primary + '30' }]}
                    onPress={() => setSelectedProduct(null)}
                  >
                    <Text style={[styles.modalBtnText, { color: theme.primary }]}>
                      {isItalian ? 'Annulla' : 'Cancel'}
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[styles.modalBtn, styles.modalBtnBuy, { backgroundColor: selectedProduct.color }]}
                    onPress={() => handlePurchase(selectedProduct)}
                    disabled={isPurchasing}
                  >
                    {isPurchasing ? (
                      <ActivityIndicator size="small" color="#FFF" />
                    ) : (
                      <>
                        <Ionicons name="cart-outline" size={18} color="#FFF" />
                        <Text style={styles.modalBtnTextWhite}>
                          {isItalian ? 'Acquista' : 'Buy Now'}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    padding: 4,
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cartBtn: {
    padding: 4,
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#F97316',
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  filtersContainer: {
    paddingVertical: 8,
  },
  filterRow: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
    gap: 4,
  },
  filterChipSmall: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  statsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 30,
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  sectionIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  sectionCount: {
    fontSize: 14,
  },
  productCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    position: 'relative',
  },
  productIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productInfo: {
    flex: 1,
    marginLeft: 12,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  productDesc: {
    fontSize: 11,
    marginBottom: 6,
    lineHeight: 14,
  },
  productTags: {
    flexDirection: 'row',
    gap: 4,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '500',
  },
  productAction: {
    marginLeft: 8,
  },
  priceBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  priceText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  downloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 4,
  },
  downloadText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '600',
  },
  ownedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    alignItems: 'center',
  },
  modalIcon: {
    width: 80,
    height: 80,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalDesc: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  modalTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20,
  },
  modalPrice: {
    alignItems: 'center',
    marginBottom: 24,
  },
  modalPriceLabel: {
    fontSize: 12,
  },
  modalPriceValue: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  modalBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
  },
  modalBtnCancel: {
    borderWidth: 1,
  },
  modalBtnBuy: {
  },
  modalBtnText: {
    fontSize: 16,
    fontWeight: '600',
  },
  modalBtnTextWhite: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
