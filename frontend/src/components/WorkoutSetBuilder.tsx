import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, Modal, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/appStore';
import { TimerItem, WorkoutSet, workoutTemplates } from '../store/workoutStore';

interface WorkoutSetBuilderProps {
  visible: boolean;
  onClose: () => void;
  onSave: (set: Omit<WorkoutSet, 'id' | 'createdAt'>) => void;
  initialSet?: WorkoutSet;
}

const generateId = () => Math.random().toString(36).substring(2, 15);

const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins > 0) {
    return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
  }
  return `${secs}s`;
};

export const WorkoutSetBuilder: React.FC<WorkoutSetBuilderProps> = ({
  visible,
  onClose,
  onSave,
  initialSet
}) => {
  const { theme, t } = useAppStore();
  const [name, setName] = useState(initialSet?.name || '');
  const [rounds, setRounds] = useState(initialSet?.rounds?.toString() || '1');
  const [items, setItems] = useState<TimerItem[]>(initialSet?.items || []);
  const [showTemplates, setShowTemplates] = useState(!initialSet);
  const [editingItem, setEditingItem] = useState<TimerItem | null>(null);
  const [showItemEditor, setShowItemEditor] = useState(false);

  const addItem = (type: 'countdown' | 'pause') => {
    const newItem: TimerItem = {
      id: generateId(),
      type,
      duration: type === 'countdown' ? 30 : 10,
      name: type === 'countdown' ? 'Work' : 'Rest',
      color: type === 'countdown' ? '#EF4444' : '#10B981'
    };
    setItems([...items, newItem]);
  };

  const updateItem = (id: string, data: Partial<TimerItem>) => {
    setItems(items.map(item => item.id === id ? { ...item, ...data } : item));
  };

  const removeItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const newItems = [...items];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex >= 0 && newIndex < items.length) {
      [newItems[index], newItems[newIndex]] = [newItems[newIndex], newItems[index]];
      setItems(newItems);
    }
  };

  const loadTemplate = (templateId: string) => {
    const template = workoutTemplates.find(t => t.id === templateId);
    if (template) {
      setName(template.set.name);
      setRounds(template.set.rounds.toString());
      setItems(template.set.items.map(item => ({ ...item, id: generateId() })));
      setShowTemplates(false);
    }
  };

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a name for the workout');
      return;
    }
    if (items.length === 0) {
      Alert.alert('Error', 'Please add at least one timer');
      return;
    }
    onSave({
      name: name.trim(),
      rounds: parseInt(rounds) || 1,
      items
    });
    onClose();
  };

  const getTotalTime = () => {
    const singleRound = items.reduce((acc, item) => acc + item.duration, 0);
    return singleRound * (parseInt(rounds) || 1);
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={28} color={theme.primary} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: theme.primary }]}>
            {initialSet ? 'Edit Workout' : 'Create Workout'}
          </Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={[styles.saveText, { color: theme.primary }]}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Templates Section */}
          {showTemplates && (
            <View style={styles.templatesSection}>
              <Text style={[styles.sectionTitle, { color: theme.primary }]}>Templates</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {workoutTemplates.map(template => (
                  <TouchableOpacity
                    key={template.id}
                    style={[styles.templateCard, { backgroundColor: theme.primary + '15', borderColor: theme.primary + '30' }]}
                    onPress={() => loadTemplate(template.id)}
                  >
                    <Text style={[styles.templateName, { color: theme.primary }]}>{template.name}</Text>
                    <Text style={[styles.templateDesc, { color: theme.primary + '80' }]}>{template.description}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <TouchableOpacity onPress={() => setShowTemplates(false)}>
                <Text style={[styles.skipText, { color: theme.primary + '60' }]}>Or create from scratch</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Name Input */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.primary }]}>Workout Name</Text>
            <TextInput
              style={[styles.input, { color: theme.primary, borderColor: theme.primary + '40' }]}
              value={name}
              onChangeText={setName}
              placeholder="e.g., Morning HIIT"
              placeholderTextColor={theme.primary + '50'}
            />
          </View>

          {/* Rounds Input */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.primary }]}>Rounds</Text>
            <View style={styles.roundsRow}>
              <TouchableOpacity
                style={[styles.roundBtn, { backgroundColor: theme.primary + '20' }]}
                onPress={() => setRounds(Math.max(1, parseInt(rounds) - 1).toString())}
              >
                <Ionicons name="remove" size={24} color={theme.primary} />
              </TouchableOpacity>
              <TextInput
                style={[styles.roundsInput, { color: theme.primary, borderColor: theme.primary + '40' }]}
                value={rounds}
                onChangeText={setRounds}
                keyboardType="number-pad"
                textAlign="center"
              />
              <TouchableOpacity
                style={[styles.roundBtn, { backgroundColor: theme.primary + '20' }]}
                onPress={() => setRounds((parseInt(rounds) + 1).toString())}
              >
                <Ionicons name="add" size={24} color={theme.primary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Timer Items */}
          <View style={styles.itemsSection}>
            <Text style={[styles.label, { color: theme.primary }]}>Timers</Text>
            
            {items.map((item, index) => (
              <View
                key={item.id}
                style={[styles.timerItem, { backgroundColor: item.color + '20', borderColor: item.color }]}
              >
                <View style={styles.itemLeft}>
                  <View style={[styles.itemIcon, { backgroundColor: item.color }]}>
                    <Ionicons
                      name={item.type === 'countdown' ? 'fitness' : 'pause'}
                      size={18}
                      color="#fff"
                    />
                  </View>
                  <View>
                    <Text style={[styles.itemName, { color: theme.primary }]}>{item.name}</Text>
                    <Text style={[styles.itemDuration, { color: theme.primary + '80' }]}>
                      {formatDuration(item.duration)}
                    </Text>
                  </View>
                </View>
                <View style={styles.itemActions}>
                  <TouchableOpacity onPress={() => moveItem(index, 'up')} disabled={index === 0}>
                    <Ionicons name="chevron-up" size={20} color={index === 0 ? theme.primary + '30' : theme.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => moveItem(index, 'down')} disabled={index === items.length - 1}>
                    <Ionicons name="chevron-down" size={20} color={index === items.length - 1 ? theme.primary + '30' : theme.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => { setEditingItem(item); setShowItemEditor(true); }}>
                    <Ionicons name="pencil" size={18} color={theme.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => removeItem(item.id)}>
                    <Ionicons name="trash-outline" size={18} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            {/* Add Buttons */}
            <View style={styles.addButtons}>
              <TouchableOpacity
                style={[styles.addBtn, { backgroundColor: '#EF4444' + '20', borderColor: '#EF4444' }]}
                onPress={() => addItem('countdown')}
              >
                <Ionicons name="add" size={20} color="#EF4444" />
                <Text style={[styles.addBtnText, { color: '#EF4444' }]}>Add Timer</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.addBtn, { backgroundColor: '#10B981' + '20', borderColor: '#10B981' }]}
                onPress={() => addItem('pause')}
              >
                <Ionicons name="add" size={20} color="#10B981" />
                <Text style={[styles.addBtnText, { color: '#10B981' }]}>Add Pause</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Total Time */}
          {items.length > 0 && (
            <View style={[styles.totalBox, { backgroundColor: theme.primary + '10', borderColor: theme.primary + '30' }]}>
              <Text style={[styles.totalLabel, { color: theme.primary + '80' }]}>Total Time</Text>
              <Text style={[styles.totalTime, { color: theme.primary }]}>
                {formatDuration(getTotalTime())}
              </Text>
              <Text style={[styles.totalDetails, { color: theme.primary + '60' }]}>
                {items.length} timers × {rounds} rounds
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Item Editor Modal */}
        <Modal visible={showItemEditor} transparent animationType="fade">
          <View style={styles.editorOverlay}>
            <View style={[styles.editorContent, { backgroundColor: theme.background }]}>
              <Text style={[styles.editorTitle, { color: theme.primary }]}>Edit Timer</Text>
              
              <TextInput
                style={[styles.input, { color: theme.primary, borderColor: theme.primary + '40', marginBottom: 16 }]}
                value={editingItem?.name || ''}
                onChangeText={(text) => editingItem && setEditingItem({ ...editingItem, name: text })}
                placeholder="Timer name"
                placeholderTextColor={theme.primary + '50'}
              />

              <Text style={[styles.label, { color: theme.primary }]}>Duration (seconds)</Text>
              <View style={styles.durationRow}>
                <TouchableOpacity
                  style={[styles.durationBtn, { backgroundColor: theme.primary + '20' }]}
                  onPress={() => editingItem && setEditingItem({ ...editingItem, duration: Math.max(5, editingItem.duration - 5) })}
                >
                  <Text style={{ color: theme.primary, fontSize: 18 }}>-5</Text>
                </TouchableOpacity>
                <TextInput
                  style={[styles.durationInput, { color: theme.primary, borderColor: theme.primary + '40' }]}
                  value={editingItem?.duration?.toString() || ''}
                  onChangeText={(text) => editingItem && setEditingItem({ ...editingItem, duration: parseInt(text) || 0 })}
                  keyboardType="number-pad"
                  textAlign="center"
                />
                <TouchableOpacity
                  style={[styles.durationBtn, { backgroundColor: theme.primary + '20' }]}
                  onPress={() => editingItem && setEditingItem({ ...editingItem, duration: editingItem.duration + 5 })}
                >
                  <Text style={{ color: theme.primary, fontSize: 18 }}>+5</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.editorButtons}>
                <TouchableOpacity
                  style={[styles.editorBtn, { borderColor: theme.primary }]}
                  onPress={() => setShowItemEditor(false)}
                >
                  <Text style={{ color: theme.primary }}>{t('cancel')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.editorBtn, { backgroundColor: theme.primary }]}
                  onPress={() => {
                    if (editingItem) {
                      updateItem(editingItem.id, editingItem);
                      setShowItemEditor(false);
                    }
                  }}
                >
                  <Text style={{ color: theme.background }}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 50,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  saveText: {
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  templatesSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  templateCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 12,
    minWidth: 150,
  },
  templateName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  templateDesc: {
    fontSize: 12,
  },
  skipText: {
    fontSize: 14,
    marginTop: 12,
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
  },
  roundsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  roundBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundsInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 20,
    fontWeight: 'bold',
    width: 80,
  },
  itemsSection: {
    marginBottom: 20,
  },
  timerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  itemIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
  },
  itemDuration: {
    fontSize: 13,
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  addButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  addBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  addBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  totalBox: {
    alignItems: 'center',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 40,
  },
  totalLabel: {
    fontSize: 14,
  },
  totalTime: {
    fontSize: 32,
    fontWeight: 'bold',
    marginVertical: 4,
  },
  totalDetails: {
    fontSize: 13,
  },
  editorOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 20,
  },
  editorContent: {
    borderRadius: 20,
    padding: 24,
  },
  editorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  durationBtn: {
    width: 50,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  durationInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 20,
    fontWeight: 'bold',
  },
  editorButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  editorBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
});
