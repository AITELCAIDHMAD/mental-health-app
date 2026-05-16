export type MoodLevel = 'great' | 'good' | 'okay' | 'bad' | 'terrible';

export interface MoodEntry {
  id: string;
  date: string;
  mood: MoodLevel;
  note?: string;
  timestamp: number;
  triggers?: string[];
  activities?: string[];
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  date: string;
  timestamp: number;
  mood?: MoodLevel;
  tags?: string[];
  isGratitude?: boolean;
  isFavorite?: boolean;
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
  category?: 'anxiety' | 'stress' | 'sleep' | 'focus';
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

export interface Affirmation {
  id: string;
  text: string;
  category: string;
}

export interface AnxietyTechnique {
  id: string;
  name: string;
  description: string;
  steps: string[];
  duration: number;
  icon: string;
}

export interface MoodStats {
  averageMood: number;
  totalEntries: number;
  streak: number;
  moodDistribution: Record<MoodLevel, number>;
  commonTriggers: string[];
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: number;
  completedAt?: number;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
}

export interface CommunityPost {
  id: string;
  title: string;
  description?: string;
  videoUrl: string;
  videoId: string;
  thumbnailUrl: string;
  author: string;
  category?: 'meditation' | 'motivation' | 'anxiety' | 'depression' | 'sleep' | 'general';
  likes: number;
  isLiked?: boolean;
  timestamp: number;
  suggestedBy?: string;
}

export interface SleepSound {
  id: string;
  title: string;
  description: string;
  duration: number;
  category: 'nature' | 'white-noise' | 'music' | 'ambient' | 'binaural';
  audioUrl: string;
  coverImage?: string;
}
