import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useGlobalStore } from '@/hooks/zustend';
import type { Goal } from '@/types';
import Entypo from '@expo/vector-icons/Entypo';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import * as Haptics from 'expo-haptics';
import { useCallback, useRef, useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

type EditingState = { mode: 'add' } | { mode: 'edit', goal: Goal } | null;

export default function GoalsScreen() {
  const listGoals = useGlobalStore(state => state.listGoals);
  const setListGoals = useGlobalStore(state => state.setListGoals);
  const isDarkMode = useGlobalStore((state) => state.darkMode);
  const colors = Colors[isDarkMode ? 'dark' : 'light'];

  // Modal/form state
  const [modalVisible, setModalVisible] = useState(false);
  const [editingState, setEditingState] = useState<EditingState>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const descriptionRef = useRef<TextInput>(null);

  const hasActivePlan = useGlobalStore((state) => state.hasActivePlan);
  const setShowPaywallModal = useGlobalStore((state) => state.setShowPaywallModal);

  // Modal open/close handlers
  const openAddModal = useCallback(() => {


    // check if user has active plan
    if (!hasActivePlan) {
      setShowPaywallModal(new Date().getTime());
      return;
    }

    setEditingState({ mode: 'add' });
    setTitle('');
    setDescription('');
    setModalVisible(true);
  }, [hasActivePlan]);

  const openEditModal = useCallback((goal: Goal) => {
    setEditingState({ mode: 'edit', goal });
    setTitle(goal.title);
    setDescription(goal.description || '');
    setModalVisible(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalVisible(false);
    setEditingState(null);
    setTitle('');
    setDescription('');
  }, []);

  // Save (add/edit) handler
  const handleSave = useCallback(() => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      Alert.alert('Error', 'Please enter a goal title');
      return;
    }

    if (editingState?.mode === 'edit') {
      const updatedGoal: Goal = {
        ...editingState.goal,
        title: trimmedTitle,
        description: description.trim() ? description.trim() : undefined,
      };

      const updatedGoals = listGoals.map(g =>
        g.id === updatedGoal.id ? updatedGoal : g
      );
      setListGoals(updatedGoals.sort((a, b) => b.createdAt - a.createdAt));
    } else {
      const newGoal: Goal = {
        id: Date.now().toString(),
        title: trimmedTitle,
        description: description.trim() ? description.trim() : undefined,
        completed: false,
        createdAt: Date.now(),
      };

      setListGoals([{ ...newGoal }, ...listGoals].sort((a, b) => b.createdAt - a.createdAt));
    }

    setTimeout(() => {
      Haptics?.notificationAsync?.(Haptics.NotificationFeedbackType.Success);
    }, 150);

    closeModal();
  }, [title, description, editingState, listGoals, setListGoals, closeModal]);

  // Complete/incomplete toggle
  const handleToggleComplete = useCallback((goal: Goal) => {
    const updatedGoal: Goal = {
      ...goal,
      completed: !goal.completed,
      completedAt: !goal.completed ? Date.now() : undefined,
    };
    setListGoals(
      listGoals
        .map(g => (g.id === updatedGoal.id ? updatedGoal : g))
        .sort((a, b) => b.createdAt - a.createdAt)
    );

    setTimeout(() => {
      Haptics?.impactAsync?.(Haptics.ImpactFeedbackStyle.Medium);
    }, 75);
  }, [listGoals, setListGoals]);

  // Delete with confirmation (not via outside helper)
  const handleDelete = useCallback((goalId: string) => {
    Alert.alert(
      'Delete Goal',
      'Are you sure you want to delete this goal?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setListGoals(
              listGoals
                .filter(g => g.id !== goalId)
                .sort((a, b) => b.createdAt - a.createdAt)
            );
            setTimeout(() => {
              Haptics?.notificationAsync?.(Haptics.NotificationFeedbackType.Success);
            }, 150);
          },
        },
      ]
    );
  }, [listGoals, setListGoals]);

  const activeGoals = listGoals.filter(g => !g.completed);
  const completedGoals = listGoals.filter(g => g.completed);

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Floating action button */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.tint }]}
        onPress={openAddModal}
        accessibilityRole="button"
        accessibilityLabel="Add new goal"
      >
        <ThemedText style={styles.fabText}>
          <Entypo name="plus" size={24} color="#fff" />
        </ThemedText>
      </TouchableOpacity>

      {/* Goals list */}
      <ScrollView style={styles.contentWithFab} keyboardShouldPersistTaps="handled">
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
            {activeGoals.map(goal => (
              <View
                key={goal.id}
                style={[styles.goalCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                {/* Checkbox */}
                <TouchableOpacity
                  style={styles.checkbox}
                  onPress={() => handleToggleComplete(goal)}
                  hitSlop={8}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: goal.completed }}
                >
                  <View style={[styles.checkboxInner, { borderColor: colors.tint }]}>
                    {goal.completed && (
                      <View style={[styles.checkboxFilled, { backgroundColor: colors.tint }]} />
                    )}
                  </View>
                </TouchableOpacity>
                {/* Content */}
                <TouchableOpacity
                  style={styles.goalContent}
                  activeOpacity={0.8}
                  onPress={() => openEditModal(goal)}
                  accessibilityRole="button"
                  accessibilityLabel={`Edit goal ${goal.title}`}
                >
                  <ThemedText style={[styles.goalTitle, { color: colors.text }]}>
                    {goal.title}
                  </ThemedText>
                  {goal.description ? (
                    <ThemedText style={[styles.goalDescription, { color: colors.icon }]}>
                      {goal.description}
                    </ThemedText>
                  ) : null}
                </TouchableOpacity>
                {/* Delete */}
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(goal.id)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete goal ${goal.title}`}
                >
                  <MaterialCommunityIcons name="trash-can-outline" size={20} color="#F44336" />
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
            {completedGoals.map(goal => (
              <View
                key={goal.id}
                style={[
                  styles.goalCard,
                  styles.goalCardCompleted,
                  { backgroundColor: colors.card, borderColor: colors.border }
                ]}
              >
                {/* Checkbox */}
                <TouchableOpacity
                  style={styles.checkbox}
                  onPress={() => handleToggleComplete(goal)}
                  hitSlop={8}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: goal.completed }}
                >
                  <View style={[styles.checkboxInner, { borderColor: colors.success }]}>
                    <View style={[styles.checkboxFilled, { backgroundColor: colors.success }]} />
                  </View>
                </TouchableOpacity>
                {/* Content */}
                <TouchableOpacity
                  style={styles.goalContent}
                  activeOpacity={0.8}
                  onPress={() => openEditModal(goal)}
                  accessibilityRole="button"
                  accessibilityLabel={`Edit goal ${goal.title}`}
                >
                  <ThemedText style={[styles.goalTitle, styles.goalTitleCompleted, { color: colors.icon }]}>
                    {goal.title}
                  </ThemedText>
                  {goal.description ? (
                    <ThemedText style={[styles.goalDescription, { color: colors.icon }]}>
                      {goal.description}
                    </ThemedText>
                  ) : null}
                </TouchableOpacity>
                {/* Delete */}
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(goal.id)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete goal ${goal.title}`}
                >
                  <MaterialCommunityIcons name="trash-can-outline" size={20} color="#F44336" />
                </TouchableOpacity>
              </View>
            ))}
          </ThemedView>
        )}
      </ScrollView>

      {/* Modal for adding/editing */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={closeModal}
      >
        <ThemedView style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={closeModal}>
              <ThemedText style={[styles.modalCancelButton, { color: colors.icon }]}>Cancel</ThemedText>
            </TouchableOpacity>
            <ThemedText type="subtitle">
              {editingState?.mode === 'edit' ? 'Edit Goal' : 'New Goal'}
            </ThemedText>
            <TouchableOpacity onPress={handleSave}>
              <ThemedText style={[styles.modalSaveButton, { color: colors.tint }]}>Save</ThemedText>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalContent} keyboardShouldPersistTaps="handled">
            <ThemedText style={[styles.label, { color: colors.text }]}>
              Title *
            </ThemedText>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }
              ]}
              value={title}
              onChangeText={setTitle}
              placeholder="What do you want to achieve?"
              placeholderTextColor={colors.icon}
              returnKeyType="next"
              onSubmitEditing={() => descriptionRef.current?.focus()}
              autoFocus
            />
            <ThemedText style={[styles.label, { color: colors.text }]}>
              Description (Optional)
            </ThemedText>
            <TextInput
              ref={descriptionRef}
              style={[
                styles.input,
                styles.textArea,
                { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }
              ]}
              value={description}
              onChangeText={setDescription}
              placeholder="Add more details about your goal..."
              placeholderTextColor={colors.icon}
              multiline
              numberOfLines={4}
              returnKeyType="done"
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
    marginTop: 40,
    fontSize: 48,
    marginBottom: 16,
    lineHeight: 72,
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
