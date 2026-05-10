import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useGlobalStore } from '@/hooks/zustend';
import type { JournalEntry, MoodLevel } from '@/types';
import { getMoodEmoji } from '@/utils/moodAnalytics';
import { storageService } from '@/utils/storage';
import { format } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

const MOODS: { level: MoodLevel; emoji: string }[] = [
  { level: 'great', emoji: '😊' },
  { level: 'good', emoji: '🙂' },
  { level: 'okay', emoji: '😐' },
  { level: 'bad', emoji: '😞' },
  { level: 'terrible', emoji: '😢' },
];

const SUGGESTED_TAGS = [
  'Work', 'Personal', 'Health', 'Relationships', 'Goals',
  'Reflection', 'Gratitude', 'Anxiety', 'Happiness', 'Growth',
];

export default function JournalScreen() {
  const darkMode = useGlobalStore((state) => state.darkMode);
  const colors = Colors[darkMode ? 'dark' : 'light'];

  const hasActivePlan = useGlobalStore((state) => state.hasActivePlan);
  const setShowPaywallModal = useGlobalStore((state) => state.setShowPaywallModal);

  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<JournalEntry[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedMood, setSelectedMood] = useState<MoodLevel | undefined>(undefined);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isGratitude, setIsGratitude] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'gratitude' | 'favorites'>('all');

  useEffect(() => {
    loadEntries();
  }, []);

  useEffect(() => {
    filterEntries();
  }, [entries, searchQuery, filterType]);

  const loadEntries = async () => {
    const journalEntries = await storageService.getJournalEntries();
    const sorted = journalEntries.sort((a, b) => b.timestamp - a.timestamp);
    setEntries(sorted);
  };

  const filterEntries = () => {
    let filtered = [...entries];

    if (filterType === 'gratitude') {
      filtered = filtered.filter(e => e.isGratitude);
    } else if (filterType === 'favorites') {
      filtered = filtered.filter(e => e.isFavorite);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(e =>
        e.title.toLowerCase().includes(query) ||
        e.content.toLowerCase().includes(query) ||
        e.tags?.some(tag => tag.toLowerCase().includes(query))
      );
    }

    setFilteredEntries(filtered);
  };

  const openNewEntry = (gratitude: boolean = false) => {
    // check if user has active plan
    if (!hasActivePlan) {
      setShowPaywallModal(new Date().getTime());
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setEditingEntry(null);
    setTitle('');
    setContent('');
    setSelectedMood(undefined);
    setSelectedTags([]);
    setIsGratitude(gratitude);
    setIsFavorite(false);
    setModalVisible(true);
  };

  const openEditEntry = (entry: JournalEntry) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setEditingEntry(entry);
    setTitle(entry.title);
    setContent(entry.content);
    setSelectedMood(entry.mood);
    setSelectedTags(entry.tags || []);
    setIsGratitude(entry.isGratitude || false);
    setIsFavorite(entry.isFavorite || false);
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
      tags: selectedTags.length > 0 ? selectedTags : undefined,
      isGratitude,
      isFavorite,
    };

    try {
      if (editingEntry) {
        await storageService.updateJournalEntry(entry);
      } else {
        await storageService.saveJournalEntry(entry);
      }
      setModalVisible(false);
      loadEntries();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Success', 'Journal entry saved!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save entry. Please try again.');
    }
  };

  const toggleFavorite = async (entry: JournalEntry) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const updated = { ...entry, isFavorite: !entry.isFavorite };
    try {
      await storageService.updateJournalEntry(updated);
      loadEntries();
    } catch (error) {
      Alert.alert('Error', 'Failed to update entry.');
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
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            } catch (error) {
              Alert.alert('Error', 'Failed to delete entry.');
            }
          },
        },
      ]
    );
  };

  const toggleTag = (tag: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ThemedView style={[styles.header, { borderBottomColor: colors.border }]}>
        <View style={styles.headerTop}>
          <ThemedText type="title" style={styles.title}>
            Journal
          </ThemedText>
          <View style={styles.headerButtons}>
            <TouchableOpacity
              style={[styles.gratitudeButton, { backgroundColor: colors.warning }]}
              onPress={() => openNewEntry(true)}
            >
              <ThemedText style={styles.gratitudeButtonText}>🙏 Gratitude</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.addButton, { backgroundColor: colors.tint }]}
              onPress={() => openNewEntry(false)}
            >
              <ThemedText style={styles.addButtonText}>+ New</ThemedText>
            </TouchableOpacity>
          </View>
        </View>

        <TextInput
          style={[styles.searchInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search entries..."
          placeholderTextColor={colors.icon}
        />

        <View style={styles.filterButtons}>
          {(['all', 'gratitude', 'favorites'] as const).map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.filterButton,
                { backgroundColor: colors.card, borderColor: colors.border },
                filterType === type && { backgroundColor: colors.tint, borderColor: colors.tint },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setFilterType(type);
              }}
            >
              <ThemedText style={[
                styles.filterButtonText,
                { color: colors.text },
                filterType === type && { color: '#fff' },
              ]}>
                {type === 'all' ? 'All' : type === 'gratitude' ? '🙏 Gratitude' : '⭐ Favorites'}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </View>
      </ThemedView>

      <ScrollView style={styles.content}>
        {filteredEntries.length > 0 ? (
          filteredEntries.map((entry) => (
            <TouchableOpacity
              key={entry.id}
              style={[styles.entryCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => openEditEntry(entry)}
              onLongPress={() => deleteEntry(entry.id)}
            >
              <View style={styles.entryHeader}>
                <View style={styles.entryHeaderLeft}>
                  {entry.isGratitude && (
                    <ThemedText style={styles.gratitudeIconContainer}>
                      <ThemedText style={styles.gratitudeIcon}>🙏</ThemedText>
                    </ThemedText>
                  )}
                  {entry.mood && (
                    <ThemedText style={styles.entryMoodEmojiContainer}>
                      <ThemedText style={styles.entryMoodEmoji}>{getMoodEmoji(entry.mood)}</ThemedText>
                    </ThemedText>
                  )}
                  <ThemedText
                    style={[styles.entryTitle, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {entry.title}
                  </ThemedText>
                </View>
                <TouchableOpacity onPress={() => toggleFavorite(entry)} style={styles.favoriteIconButton}>
                  <ThemedText style={styles.favoriteIcon}>
                    {entry.isFavorite ? '⭐' : '☆'}
                  </ThemedText>
                </TouchableOpacity>
              </View>
              <ThemedText style={[styles.entryPreview, { color: colors.text }]} numberOfLines={3}>
                {entry.content}
              </ThemedText>
              <View style={styles.entryFooter}>
                {entry.tags && entry.tags.length > 0 && (
                  <View style={styles.entryTags}>
                    {entry.tags.slice(0, 3).map((tag, index) => (
                      <View key={index} style={[styles.entryTag, { backgroundColor: colors.background, borderColor: colors.border }]}>
                        <ThemedText style={[styles.entryTagText, { color: colors.icon }]}>
                          {tag}
                        </ThemedText>
                      </View>
                    ))}
                  </View>
                )}
                <ThemedText style={[styles.entryDate, { color: colors.icon }]}>
                  {format(new Date(entry.date), 'MMM d, yyyy')}
                </ThemedText>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <ThemedView style={styles.emptyContainer}>
            <ThemedText style={[styles.emptyText, { color: colors.icon }]}>
              {searchQuery || filterType !== 'all'
                ? 'No entries found'
                : 'No journal entries yet. Start writing your thoughts!'}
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
        <ThemedView style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <ThemedText style={[styles.modalCancelButton, { color: colors.icon }]}>Cancel</ThemedText>
            </TouchableOpacity>
            <ThemedText type="subtitle">
              {isGratitude ? '🙏 Gratitude Entry' : editingEntry ? 'Edit Entry' : 'New Entry'}
            </ThemedText>
            <TouchableOpacity onPress={saveEntry}>
              <ThemedText style={[styles.modalSaveButton, { color: colors.tint }]}>Save</ThemedText>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} contentContainerStyle={{ paddingBottom: 60 }}>
            <View style={styles.modalOptions}>
              <TouchableOpacity
                style={[
                  styles.optionButton,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  isGratitude && { backgroundColor: colors.warning, borderColor: colors.warning },
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setIsGratitude(!isGratitude);
                }}
              >
                <ThemedText style={[{ color: colors.text }, isGratitude && { color: '#fff' }]}>
                  🙏 Gratitude
                </ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.optionButton,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  isFavorite && { backgroundColor: colors.warning, borderColor: colors.warning },
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setIsFavorite(!isFavorite);
                }}
              >
                <ThemedText style={[{ color: colors.text }, isFavorite && { color: '#fff' }]}>
                  {isFavorite ? '⭐' : '☆'} Favorite
                </ThemedText>
              </TouchableOpacity>
            </View>

            <ThemedText style={[styles.label, { color: colors.text }]}>Mood (Optional)</ThemedText>
            <View style={styles.moodSelector}>
              {MOODS.map(({ level, emoji }) => (
                <TouchableOpacity
                  key={level}
                  style={[
                    styles.moodButton,
                    { backgroundColor: colors.card, borderColor: colors.border },
                    selectedMood === level && { backgroundColor: colors.tint, borderColor: colors.tint },
                  ]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSelectedMood(level);
                  }}
                >
                  <View style={styles.moodEmojiWrapper}>
                    <ThemedText style={styles.moodEmoji}>{emoji}</ThemedText>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            <ThemedText style={[styles.label, { color: colors.text }]}>Title</ThemedText>
            <TextInput
              style={[styles.titleInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              value={title}
              onChangeText={setTitle}
              placeholder={isGratitude ? "What are you grateful for?" : "Enter title..."}
              placeholderTextColor={colors.icon}
            />

            <ThemedText style={[styles.label, { color: colors.text }]}>Content</ThemedText>
            <TextInput
              style={[styles.contentInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              value={content}
              onChangeText={setContent}
              placeholder={isGratitude ? "Write about what you're thankful for today..." : "Write your thoughts..."}
              placeholderTextColor={colors.icon}
              multiline
              textAlignVertical="top"
            />

            <ThemedText style={[styles.label, { color: colors.text }]}>Tags</ThemedText>
            <View style={styles.tagContainer}>
              {SUGGESTED_TAGS.map((tag) => (
                <TouchableOpacity
                  key={tag}
                  style={[
                    styles.tag,
                    { backgroundColor: colors.card, borderColor: colors.border },
                    selectedTags.includes(tag) && { backgroundColor: colors.tint, borderColor: colors.tint },
                  ]}
                  onPress={() => toggleTag(tag)}
                >
                  <ThemedText style={[
                    styles.tagText,
                    { color: colors.text },
                    selectedTags.includes(tag) && { color: '#fff' },
                  ]}>
                    {tag}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </ThemedView>
      </Modal>
    </View>
  );
}

// Additional styles to ensure icons/emojis are fully shown
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  gratitudeButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  gratitudeButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  searchInput: {
    padding: 12,
    borderRadius: 12,
    fontSize: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  filterButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  entryCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center', // was 'flex-start', now centered for icon clipping
    marginBottom: 12,
    minHeight: 36, // Ensure enough room for icons
  },
  entryHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
    minHeight: 32, // Extra room for icons/emojis
  },
  gratitudeIconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 24,
    minHeight: 32,
    marginRight: 2,
    overflow: 'visible',
  },
  gratitudeIcon: {
    fontSize: 24,
    // lineHeight can help for emojis: set to match fontSize
    lineHeight: 28,
    textAlignVertical: 'center',
  },
  entryMoodEmojiContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 24,
    minHeight: 32,
    marginRight: 2,
    overflow: 'visible',
  },
  entryMoodEmoji: {
    fontSize: 24,
    lineHeight: 28,
    textAlignVertical: 'center',
  },
  entryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    minHeight: 30,
  },
  favoriteIconButton: {
    minWidth: 40,
    minHeight: 36,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'visible',
    paddingHorizontal: 2,
    paddingVertical: 2,
  },
  favoriteIcon: {
    fontSize: 30,
    lineHeight: 34,
    textAlignVertical: 'center',
    // By increasing font size and line height, we reduce clipping
  },
  entryPreview: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  entryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  entryTags: {
    flexDirection: 'row',
    gap: 6,
    flex: 1,
  },
  entryTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  entryTagText: {
    fontSize: 12,
  },
  entryDate: {
    fontSize: 12,
    marginLeft: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    textAlign: 'center',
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
  modalOptions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  optionButton: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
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
    minHeight: 52, // make more vertical area for icons
  },
  moodButton: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'visible',
  },
  moodEmojiWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 34,
    minHeight: 34,
  },
  moodEmoji: {
    fontSize: 32,
    lineHeight: 36,
    textAlign: 'center',
    textAlignVertical: 'center',
  },
  titleInput: {
    fontSize: 16,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
  },
  contentInput: {
    fontSize: 16,
    padding: 16,
    borderRadius: 12,
    minHeight: 200,
    marginBottom: 16,
    borderWidth: 1,
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  tag: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  tagText: {
    fontSize: 14,
  },
});