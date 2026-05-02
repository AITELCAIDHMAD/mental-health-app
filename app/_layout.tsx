import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Drawer } from 'expo-router/drawer';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { IconSymbol } from '@/components/ui/icon-symbol';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Drawer
          screenOptions={{
            headerShown: true,
            drawerActiveTintColor: colors.tint,
            drawerInactiveTintColor: colors.icon,
            drawerStyle: {
              backgroundColor: colors.background,
            },
            headerStyle: {
              backgroundColor: colors.background,
            },
            headerTintColor: colors.text,
          }}
        >
          <Drawer.Screen
            name="(tabs)"
            options={{
              headerShown: true,
              drawerLabel: 'Home',
              title: 'Mental Health',
              drawerIcon: ({ color, size }) => (
                <IconSymbol name="house.fill" color={color} size={size} />
              ),
            }}
          />
          <Drawer.Screen
            name="goals"
            options={{
              drawerLabel: 'Goals',
              title: 'Goals',
              headerShown: true,
              drawerIcon: ({ color, size }) => (
                <IconSymbol name="target" color={color} size={size} />
              ),
            }}
          />
          <Drawer.Screen
            name="notes"
            options={{
              drawerLabel: 'Notes',
              title: 'Notes',
              headerShown: true,
              drawerIcon: ({ color, size }) => (
                <IconSymbol name="note.text" color={color} size={size} />
              ),
            }}
          />
          <Drawer.Screen
            name="modal"
            options={{
              drawerItemStyle: { display: 'none' },
              title: 'Modal',
            }}
          />
        </Drawer>
        <StatusBar style="auto" />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
