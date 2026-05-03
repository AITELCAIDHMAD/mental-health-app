import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useGlobalStore } from '@/hooks/zustend';
import type { Note } from '@/types';
import { storageService } from '@/utils/storage';
import { format } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

export default function NotesScreen() {
  const darkMode = useGlobalStore((state) => state.darkMode);
  const colors = Colors[darkMode ? 'dark' : 'light'];

  const [notes, setNotes] = useState<Note[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  const loadNotes = useCallback(async () => {
    try {
      const savedNotes = await storageService.getNotes();
      setNotes((savedNotes ?? []).sort((a, b) => b.updatedAt - a.updatedAt));
    } catch (e) {
      setNotes([]);
    }
  }, []);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  const openAddModal = () => {
    setEditingNote(null);
    setTitle('');
    setContent('');
    setModalVisible(true);
  };

  const openEditModal = (note: Note) => {
    setEditingNote(note);
    setTitle(note.title);
    setContent(note.content);
    setModalVisible(true);
  };

  const saveNote = async () => {
    if (!title.trim() && !content.trim()) {
      Alert.alert('Error', 'Please enter a title or content');
      return;
    }

    const now = Date.now();

    const note: Note = {
      id: editingNote?.id || now.toString(),
      title: title.trim() || 'Untitled Note',
      content: content.trim(),
      createdAt: editingNote?.createdAt || now,
      updatedAt: now,
    };

    try {
      await storageService.saveNote(note);
      setModalVisible(false);
      setTitle('');
      setContent('');
      setEditingNote(null);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      loadNotes();
    } catch (error) {
      Alert.alert('Error', 'Failed to save note. Please try again.');
    }
  };

  const deleteNote = (noteId: string) => {
    Alert.alert(
      'Delete Note',
      'Are you sure you want to delete this note?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await storageService.deleteNote(noteId);
              await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              loadNotes();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete note. Please try again.');
            }
          },
        },
      ]
    );
  };

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.tint }]}
        onPress={openAddModal}
        accessibilityLabel="Add Note"
      >
        <ThemedText style={styles.fabText}>+</ThemedText>
      </TouchableOpacity>

      <ScrollView style={styles.contentWithFab} keyboardShouldPersistTaps="handled">
        {notes.length === 0 && (
          <ThemedView style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <ThemedText style={styles.emptyStateIcon}>📝</ThemedText>
            <ThemedText style={[styles.emptyStateText, { color: colors.icon }]}>
              No notes yet. Tap the + button to create your first note!
            </ThemedText>
          </ThemedView>
        )}

        {notes.map((note) => (
          <TouchableOpacity
            key={note.id}
            style={[styles.noteCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => openEditModal(note)}
            accessibilityLabel={`Edit note: ${note.title}`}
          >
            <View style={styles.noteHeader}>
              <ThemedText style={[styles.noteTitle, { color: colors.text }]} numberOfLines={1}>
                {note.title}
              </ThemedText>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => deleteNote(note.id)}
                accessibilityLabel={`Delete note: ${note.title}`}
              >
                <ThemedText style={styles.deleteButtonText}>🗑️</ThemedText>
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
              <TouchableOpacity onPress={() => setModalVisible(false)} accessibilityLabel="Cancel note edit">
                <ThemedText style={[styles.modalCancelButton, { color: colors.icon }]}>Cancel</ThemedText>
              </TouchableOpacity>
              <ThemedText type="subtitle">
                {editingNote ? 'Edit Note' : 'New Note'}
              </ThemedText>
              <TouchableOpacity onPress={saveNote} accessibilityLabel="Save note">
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
                accessibilityLabel="Note title input"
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
                accessibilityLabel="Note content input"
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
