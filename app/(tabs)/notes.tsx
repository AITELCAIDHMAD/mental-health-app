import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Confirmation } from '@/components/ui/confirmation';
import { Colors } from '@/constants/theme';
import { useGlobalStore } from '@/hooks/zustend';
import type { Note } from '@/types';
import Entypo from '@expo/vector-icons/Entypo';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { format } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { useCallback, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function NotesScreen() {
  const listNotes: Note[] = useGlobalStore((state) => state.listNotes);
  const setListNotes = useGlobalStore((state) => state.setListNotes);
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  const isDarkMode = useGlobalStore((state) => state.darkMode);
  const colors = Colors[isDarkMode ? 'dark' : 'light'];

  const hasActivePlan = useGlobalStore((state) => state.hasActivePlan);
  const setShowPaywallModal = useGlobalStore((state) => state.setShowPaywallModal);

  const openAddModal = useCallback(() => {
    // check if user has active plan
    if (!hasActivePlan) {
      setShowPaywallModal(new Date().getTime());
      return;
    }
    setEditingNote(null);
    setTitle('');
    setContent('');
    setModalVisible(true);
  }, [hasActivePlan]);

  const openEditModal = useCallback((note: Note) => {
    setEditingNote(note);
    setTitle(note.title);
    setContent(note.content || '');
    setModalVisible(true);
  }, []);

  // Save (add or edit) note using local state as source of truth
  const saveNote = useCallback(() => {
    if (!title.trim() && !content.trim()) {
      Alert.alert('Error', 'Please enter a title or content');
      return;
    }
    let updatedNotes: Note[];
    let newNote: Note;
    const now = Date.now();
    if (editingNote) {
      newNote = {
        ...editingNote,
        title: title.trim() || 'Untitled Note',
        content: content.trim(),
        updatedAt: now,
      };
      updatedNotes = listNotes.map(n => n.id === editingNote.id ? newNote : n);
    } else {
      newNote = {
        id: now.toString(),
        title: title.trim() || 'Untitled Note',
        content: content.trim(),
        createdAt: now,
        updatedAt: now,
      };
      updatedNotes = [newNote, ...listNotes];
    }
    setListNotes(updatedNotes.sort((a, b) => b.updatedAt - a.updatedAt));
    setModalVisible(false);
    setTitle('');
    setContent('');
    setEditingNote(null);
    Haptics?.notificationAsync?.(Haptics.NotificationFeedbackType.Success);
  }, [title, content, editingNote, listNotes]);

  // Delete a note with only local state
  const deleteNote = useCallback((noteId: string) => {
    Confirmation({
      title: 'Delete Note',
      message: 'Are you sure you want to delete this note?',
      onConfirm: () => {
        setListNotes(listNotes.filter(n => n.id !== noteId).sort((a, b) => b.updatedAt - a.updatedAt));
        Haptics?.notificationAsync?.(Haptics.NotificationFeedbackType.Success);
      },
      onCancel: () => { },
    });
  }, [listNotes]);

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.tint }]}
        onPress={openAddModal}
      >
        <ThemedText style={styles.fabText}>
          <Entypo name="plus" size={24} color="white" />
        </ThemedText>
      </TouchableOpacity>
      <ScrollView style={styles.contentWithFab} keyboardShouldPersistTaps="handled">
        {listNotes.length === 0 && (
          <ThemedView style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <ThemedText style={styles.emptyStateIcon}>📝</ThemedText>
            <ThemedText style={[styles.emptyStateText, { color: colors.icon }]}>
              No notes yet. Tap the + button to create your first note!
            </ThemedText>
          </ThemedView>
        )}
        {listNotes.map((note) => (
          <TouchableOpacity
            key={note.id}
            style={[styles.noteCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => openEditModal(note)}
          >
            <View style={styles.noteHeader}>
              <ThemedText style={[styles.noteTitle, { color: colors.text }]} numberOfLines={1}>
                {note.title}
              </ThemedText>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => deleteNote(note.id)}
              >
                <ThemedText style={styles.deleteButtonText}>
                  <MaterialCommunityIcons name="trash-can-outline" size={20} color="#F44336" />
                </ThemedText>
              </TouchableOpacity>
            </View>
            {Boolean(note.content) && (
              <ThemedText style={[styles.notePreview, { color: colors.icon }]} numberOfLines={3}>
                {note.content}
              </ThemedText>
            )}
            <ThemedText style={[styles.noteDate, { color: colors.icon }]}>
              {format(note.updatedAt, 'MMM d, yyyy h:mm a')}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ThemedView style={[styles.modalContainer, { backgroundColor: colors.background }]}>
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <ThemedText style={[styles.modalCancelButton, { color: colors.icon }]}>Cancel</ThemedText>
              </TouchableOpacity>
              <ThemedText type="subtitle">
                {editingNote ? 'Edit Note' : 'New Note'}
              </ThemedText>
              <TouchableOpacity onPress={saveNote}>
                <ThemedText style={[styles.modalSaveButton, { color: colors.tint }]}>Save</ThemedText>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent} keyboardShouldPersistTaps="handled">
              <ThemedText style={[styles.label, { color: colors.text }]}>Title</ThemedText>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                value={title}
                onChangeText={setTitle}
                placeholder="Note title..."
                placeholderTextColor={colors.icon}
                autoFocus={modalVisible}
              />
              <ThemedText style={[styles.label, { color: colors.text }]}>Content</ThemedText>
              <TextInput
                style={[styles.input, styles.textArea, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                value={content}
                onChangeText={setContent}
                placeholder="Write your thoughts here..."
                placeholderTextColor={colors.icon}
                multiline
                numberOfLines={10}
              />
            </ScrollView>
          </ThemedView>
        </KeyboardAvoidingView>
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
    minHeight: 200,
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 16,
    lineHeight: 72,
  },
  emptyStateText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  noteCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  noteTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  deleteButton: {
    padding: 4,
  },
  deleteButtonText: {
    fontSize: 20,
  },
  notePreview: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  noteDate: {
    fontSize: 12,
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
    minHeight: 200,
    textAlignVertical: 'top',
  },
});
