import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { SplashScreen, usePathname } from 'expo-router';
import { Drawer } from 'expo-router/drawer';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { CustomDrawerContent } from '@/components/custom-drawer-content';
import { Colors } from '@/constants/theme';
import { useGlobalStore } from '@/hooks/zustend';

// Import the onboarding modal
import { OnboardingModal } from './(tabs)/onboardingModal';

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


  try {
    SplashScreen.preventAutoHideAsync()
  } catch (e) {
    console.error(e)
  }

  const hydrate = useGlobalStore((s) => s.hydrate)
  const hasHydrated = useGlobalStore((s) => s._hasHydrated)
  useEffect(() => {

    const init = async () => {
      await hydrate()
      try {
        SplashScreen.hideAsync()
      } catch (e) {
        console.error(e)
      }
    }
    init()
  }, [])




  const pathname = usePathname();
  const darkMode = useGlobalStore((state) => state.darkMode);
  const colors = Colors[darkMode ? 'dark' : 'light'];




  // Onboarding modal state
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    // Check if onboarding completed
    (async () => {
      try {
        const onboardingCompleted = await AsyncStorage.getItem('onboardingCompleted');
        if (!onboardingCompleted) {
          setShowOnboarding(true);
        }
      } catch (e) {
        // Fallback: if storage fails, show onboarding.
        setShowOnboarding(true);
      }
    })();
  }, []);

  // Handler for closing onboarding modal
  const handleCloseOnboarding = async () => {
    setShowOnboarding(false);
    try {
      await AsyncStorage.setItem('onboardingCompleted', 'true');
    } catch (e) {
      // ignore write errors
    }
  };



  useEffect(() => {
    if (hasHydrated) {
      try {
        SplashScreen.hideAsync()
      } catch (e) {
        console.error(e)
      }
    }
  }, [hasHydrated])

  if (!hasHydrated) {
    return null // splash stays visible
  }


  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={darkMode ? DarkTheme : DefaultTheme}>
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
        <OnboardingModal visible={showOnboarding} onClose={handleCloseOnboarding} />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
