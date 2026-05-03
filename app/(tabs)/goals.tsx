import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useGlobalStore } from '@/hooks/zustend';
import type { Goal } from '@/types';
import { storageService } from '@/utils/storage';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

export default function GoalsScreen() {
  const darkMode = useGlobalStore((state) => state.darkMode);
  const colors = Colors[darkMode ? 'dark' : 'light'];
  const listGoals = useGlobalStore((state) => state.listGoals);
  const setListGoals = useGlobalStore((state) => state.setListGoals);
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  // Always reload from storage on mount.
  useEffect(() => {
    loadGoals();
  }, []);

  // Reload goals from storage and update global store.
  const loadGoals = useCallback(async () => {
    try {
      const savedGoals = await storageService.getGoals();
      setListGoals(savedGoals.sort((a, b) => b.createdAt - a.createdAt));
    } catch (_) {
      setListGoals([]);
    }
  }, [setListGoals]);

  // Modal to add new goal
  const openAddModal = useCallback(() => {
    setEditingGoal(null);
    setTitle('');
    setDescription('');
    setModalVisible(true);
  }, []);

  // Modal to edit an existing goal
  const openEditModal = useCallback((goal: Goal) => {
    setEditingGoal(goal);
    setTitle(goal.title);
    setDescription(goal.description || '');
    setModalVisible(true);
  }, []);

  // Save (add or edit) goal locally and to storage.
  const saveGoal = useCallback(async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a goal title');
      return;
    }
    try {
      // If editing, replace in storage. If new, add.
      let updatedGoals: Goal[];
      let newGoal: Goal;
      if (editingGoal) {
        newGoal = {
          ...editingGoal,
          title: title.trim(),
          description: description.trim() || undefined,
        };
        // Replace old with edited goal
        updatedGoals = listGoals.map(g => g.id === editingGoal.id ? newGoal : g);
      } else {
        newGoal = {
          id: Date.now().toString(),
          title: title.trim(),
          description: description.trim() || undefined,
          completed: false,
          createdAt: Date.now(),
        };
        updatedGoals = [newGoal, ...listGoals];
      }

      setListGoals(updatedGoals.sort((a, b) => b.createdAt - a.createdAt));
      setModalVisible(false);
      setTitle('');
      setDescription('');
      setEditingGoal(null);
      Haptics?.notificationAsync?.(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      Alert.alert('Error', 'Failed to save goal. Please try again.');
    }
  }, [title, description, editingGoal, listGoals, setListGoals]);

  // Toggle goal complete/incomplete
  const toggleGoalComplete = useCallback(async (goal: Goal) => {
    Haptics?.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const updatedGoal: Goal = {
        ...goal,
        completed: !goal.completed,
        completedAt: !goal.completed ? Date.now() : undefined,
      };
      const newGoals = listGoals.map(g => g.id === goal.id ? updatedGoal : g);
      setListGoals(newGoals.sort((a, b) => b.createdAt - a.createdAt));
    } catch (error) {
      Alert.alert('Error', 'Failed to update goal. Please try again.');
    }
  }, [listGoals, setListGoals]);

  // Delete a goal after confirmation
  const deleteGoal = useCallback((goalId: string) => {
    Alert.alert(
      'Delete Goal',
      'Are you sure you want to delete this goal?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            // @ts-ignore
            setListGoals((prevGoals: Goal[]) => {
              const newGoals = prevGoals.filter((g: Goal) => g.id !== goalId).sort((a: Goal, b: Goal) => b.createdAt - a.createdAt);
              Haptics?.notificationAsync?.(Haptics.NotificationFeedbackType.Success);
              // If editing deleted goal, close modal and reset fields
              if (editingGoal?.id === goalId) {
                setModalVisible(false);
                setEditingGoal(null);
                setTitle('');
                setDescription('');
              }
              return newGoals;
            });
          },
        },
      ]
    );
  }, [editingGoal, setListGoals]);

  const activeGoals = listGoals.filter(g => !g.completed);
  const completedGoals = listGoals.filter(g => g.completed);

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.tint }]}
        onPress={openAddModal}
      >
        <ThemedText style={styles.fabText}>+</ThemedText>
      </TouchableOpacity>

      <ScrollView style={styles.contentWithFab}>
        {activeGoals.length === 0 && completedGoals.length === 0 && (
          <ThemedView style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <ThemedText style={styles.emptyStateIcon}>🎯</ThemedText>
            <ThemedText style={[styles.emptyStateText, { color: colors.icon }]}>
              No goals yet. Tap the + button to add your first goal!
            </ThemedText>
          </ThemedView>
        )}

        {activeGoals.length > 0 && (
          <ThemedView style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Active Goals ({activeGoals.length})
            </ThemedText>
            {activeGoals.map((goal) => (
              <View
                key={goal.id}
                style={[styles.goalCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <TouchableOpacity
                  style={styles.checkbox}
                  onPress={() => toggleGoalComplete(goal)}
                  hitSlop={8}
                >
                  <View style={[styles.checkboxInner, { borderColor: colors.tint }]}>
                    {goal.completed && (
                      <View style={[styles.checkboxFilled, { backgroundColor: colors.tint }]} />
                    )}
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.goalContent}
                  activeOpacity={0.7}
                  onLongPress={() => openEditModal(goal)}
                  onPress={() => openEditModal(goal)}
                >
                  <ThemedText style={[styles.goalTitle, { color: colors.text }]}>
                    {goal.title}
                  </ThemedText>
                  {goal.description && (
                    <ThemedText style={[styles.goalDescription, { color: colors.icon }]}>
                      {goal.description}
                    </ThemedText>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => deleteGoal(goal.id)}
                >
                  <ThemedText style={styles.deleteButtonText}>🗑️</ThemedText>
                </TouchableOpacity>
              </View>
            ))}
          </ThemedView>
        )}

        {completedGoals.length > 0 && (
          <ThemedView style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Completed Goals ({completedGoals.length})
            </ThemedText>
            {completedGoals.map((goal) => (
              <View
                key={goal.id}
                style={[styles.goalCard, styles.goalCardCompleted, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <TouchableOpacity
                  style={styles.checkbox}
                  onPress={() => toggleGoalComplete(goal)}
                  hitSlop={8}
                >
                  <View style={[styles.checkboxInner, { borderColor: colors.success }]}>
                    <View style={[styles.checkboxFilled, { backgroundColor: colors.success }]} />
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.goalContent}
                  activeOpacity={0.7}
                  onLongPress={() => openEditModal(goal)}
                  onPress={() => openEditModal(goal)}
                >
                  <ThemedText style={[styles.goalTitle, styles.goalTitleCompleted, { color: colors.icon }]}>
                    {goal.title}
                  </ThemedText>
                  {goal.description && (
                    <ThemedText style={[styles.goalDescription, { color: colors.icon }]}>
                      {goal.description}
                    </ThemedText>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => deleteGoal(goal.id)}
                >
                  <ThemedText style={styles.deleteButtonText}>🗑️</ThemedText>
                </TouchableOpacity>
              </View>
            ))}
          </ThemedView>
        )}
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <ThemedView style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <ThemedText style={[styles.modalCancelButton, { color: colors.icon }]}>Cancel</ThemedText>
            </TouchableOpacity>
            <ThemedText type="subtitle">
              {editingGoal ? 'Edit Goal' : 'New Goal'}
            </ThemedText>
            <TouchableOpacity onPress={saveGoal}>
              <ThemedText style={[styles.modalSaveButton, { color: colors.tint }]}>Save</ThemedText>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} keyboardShouldPersistTaps="handled">
            <ThemedText style={[styles.label, { color: colors.text }]}>Title *</ThemedText>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              value={title}
              onChangeText={setTitle}
              placeholder="What do you want to achieve?"
              placeholderTextColor={colors.icon}
            />

            <ThemedText style={[styles.label, { color: colors.text }]}>Description (Optional)</ThemedText>
            <TextInput
              style={[styles.input, styles.textArea, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              value={description}
              onChangeText={setDescription}
              placeholder="Add more details about your goal..."
              placeholderTextColor={colors.icon}
              multiline
              numberOfLines={4}
            />
          </ScrollView>
        </ThemedView>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    zIndex: 999,
  },
  fabText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
  },
  contentWithFab: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  emptyState: {
    padding: 40,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    marginTop: 40,
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  goalCardCompleted: {
    opacity: 0.6,
  },
  checkbox: {
    marginRight: 12,
  },
  checkboxInner: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxFilled: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  goalContent: {
    flex: 1,
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  goalTitleCompleted: {
    textDecorationLine: 'line-through',
  },
  goalDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  deleteButton: {
    padding: 8,
  },
  deleteButtonText: {
    fontSize: 20,
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
  },
  modalCancelButton: {
    fontSize: 16,
  },
  modalSaveButton: {
    fontSize: 16,
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    fontSize: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
});
