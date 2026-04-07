import { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, View, TextInput, Alert, Modal } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { storageService } from '@/utils/storage';
import type { JournalEntry, MoodLevel } from '@/types';
import { format } from 'date-fns';

const MOODS: { level: MoodLevel; emoji: string }[] = [
  { level: 'great', emoji: '😊' },
  { level: 'good', emoji: '🙂' },
  { level: 'okay', emoji: '😐' },
  { level: 'bad', emoji: '😞' },
  { level: 'terrible', emoji: '😢' },
];

export default function JournalScreen() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedMood, setSelectedMood] = useState<MoodLevel | undefined>(undefined);

  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = async () => {
    const journalEntries = await storageService.getJournalEntries();
    const sorted = journalEntries.sort((a, b) => b.timestamp - a.timestamp);
    setEntries(sorted);
  };

  const openNewEntry = () => {
    setEditingEntry(null);
    setTitle('');
    setContent('');
    setSelectedMood(undefined);
    setModalVisible(true);
  };

  const openEditEntry = (entry: JournalEntry) => {
    setEditingEntry(entry);
    setTitle(entry.title);
    setContent(entry.content);
    setSelectedMood(entry.mood);
    setModalVisible(true);
  };

  const saveEntry = async () => {
    if (!title.trim() || !content.trim()) {
      Alert.alert('Error', 'Please fill in both title and content');
      return;
    }

    const entry: JournalEntry = {
      id: editingEntry?.id || Date.now().toString(),
      title: title.trim(),
      content: content.trim(),
      date: editingEntry?.date || format(new Date(), 'yyyy-MM-dd'),
      timestamp: editingEntry?.timestamp || Date.now(),
      mood: selectedMood,
    };

    try {
      if (editingEntry) {
        await storageService.updateJournalEntry(entry);
      } else {
        await storageService.saveJournalEntry(entry);
      }
      setModalVisible(false);
      loadEntries();
      Alert.alert('Success', 'Journal entry saved!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save entry. Please try again.');
    }
  };

  const deleteEntry = async (id: string) => {
    Alert.alert(
      'Delete Entry',
      'Are you sure you want to delete this journal entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await storageService.deleteJournalEntry(id);
              loadEntries();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete entry.');
            }
          },
        },
      ]
    );
  };

  const getMoodEmoji = (mood?: MoodLevel) => {
    if (!mood) return '';
    return MOODS.find(m => m.level === mood)?.emoji || '';
  };

  return (
    <View style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>
          Journal
        </ThemedText>
        <TouchableOpacity style={styles.addButton} onPress={openNewEntry}>
          <ThemedText style={styles.addButtonText}>+ New Entry</ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <ScrollView style={styles.content}>
        {entries.length > 0 ? (
          entries.map((entry) => (
            <TouchableOpacity
              key={entry.id}
              style={styles.entryCard}
              onPress={() => openEditEntry(entry)}
              onLongPress={() => deleteEntry(entry.id)}
            >
              <View style={styles.entryHeader}>
                <ThemedText style={styles.entryTitle}>
                  {entry.mood && `${getMoodEmoji(entry.mood)} `}
                  {entry.title}
                </ThemedText>
                <ThemedText style={styles.entryDate}>
                  {format(new Date(entry.date), 'MMM d, yyyy')}
                </ThemedText>
              </View>
              <ThemedText style={styles.entryPreview} numberOfLines={3}>
                {entry.content}
              </ThemedText>
            </TouchableOpacity>
          ))
        ) : (
          <ThemedView style={styles.emptyContainer}>
            <ThemedText style={styles.emptyText}>
              No journal entries yet. Start writing your thoughts!
            </ThemedText>
          </ThemedView>
        )}
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <ThemedView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <ThemedText style={styles.modalCancelButton}>Cancel</ThemedText>
            </TouchableOpacity>
            <ThemedText type="subtitle">
              {editingEntry ? 'Edit Entry' : 'New Entry'}
            </ThemedText>
            <TouchableOpacity onPress={saveEntry}>
              <ThemedText style={styles.modalSaveButton}>Save</ThemedText>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <ThemedText style={styles.label}>Mood (Optional)</ThemedText>
            <View style={styles.moodSelector}>
              {MOODS.map(({ level, emoji }) => (
                <TouchableOpacity
                  key={level}
                  style={[
                    styles.moodButton,
                    selectedMood === level && styles.moodButtonSelected,
                  ]}
                  onPress={() => setSelectedMood(level)}
                >
                  <ThemedText style={styles.moodEmoji}>{emoji}</ThemedText>
                </TouchableOpacity>
              ))}
            </View>

            <ThemedText style={styles.label}>Title</ThemedText>
            <TextInput
              style={styles.titleInput}
              value={title}
              onChangeText={setTitle}
              placeholder="Enter title..."
              placeholderTextColor="#999"
            />

            <ThemedText style={styles.label}>Content</ThemedText>
            <TextInput
              style={styles.contentInput}
              value={content}
              onChangeText={setContent}
              placeholder="Write your thoughts..."
              placeholderTextColor="#999"
              multiline
              textAlignVertical="top"
            />
          </ScrollView>
        </ThemedView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  addButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  entryCard: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    marginBottom: 12,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  entryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 8,
  },
  entryDate: {
    fontSize: 12,
    opacity: 0.6,
  },
  entryPreview: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.6,
    fontSize: 14,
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
    borderBottomColor: '#eee',
  },
  modalCancelButton: {
    color: '#666',
    fontSize: 16,
  },
  modalSaveButton: {
    color: '#4CAF50',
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
    marginBottom: 12,
    marginTop: 16,
  },
  moodSelector: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  moodButton: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
  },
  moodButtonSelected: {
    backgroundColor: '#4CAF50',
  },
  moodEmoji: {
    fontSize: 28,
  },
  titleInput: {
    fontSize: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    marginBottom: 16,
  },
  contentInput: {
    fontSize: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    minHeight: 200,
    marginBottom: 16,
  },
});