import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { usePathname } from 'expo-router';
import { Drawer } from 'expo-router/drawer';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

import { CustomDrawerContent } from '@/components/custom-drawer-content';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useGlobalStore } from '@/hooks/zustend';

export const unstable_settings = {
  anchor: '(tabs)',
};

function getHeaderTitle(pathname: string): string {
  if (pathname.includes('/goals')) return 'Goals';
  if (pathname.includes('/notes')) return 'Notes';
  if (pathname.includes('/journal')) return 'Journal';
  if (pathname.includes('/breathing')) return 'Breathe';
  if (pathname.includes('/resources')) return 'Resources';
  return 'Home';
}

export default function RootLayout() {
  const pathname = usePathname();
  const colorScheme = useColorScheme();

  const darkMode = useGlobalStore((state) => state.darkMode);
  const colors = Colors[darkMode ? 'dark' : 'light'];
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Drawer
          drawerContent={(props) => <CustomDrawerContent {...props} />}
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
              title: getHeaderTitle(pathname),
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
