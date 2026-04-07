import { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, View, Alert } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { storageService } from '@/utils/storage';
import type { MoodLevel, MoodEntry } from '@/types';
import { format } from 'date-fns';

const MOODS: { level: MoodLevel; emoji: string; color: string; label: string }[] = [
  { level: 'great', emoji: '😊', color: '#4CAF50', label: 'Great' },
  { level: 'good', emoji: '🙂', color: '#8BC34A', label: 'Good' },
  { level: 'okay', emoji: '😐', color: '#FFC107', label: 'Okay' },
  { level: 'bad', emoji: '😞', color: '#FF9800', label: 'Bad' },
  { level: 'terrible', emoji: '😢', color: '#F44336', label: 'Terrible' },
];

export default function HomeScreen() {
  const [selectedMood, setSelectedMood] = useState<MoodLevel | null>(null);
  const [recentMoods, setRecentMoods] = useState<MoodEntry[]>([]);
  const [todayMood, setTodayMood] = useState<MoodEntry | null>(null);

  useEffect(() => {
    loadMoods();
  }, []);

  const loadMoods = async () => {
    const moods = await storageService.getMoodEntries();
    const sortedMoods = moods.sort((a, b) => b.timestamp - a.timestamp);
    setRecentMoods(sortedMoods.slice(0, 7));
    
    const today = format(new Date(), 'yyyy-MM-dd');
    const todayEntry = moods.find(m => m.date === today);
    setTodayMood(todayEntry || null);
    setSelectedMood(todayEntry?.mood || null);
  };

  const handleMoodSelect = async (mood: MoodLevel) => {
    setSelectedMood(mood);
    
    const today = format(new Date(), 'yyyy-MM-dd');
    const entry: MoodEntry = {
      id: todayMood?.id || Date.now().toString(),
      date: today,
      mood,
      timestamp: Date.now(),
    };

    try {
      await storageService.saveMoodEntry(entry);
      setTodayMood(entry);
      Alert.alert('Success', 'Your mood has been recorded!');
      loadMoods();
    } catch (error) {
      Alert.alert('Error', 'Failed to save mood. Please try again.');
    }
  };

  const getMoodEmoji = (mood: MoodLevel) => {
    return MOODS.find(m => m.level === mood)?.emoji || '😐';
  };

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.content}>
        <ThemedView style={styles.header}>
          <ThemedText type="title" style={styles.title}>
            How are you feeling today?
          </ThemedText>
          <ThemedText style={styles.subtitle}>
            {format(new Date(), 'EEEE, MMMM d, yyyy')}
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.moodSelector}>
          {MOODS.map(({ level, emoji, color, label }) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.moodButton,
                selectedMood === level && { 
                  backgroundColor: color,
                  transform: [{ scale: 1.1 }],
                },
              ]}
              onPress={() => handleMoodSelect(level)}
            >
              <ThemedText style={styles.moodEmoji}>{emoji}</ThemedText>
              <ThemedText style={[
                styles.moodLabel,
                selectedMood === level && styles.moodLabelSelected,
              ]}>
                {label}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </ThemedView>

        {todayMood && (
          <ThemedView style={styles.todayMoodCard}>
            <ThemedText style={styles.todayMoodText}>
              Today's mood: {getMoodEmoji(todayMood.mood)} {todayMood.mood.charAt(0).toUpperCase() + todayMood.mood.slice(1)}
            </ThemedText>
          </ThemedView>
        )}

        <ThemedView style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Recent Mood History
          </ThemedText>
          {recentMoods.length > 0 ? (
            <View style={styles.historyList}>
              {recentMoods.map((entry) => (
                <ThemedView key={entry.id} style={styles.historyItem}>
                  <ThemedText style={styles.historyEmoji}>
                    {getMoodEmoji(entry.mood)}
                  </ThemedText>
                  <View style={styles.historyTextContainer}>
                    <ThemedText style={styles.historyMood}>
                      {entry.mood.charAt(0).toUpperCase() + entry.mood.slice(1)}
                    </ThemedText>
                    <ThemedText style={styles.historyDate}>
                      {format(new Date(entry.date), 'MMM d, yyyy')}
                    </ThemedText>
                  </View>
                </ThemedView>
              ))}
            </View>
          ) : (
            <ThemedText style={styles.emptyText}>
              No mood entries yet. Start tracking your mood today!
            </ThemedText>
          )}
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Quick Tips
          </ThemedText>
          <ThemedView style={styles.tipCard}>
            <ThemedText style={styles.tipText}>
              💚 Take a few deep breaths when feeling stressed
            </ThemedText>
          </ThemedView>
          <ThemedView style={styles.tipCard}>
            <ThemedText style={styles.tipText}>
              📝 Journal your thoughts to process emotions
            </ThemedText>
          </ThemedView>
          <ThemedView style={styles.tipCard}>
            <ThemedText style={styles.tipText}>
              🤝 Reach out to someone you trust
            </ThemedText>
          </ThemedView>
        </ThemedView>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.7,
  },
  moodSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 8,
  },
  moodButton: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#f5f5f5',
  },
  moodEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  moodLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  moodLabelSelected: {
    color: '#fff',
  },
  todayMoodCard: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#e8f5e9',
    marginBottom: 24,
  },
  todayMoodText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  historyList: {
    gap: 12,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
  },
  historyEmoji: {
    fontSize: 32,
    marginRight: 16,
  },
  historyTextContainer: {
    flex: 1,
  },
  historyMood: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  historyDate: {
    fontSize: 14,
    opacity: 0.6,
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.6,
    fontSize: 14,
    padding: 20,
  },
  tipCard: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    marginBottom: 12,
  },
  tipText: {
    fontSize: 14,
    lineHeight: 20,
  },
});
