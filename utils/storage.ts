import AsyncStorage from '@react-native-async-storage/async-storage';
import type { MoodEntry, JournalEntry } from '../types';

const MOOD_KEY = '@mental_health_app:moods';
const JOURNAL_KEY = '@mental_health_app:journals';

export const storageService = {
  async saveMoodEntry(entry: MoodEntry): Promise<void> {
    try {
      const existing = await this.getMoodEntries();
      const updated = [...existing, entry];
      await AsyncStorage.setItem(MOOD_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Error saving mood entry:', error);
      throw error;
    }
  },

  async getMoodEntries(): Promise<MoodEntry[]> {
    try {
      const data = await AsyncStorage.getItem(MOOD_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting mood entries:', error);
      return [];
    }
  },

  async saveJournalEntry(entry: JournalEntry): Promise<void> {
    try {
      const existing = await this.getJournalEntries();
      const updated = [...existing, entry];
      await AsyncStorage.setItem(JOURNAL_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Error saving journal entry:', error);
      throw error;
    }
  },

  async updateJournalEntry(entry: JournalEntry): Promise<void> {
    try {
      const existing = await this.getJournalEntries();
      const updated = existing.map(e => e.id === entry.id ? entry : e);
      await AsyncStorage.setItem(JOURNAL_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Error updating journal entry:', error);
      throw error;
    }
  },

  async deleteJournalEntry(id: string): Promise<void> {
    try {
      const existing = await this.getJournalEntries();
      const updated = existing.filter(e => e.id !== id);
      await AsyncStorage.setItem(JOURNAL_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Error deleting journal entry:', error);
      throw error;
    }
  },

  async getJournalEntries(): Promise<JournalEntry[]> {
    try {
      const data = await AsyncStorage.getItem(JOURNAL_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting journal entries:', error);
      return [];
    }
  },

  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([MOOD_KEY, JOURNAL_KEY]);
    } catch (error) {
      console.error('Error clearing data:', error);
      throw error;
    }
  },
};
