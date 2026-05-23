import { Tabs } from 'expo-router';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useGlobalStore } from '@/hooks/zustend';

// Updated icon names to ensure correct appearance per screen purpose.
export default function TabLayout() {
  const darkMode = useGlobalStore((state) => state.darkMode);
  const colors = Colors[darkMode ? 'dark' : 'light'];
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.tint,
        headerShown: false,
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="house.fill" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          title: 'Journal',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="book.closed.fill" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="breathing"
        options={{
          title: 'Breathe',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="lungs.fill" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="motivation"
        options={{
          title: 'Motivation',
          tabBarIcon: ({ color }) => (
            <svg
              width={28}
              height={28}
              viewBox="0 0 24 24"
              fill={color}
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M8 7a4 4 0 1 1 8 0 4 4 0 0 1-8 0Zm6.5 8c2.485 0 4.5 2.015 4.5 4.5V21H5v-1.5C5 17.015 7.015 15 9.5 15h5ZM12 13a6 6 0 0 1 6 6v.5a.5.5 0 0 1-.5.5H6.5a.5.5 0 0 1-.5-.5V19a6 6 0 0 1 6-6Z" />
            </svg>
          ),

        }}
      />

      <Tabs.Screen
        name="goals"
        options={{
          title: 'Goals',
          href: null,
        }}
      />
      <Tabs.Screen
        name="notes"
        options={{
          title: 'Notes',
          href: null,
        }}
      />
      <Tabs.Screen
        name="sleep"
        options={{
          title: 'Sleep',
          href: null,
        }}
      />
    </Tabs>
  );
}
