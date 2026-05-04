import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ACTIVITIES, AFFIRMATIONS, MOOD_TRIGGERS } from '@/constants/data';
import { Colors } from '@/constants/theme';
import { useGlobalStore } from '@/hooks/zustend';
import type { MoodEntry, MoodLevel } from '@/types';
import { calculateMoodStats, getLast7DaysMoodData, getMoodColor, getMoodEmoji, getMoodLabel } from '@/utils/moodAnalytics';
import { storageService } from '@/utils/storage';
import { format } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { useNavigation } from 'expo-router'; // Added for navigation
import { useEffect, useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

const MOODS: { level: MoodLevel; emoji: string; label: string }[] = [
  { level: 'great', emoji: '😊', label: 'Great' },
  { level: 'good', emoji: '🙂', label: 'Good' },
  { level: 'okay', emoji: '😐', label: 'Okay' },
  { level: 'bad', emoji: '😞', label: 'Bad' },
];

export default function HomeScreen() {
  const navigation = useNavigation(); // For tab navigation
  const darkMode = useGlobalStore((state) => state.darkMode);
  const colors = Colors[darkMode ? 'dark' : 'light'];

  const [selectedMood, setSelectedMood] = useState<MoodLevel | null>(null);
  const [recentMoods, setRecentMoods] = useState<MoodEntry[]>([]);
  const [todayMood, setTodayMood] = useState<MoodEntry | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [note, setNote] = useState('');
  const [selectedTriggers, setSelectedTriggers] = useState<string[]>([]);
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [dailyAffirmation, setDailyAffirmation] = useState('');
  const [stats, setStats] = useState({
    averageMood: 0,
    totalEntries: 0,
    streak: 0,
    moodDistribution: { great: 0, good: 0, okay: 0, bad: 0, terrible: 0 },
    commonTriggers: [] as string[],
  });

  useEffect(() => {
    loadMoods();
    setDailyAffirmation(AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)].text);
  }, []);

  const loadMoods = async () => {
    const moods = await storageService.getMoodEntries();
    const sortedMoods = moods.sort((a, b) => b.timestamp - a.timestamp);
    setRecentMoods(sortedMoods);

    const today = format(new Date(), 'yyyy-MM-dd');
    const todayEntry = moods.find(m => m.date === today);
    setTodayMood(todayEntry || null);
    setSelectedMood(todayEntry?.mood || null);

    const moodStats = calculateMoodStats(moods);
    setStats(moodStats);
  };

  const handleMoodSelect = async (mood: MoodLevel) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedMood(mood);
    setModalVisible(true);
  };

  const saveMoodEntry = async () => {
    if (!selectedMood) return;

    const today = format(new Date(), 'yyyy-MM-dd');
    const entry: MoodEntry = {
      id: todayMood?.id || Date.now().toString(),
      date: today,
      mood: selectedMood,
      note: note.trim() || undefined,
      triggers: selectedTriggers.length > 0 ? selectedTriggers : undefined,
      activities: selectedActivities.length > 0 ? selectedActivities : undefined,
      timestamp: Date.now(),
    };

    try {
      await storageService.saveMoodEntry(entry);
      setTodayMood(entry);
      setModalVisible(false);
      setNote('');
      setSelectedTriggers([]);
      setSelectedActivities([]);
      Alert.alert('Success', 'Your mood has been recorded!');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      loadMoods();
    } catch (error) {
      Alert.alert('Error', 'Failed to save mood. Please try again.');
    }
  };

  const toggleTrigger = (trigger: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedTriggers(prev =>
      prev.includes(trigger) ? prev.filter(t => t !== trigger) : [...prev, trigger]
    );
  };

  const toggleActivity = (activity: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedActivities(prev =>
      prev.includes(activity) ? prev.filter(a => a !== activity) : [...prev, activity]
    );
  };

  // Handlers for navigating to tabs when Quick Action buttons are pressed
  const handleNavigateToTab = (tabName: string) => {
    // tabName should match the tab "name" or route key in your tabs config
    // e.g. 'breathe', 'journal', 'tips' - update as per your tab names
    // For expo-router, basic usage is: navigation.navigate('(tabs)', { screen: tabName });
    // Or navigation.navigate(tabName);
    // Here we use navigation.navigate for a direct tab name
    navigation.navigate(tabName as never);
  };

  const last7Days = getLast7DaysMoodData(recentMoods);
  const maxMood = 5;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ flexGrow: 1 }}
    // Ensure padding on bottom so icons/cards are shown fully
    >
      <ThemedView style={styles.content}>
        <ThemedView style={styles.header}>
          <View>
            <ThemedText type="title" style={styles.title}>
              Hello! 👋
            </ThemedText>
            <ThemedText style={[styles.subtitle, { color: colors.icon }]}>
              {format(new Date(), 'EEEE, MMMM d')}
            </ThemedText>
          </View>
          {stats.streak > 0 && (
            <View style={[styles.streakBadge, { backgroundColor: colors.success }]}>
              <ThemedText style={styles.streakText}>🔥 {stats.streak}</ThemedText>
            </View>
          )}
        </ThemedView>

        <ThemedView style={[styles.affirmationCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <ThemedText style={styles.affirmationIcon}>✨</ThemedText>
          <ThemedText style={[styles.affirmationText, { color: colors.text }]}>
            "{dailyAffirmation}"
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            How are you feeling today?
          </ThemedText>
          <View style={styles.moodSelector}>
            {MOODS.map(({ level, emoji, label }) => {
              const isSelected = selectedMood === level;
              const moodColor = getMoodColor(level);
              return (
                <TouchableOpacity
                  key={level}
                  style={[
                    styles.moodButton,
                    { backgroundColor: colors.card, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
                    isSelected && {
                      backgroundColor: moodColor,
                      borderColor: moodColor,
                      transform: [{ scale: 1.05 }],
                    },
                  ]}
                  onPress={() => handleMoodSelect(level)}
                >
                  <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                    <ThemedText style={styles.moodEmoji}>{emoji}</ThemedText>
                    <ThemedText style={[
                      styles.moodLabel,
                      { color: colors.text },
                      isSelected && styles.moodLabelSelected,
                    ]}>
                      {label}
                    </ThemedText>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

        </ThemedView>

        {stats.totalEntries > 0 && (
          <>
            <ThemedView style={styles.section}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                Your Mood This Week
              </ThemedText>
              <View style={[styles.chartContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.chart}>
                  {last7Days.map((day, index) => {
                    const height = day.mood > 0 ? (day.mood / maxMood) * 100 : 0;
                    const moodLevel = Object.keys(MOODS).find(
                      (_, i) => MOODS[i].level && day.mood === (5 - i)
                    );
                    const barColor = day.mood > 0 ? getMoodColor(
                      ['terrible', 'bad', 'okay', 'good', 'great'][day.mood - 1] as MoodLevel
                    ) : colors.border;

                    return (
                      <View key={index} style={styles.chartBar}>
                        <View style={styles.barContainer}>
                          <View
                            style={[
                              styles.bar,
                              {
                                height: `${height}%`,
                                backgroundColor: barColor,
                              },
                            ]}
                          />
                        </View>
                        <ThemedText style={[styles.chartLabel, { color: colors.icon }]}>
                          {day.label}
                        </ThemedText>
                      </View>
                    );
                  })}
                </View>
              </View>
            </ThemedView>

            <ThemedView style={styles.statsGrid}>
              <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <ThemedText style={styles.statValue}>
                  {stats.averageMood.toFixed(1)}
                </ThemedText>
                <ThemedText style={[styles.statLabel, { color: colors.icon }]}>
                  Avg Mood
                </ThemedText>
              </View>
              <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <ThemedText style={styles.statValue}>
                  {stats.totalEntries}
                </ThemedText>
                <ThemedText style={[styles.statLabel, { color: colors.icon }]}>
                  Total Entries
                </ThemedText>
              </View>
              <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <ThemedText style={styles.statValue}>
                  {stats.streak} 🔥
                </ThemedText>
                <ThemedText style={[styles.statLabel, { color: colors.icon }]}>
                  Day Streak
                </ThemedText>
              </View>
            </ThemedView>
          </>
        )}

        <ThemedView style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Quick Actions
          </ThemedText>
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.info }]}
              onPress={() => handleNavigateToTab('breathing')}
            >
              <ThemedText style={styles.actionIcon}>🧘</ThemedText>
              <ThemedText style={styles.actionText}>Breathe</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.success }]}
              onPress={() => handleNavigateToTab('notes')}
            >
              <ThemedText style={styles.actionIcon}>📝</ThemedText>
              <ThemedText style={styles.actionText}>Journal</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.warning }]}
              onPress={() => handleNavigateToTab('resources')}
            >
              <ThemedText style={styles.actionIcon}>💡</ThemedText>
              <ThemedText style={styles.actionText}>Resources</ThemedText>
            </TouchableOpacity>
          </View>
        </ThemedView>
      </ThemedView>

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
              {selectedMood && `${getMoodEmoji(selectedMood)} ${getMoodLabel(selectedMood)}`}
            </ThemedText>
            <TouchableOpacity onPress={saveMoodEntry}>
              <ThemedText style={[styles.modalSaveButton, { color: colors.tint }]}>Save</ThemedText>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <ThemedText style={[styles.label, { color: colors.text }]}>How are you feeling? (Optional)</ThemedText>
            <TextInput
              style={[styles.noteInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              value={note}
              onChangeText={setNote}
              placeholder="Add a note about your mood..."
              placeholderTextColor={colors.icon}
              multiline
              numberOfLines={3}
            />

            <ThemedText style={[styles.label, { color: colors.text }]}>What triggered this mood?</ThemedText>
            <View style={styles.chipContainer}>
              {MOOD_TRIGGERS.map((trigger) => (
                <TouchableOpacity
                  key={trigger}
                  style={[
                    styles.chip,
                    { backgroundColor: colors.card, borderColor: colors.border },
                    selectedTriggers.includes(trigger) && { backgroundColor: colors.tint, borderColor: colors.tint },
                  ]}
                  onPress={() => toggleTrigger(trigger)}
                >
                  <ThemedText style={[
                    styles.chipText,
                    { color: colors.text },
                    selectedTriggers.includes(trigger) && styles.chipTextSelected,
                  ]}>
                    {trigger}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>

            <ThemedText style={[styles.label, { color: colors.text }]}>What did you do today?</ThemedText>
            <View style={styles.chipContainer}>
              {ACTIVITIES.map((activity) => (
                <TouchableOpacity
                  key={activity}
                  style={[
                    styles.chip,
                    { backgroundColor: colors.card, borderColor: colors.border },
                    selectedActivities.includes(activity) && { backgroundColor: colors.success, borderColor: colors.success },
                  ]}
                  onPress={() => toggleActivity(activity)}
                >
                  <ThemedText style={[
                    styles.chipText,
                    { color: colors.text },
                    selectedActivities.includes(activity) && styles.chipTextSelected,
                  ]}>
                    {activity}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </ThemedView>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 40, // Added extra bottom padding so icons/cards can be fully visible
    minHeight: '100%', // Ensures enough height on smaller screens so last cards are shown fully
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.7,
  },
  streakBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  streakText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  affirmationCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 24,
    alignItems: 'center',
    minHeight: 68, // Ensures icon & text have space
    justifyContent: 'center', // Center icon vertically if text is short
  },
  affirmationIcon: {
    fontSize: 40, // Larger to ensure visibility
    marginBottom: 12,
    lineHeight: 48, // Ensure icon doesn't get cut off
    textAlign: 'center',
  },
  affirmationText: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  moodSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  moodButton: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    minHeight: 70, // Ensures enough space for icon & label
    justifyContent: 'center',
  },
  moodEmoji: {
    fontSize: 36, // Larger icon for mood
    marginBottom: 8,
    lineHeight: 44, // Avoid icon cutting
    textAlign: 'center',
  },
  moodLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  moodLabelSelected: {
    color: '#fff',
  },
  chartContainer: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
  },
  chart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 150,
  },
  chartBar: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    minWidth: 24,
  },
  barContainer: {
    flex: 1,
    width: '80%',
    justifyContent: 'flex-end',
    minHeight: 50,
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    minHeight: 4,
  },
  chartLabel: {
    fontSize: 12,
    marginTop: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    minHeight: 70,
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    minHeight: 72, // More room for icon
    justifyContent: 'center',
    overflow: 'visible', // Prevent clipping for large icons
  },
  actionIcon: {
    fontSize: 38, // Larger for better visibility
    marginBottom: 8,
    lineHeight: 46,
    textAlign: 'center',
    overflow: 'visible', // Prevent icon cut-off
  },
  actionText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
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
    marginBottom: 12,
    marginTop: 16,
  },
  noteInput: {
    fontSize: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 14,
  },
  chipTextSelected: {
    color: '#fff',
  },
});
