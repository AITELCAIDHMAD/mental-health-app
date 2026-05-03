import create from "zustand";

interface Goal {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: number;
  completedAt: number;
}

// Example state for demonstration, adjust according to your app's needs
type AppState = {
  darkMode: boolean;
  setDarkMode: (darkMode: boolean) => void;

  listGoals: Goal[];
  setListGoals: (listGoals: Goal[]) => void;
};

export const useGlobalStore = create<AppState>((set, get) => ({
  darkMode: false,
  setDarkMode: (darkMode: boolean) => set({ darkMode }),
  listGoals: [],
  setListGoals: (listGoals: Goal[]) => set({ listGoals }),
}));
