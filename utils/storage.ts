import AsyncStorage from "@react-native-async-storage/async-storage";
import type { CommunityPost, Goal, JournalEntry, MoodEntry, Note } from "../types";

const MOOD_KEY = "@mental_health_app:moods";
const JOURNAL_KEY = "@mental_health_app:journals";
const GOALS_KEY = "@mental_health_app:goals";
const NOTES_KEY = "@mental_health_app:notes";
const COMMUNITY_KEY = "@mental_health_app:community_posts";
const PINNED_VIDEOS_KEY = "@mental_health_app:pinned_videos";

export const storageService = {
  async saveMoodEntry(entry: MoodEntry): Promise<void> {
    try {
      const existing = await this.getMoodEntries();
      const updated = [...existing, entry];
      await AsyncStorage.setItem(MOOD_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Error saving mood entry:", error);
      throw error;
    }
  },

  async getMoodEntries(): Promise<MoodEntry[]> {
    try {
      const data = await AsyncStorage.getItem(MOOD_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error getting mood entries:", error);
      return [];
    }
  },

  async saveJournalEntry(entry: JournalEntry): Promise<void> {
    try {
      const existing = await this.getJournalEntries();
      const updated = [...existing, entry];
      await AsyncStorage.setItem(JOURNAL_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Error saving journal entry:", error);
      throw error;
    }
  },

  async updateJournalEntry(entry: JournalEntry): Promise<void> {
    try {
      const existing = await this.getJournalEntries();
      const updated = existing.map((e) => (e.id === entry.id ? entry : e));
      await AsyncStorage.setItem(JOURNAL_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Error updating journal entry:", error);
      throw error;
    }
  },

  async deleteJournalEntry(id: string): Promise<void> {
    try {
      const existing = await this.getJournalEntries();
      const updated = existing.filter((e) => e.id !== id);
      await AsyncStorage.setItem(JOURNAL_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Error deleting journal entry:", error);
      throw error;
    }
  },

  async getJournalEntries(): Promise<JournalEntry[]> {
    try {
      const data = await AsyncStorage.getItem(JOURNAL_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error getting journal entries:", error);
      return [];
    }
  },

  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.removeItem(MOOD_KEY);
      await AsyncStorage.removeItem(JOURNAL_KEY);
      await AsyncStorage.removeItem(GOALS_KEY);
      await AsyncStorage.removeItem(NOTES_KEY);
      await AsyncStorage.removeItem(COMMUNITY_KEY);
    } catch (error) {
      console.error("Error clearing data:", error);
      throw error;
    }
  },

  async saveGoal(goal: Goal): Promise<void> {
    try {
      const existing = await this.getGoals();
      const index = existing.findIndex((g) => g.id === goal.id);
      const updated =
        index >= 0
          ? existing.map((g) => (g.id === goal.id ? goal : g))
          : [...existing, goal];
      await AsyncStorage.setItem(GOALS_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Error saving goal:", error);
      throw error;
    }
  },

  async getGoals(): Promise<Goal[]> {
    try {
      const data = await AsyncStorage.getItem(GOALS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error getting goals:", error);
      return [];
    }
  },

  async deleteGoal(id: string): Promise<void> {
    try {
      const existing = await this.getGoals();
      const updated = existing.filter((g) => g.id !== id);
      await AsyncStorage.setItem(GOALS_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Error deleting goal:", error);
      throw error;
    }
  },

  async saveNote(note: Note): Promise<void> {
    try {
      const existing = await this.getNotes();
      const index = existing.findIndex((n) => n.id === note.id);
      const updated =
        index >= 0
          ? existing.map((n) => (n.id === note.id ? note : n))
          : [...existing, note];
      await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Error saving note:", error);
      throw error;
    }
  },

  async getNotes(): Promise<Note[]> {
    try {
      const data = await AsyncStorage.getItem(NOTES_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error getting notes:", error);
      return [];
    }
  },

  async deleteNote(id: string): Promise<void> {
    try {
      const existing = await this.getNotes();
      const updated = existing.filter((n) => n.id !== id);
      await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Error deleting note:", error);
      throw error;
    }
  },

  async saveCommunityPost(post: CommunityPost): Promise<void> {
    try {
      const existing = await this.getCommunityPosts();
      const updated = [...existing, post];
      await AsyncStorage.setItem(COMMUNITY_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Error saving community post:", error);
      throw error;
    }
  },

  async updateCommunityPost(post: CommunityPost): Promise<void> {
    try {
      const existing = await this.getCommunityPosts();
      const updated = existing.map((p) => (p.id === post.id ? post : p));
      await AsyncStorage.setItem(COMMUNITY_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Error updating community post:", error);
      throw error;
    }
  },

  async deleteCommunityPost(id: string): Promise<void> {
    try {
      const existing = await this.getCommunityPosts();
      const updated = existing.filter((p) => p.id !== id);
      await AsyncStorage.setItem(COMMUNITY_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Error deleting community post:", error);
      throw error;
    }
  },

  async getCommunityPosts(): Promise<CommunityPost[]> {
    try {
      const data = await AsyncStorage.getItem(COMMUNITY_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error getting community posts:", error);
      return [];
    }
  },

  async getPinnedVideos(): Promise<string[]> {
    try {
      const data = await AsyncStorage.getItem(PINNED_VIDEOS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error getting pinned videos:", error);
      return [];
    }
  },

  async togglePinnedVideo(videoId: string): Promise<void> {
    try {
      const existing = await this.getPinnedVideos();
      const updated = existing.includes(videoId)
        ? existing.filter((id) => id !== videoId)
        : [...existing, videoId];
      await AsyncStorage.setItem(PINNED_VIDEOS_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Error toggling pinned video:", error);
      throw error;
    }
  },
};
