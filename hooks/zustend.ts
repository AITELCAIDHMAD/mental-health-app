import { Goal, Note } from "@/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { create } from "zustand";

type AppState = {
  darkMode: boolean;
  setDarkMode: (darkMode: boolean) => void;

  // Goals
  listGoals: Goal[];
  setListGoals: (listGoals: Goal[]) => void;

  // Notes
  listNotes: Note[];
  setListNotes: (listNotes: Note[]) => void;

  // Bookmarked Sleep Sounds
  bookmarkedSounds: string[];
  setBookmarkedSounds: (bookmarkedSounds: string[]) => void;
  toggleBookmark: (soundId: string) => void;

  // Hydration status
  _hasHydrated: boolean;
  setHasHydrated: (hasHydrated: boolean) => void;

  // Manual persistence functions
  hydrate: () => Promise<void>;
  persistState: () => Promise<void>;

  // show paywall Modal
  showPaywallModal: number;
  setShowPaywallModal: (showPaywallModal: number) => void;

  // has active plan
  hasActivePlan: boolean;
  setHasActivePlan: (hasActivePlan: boolean) => void;
};

const STORAGE_KEY = "app-storage";

export const useGlobalStore = create<AppState>((set, get) => ({
  darkMode: false,
  setDarkMode: (darkMode: boolean) => {
    set({ darkMode });
    get().persistState();
  },

  listGoals: [],
  setListGoals: (listGoals: Goal[]) => {
    set({ listGoals });
    get().persistState();
  },

  listNotes: [],
  setListNotes: (listNotes: Note[]) => {
    set({ listNotes });
    get().persistState();
  },

  bookmarkedSounds: [],
  setBookmarkedSounds: (bookmarkedSounds: string[]) => {
    set({ bookmarkedSounds });
    get().persistState();
  },
  toggleBookmark: (soundId: string) => {
    const current = get().bookmarkedSounds;
    const updated = current.includes(soundId)
      ? current.filter((id) => id !== soundId)
      : [...current, soundId];
    set({ bookmarkedSounds: updated });
    get().persistState();
  },

  _hasHydrated: false,
  setHasHydrated: (hasHydrated: boolean) => set({ _hasHydrated: hasHydrated }),

  hydrate: async () => {
    try {
      let raw: string | null = null;
      if (Platform.OS === "web") {
        raw = localStorage.getItem(STORAGE_KEY);
      } else {
        raw = await AsyncStorage.getItem(STORAGE_KEY);
      }
      if (raw) {
        const data = JSON.parse(raw);
        set({
          darkMode: typeof data.darkMode === "boolean" ? data.darkMode : false,
          listGoals: Array.isArray(data.listGoals) ? data.listGoals : [],
          listNotes: Array.isArray(data.listNotes) ? data.listNotes : [],
          bookmarkedSounds: Array.isArray(data.bookmarkedSounds)
            ? data.bookmarkedSounds
            : [],
        });
      }
    } catch (e) {
      console.error("Failed to hydrate store", e);
    }
    set({ _hasHydrated: true });
  },

  persistState: async () => {
    try {
      const { darkMode, listGoals, listNotes, bookmarkedSounds } = get();
      const data = JSON.stringify({
        darkMode,
        listGoals,
        listNotes,
        bookmarkedSounds,
      });
      if (Platform.OS === "web") {
        localStorage.setItem(STORAGE_KEY, data);
      } else {
        await AsyncStorage.setItem(STORAGE_KEY, data);
      }
    } catch (e) {
      console.error("Failed to persist state", e);
    }
  },
  showPaywallModal: 0,
  setShowPaywallModal: (showPaywallModal: number) => {
    set({ showPaywallModal });
    get().persistState();
  },

  hasActivePlan: false,
  setHasActivePlan: (hasActivePlan: boolean) => {
    set({ hasActivePlan });
    get().persistState();
  },
}));
