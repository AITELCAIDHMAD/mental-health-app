import type { MoodEntry, MoodLevel, MoodStats } from '../types';
import { format, subDays, isAfter, parseISO } from 'date-fns';

export const getMoodValue = (mood: MoodLevel): number => {
  const moodValues: Record<MoodLevel, number> = {
    terrible: 1,
    bad: 2,
    okay: 3,
    good: 4,
    great: 5,
  };
  return moodValues[mood];
};

export const calculateMoodStats = (entries: MoodEntry[]): MoodStats => {
  if (entries.length === 0) {
    return {
      averageMood: 0,
      totalEntries: 0,
      streak: 0,
      moodDistribution: {
        great: 0,
        good: 0,
        okay: 0,
        bad: 0,
        terrible: 0,
      },
      commonTriggers: [],
    };
  }

  const totalMoodValue = entries.reduce((sum, entry) => sum + getMoodValue(entry.mood), 0);
  const averageMood = totalMoodValue / entries.length;

  const moodDistribution = entries.reduce((dist, entry) => {
    dist[entry.mood] = (dist[entry.mood] || 0) + 1;
    return dist;
  }, {} as Record<MoodLevel, number>);

  Object.keys(moodDistribution).forEach((mood) => {
    if (!moodDistribution[mood as MoodLevel]) {
      moodDistribution[mood as MoodLevel] = 0;
    }
  });

  const streak = calculateStreak(entries);

  const allTriggers = entries.flatMap((entry) => entry.triggers || []);
  const triggerCounts = allTriggers.reduce((counts, trigger) => {
    counts[trigger] = (counts[trigger] || 0) + 1;
    return counts;
  }, {} as Record<string, number>);

  const commonTriggers = Object.entries(triggerCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([trigger]) => trigger);

  return {
    averageMood,
    totalEntries: entries.length,
    streak,
    moodDistribution: {
      great: moodDistribution.great || 0,
      good: moodDistribution.good || 0,
      okay: moodDistribution.okay || 0,
      bad: moodDistribution.bad || 0,
      terrible: moodDistribution.terrible || 0,
    },
    commonTriggers,
  };
};

export const calculateStreak = (entries: MoodEntry[]): number => {
  if (entries.length === 0) return 0;

  const sortedEntries = [...entries].sort((a, b) => b.timestamp - a.timestamp);
  const today = format(new Date(), 'yyyy-MM-dd');
  
  let streak = 0;
  let currentDate = new Date();

  for (let i = 0; i < 365; i++) {
    const dateStr = format(currentDate, 'yyyy-MM-dd');
    const hasEntry = sortedEntries.some((entry) => entry.date === dateStr);

    if (hasEntry) {
      streak++;
      currentDate = subDays(currentDate, 1);
    } else {
      if (i === 0 && dateStr === today) {
        currentDate = subDays(currentDate, 1);
        continue;
      }
      break;
    }
  }

  return streak;
};

export const getLast7DaysMoodData = (entries: MoodEntry[]): { date: string; mood: number; label: string }[] => {
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    return {
      date: format(date, 'yyyy-MM-dd'),
      label: format(date, 'EEE'),
    };
  });

  return last7Days.map(({ date, label }) => {
    const entry = entries.find((e) => e.date === date);
    return {
      date,
      label,
      mood: entry ? getMoodValue(entry.mood) : 0,
    };
  });
};

export const getMoodColor = (mood: MoodLevel, isDark: boolean = false): string => {
  const colors = {
    great: '#10b981',
    good: '#84cc16',
    okay: '#f59e0b',
    bad: '#f97316',
    terrible: '#ef4444',
  };
  return colors[mood];
};

export const getMoodEmoji = (mood: MoodLevel): string => {
  const emojis = {
    great: '😊',
    good: '🙂',
    okay: '😐',
    bad: '😞',
    terrible: '😢',
  };
  return emojis[mood];
};

export const getMoodLabel = (mood: MoodLevel): string => {
  return mood.charAt(0).toUpperCase() + mood.slice(1);
};
