import { Goal, Note } from "@/types";
import { create } from "zustand";

// Example state for demonstration, adjust according to your app's needs
type AppState = {
  darkMode: boolean;
  setDarkMode: (darkMode: boolean) => void;

  // Goals
  listGoals: Goal[];
  setListGoals: (listGoals: Goal[]) => void;

  // Notes
  listNotes: Note[];
  setListNotes: (listNotes: Note[]) => void;
};

export const useGlobalStore = create<AppState>((set, get) => ({
  darkMode: false,
  setDarkMode: (darkMode: boolean) => set({ darkMode }),

  // Goals
  listGoals: [],
  setListGoals: (listGoals: Goal[]) => set({ listGoals }),

  // Notes
  listNotes: [],
  setListNotes: (listNotes: Note[]) => set({ listNotes }),
}));
