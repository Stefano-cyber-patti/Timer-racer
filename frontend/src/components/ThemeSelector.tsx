import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore, colorThemes, ColorTheme } from '../store/appStore';

export const ThemeSelector: React.FC = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const { theme, setTheme, t } = useAppStore();

  const handleSelectTheme = (selectedTheme: ColorTheme) => {
    setTheme(selectedTheme);
    setModalVisible(false);
  };

  return (
    <>
      <TouchableOpacity
        style={[styles.selectorButton, { borderColor: theme.primary }]}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.7}
      >
        <View style={styles.colorPreview}>
          <View style={[styles.colorDot, { backgroundColor: theme.primary }]} />
          <View style={[styles.colorDot, { backgroundColor: theme.secondary === '#000000' ? '#333' : theme.secondary }]} />
        </View>
        <Ionicons name="chevron-down" size={16} color={theme.primary} />
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.primary }]}>
                {t('selectTheme')}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={theme.primary} />
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={colorThemes}
              keyExtractor={(item) => item.id}
              numColumns={2}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.themeItem,
                    { backgroundColor: item.background },
                    item.id === theme.id && styles.selectedTheme
                  ]}
                  onPress={() => handleSelectTheme(item)}
                >
                  <View style={styles.themeColors}>
                    <View style={[styles.themeDot, { backgroundColor: item.primary }]} />
                    <View style={[styles.themeDot, { backgroundColor: item.secondary === '#000000' ? '#333' : item.secondary }]} />
                  </View>
                  <Text style={[styles.themeName, { color: item.primary }]} numberOfLines={1}>
                    {item.name}
                  </Text>
                  {item.id === theme.id && (
                    <View style={[styles.checkmark, { backgroundColor: item.primary }]}>
                      <Ionicons name="checkmark" size={14} color={item.background} />
                    </View>
                  )}
                </TouchableOpacity>
              )}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
              columnWrapperStyle={styles.columnWrapper}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  selectorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  colorPreview: {
    flexDirection: 'row',
    gap: 4,
  },
  colorDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 360,
    maxHeight: '70%',
    borderRadius: 20,
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  listContent: {
    paddingVertical: 8,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 10,
  },
  themeItem: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  selectedTheme: {
    borderColor: 'rgba(255,255,255,0.3)',
  },
  themeColors: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  themeDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  themeName: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  checkmark: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
