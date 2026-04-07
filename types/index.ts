export type MoodLevel = 'great' | 'good' | 'okay' | 'bad' | 'terrible';

export interface MoodEntry {
  id: string;
  date: string;
  mood: MoodLevel;
  note?: string;
  timestamp: number;
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  date: string;
  timestamp: number;
  mood?: MoodLevel;
  tags?: string[];
}

export interface BreathingExercise {
  id: string;
  name: string;
  description: string;
  duration: number;
  inhale: number;
  hold: number;
  exhale: number;
  cycles: number;
}

export interface Resource {
  id: string;
  title: string;
  description: string;
  type: 'article' | 'video' | 'hotline' | 'website';
  url?: string;
  phone?: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  available247: boolean;
}
