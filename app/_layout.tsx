import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { usePathname } from 'expo-router';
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
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { OnboardingModal } from './modals/onboardingModal';
import Paywall from './modals/pricingModal';
import { initPurchases } from './modals/purchases';
import TrackPlayer from 'react-native-track-player';
import { PlaybackService } from '@/services/playbackService';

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
  const showPaywallModal = useGlobalStore((state) => state.showPaywallModal);
  const [ready, setReady] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const hasActivePlan = useGlobalStore((state) => state.hasActivePlan);

  // only one time
  useEffect(() => {
    (async () => {

      if (hasActivePlan) {
        return;
      }


      await initPurchases();
      setReady(true)
    })();
  }, [hasActivePlan]);

  const hydrate = useGlobalStore((s) => s.hydrate)
  const hasHydrated = useGlobalStore((s) => s._hasHydrated)
  useEffect(() => {

    const init = async () => {
      await hydrate()

    }
    init()
  }, [])

  // Register TrackPlayer service
  useEffect(() => {
    TrackPlayer.registerPlaybackService(() => PlaybackService);
  }, []);


  useEffect(() => {
    if (showPaywallModal && ready) {

      setShowModal(true);

    }
  }, [showPaywallModal, ready]);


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



  if (!hasHydrated) {
    return null // splash stays visible
  }


  return (
    <SafeAreaProvider>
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

          {showModal && <Paywall onClose={() => setShowModal(false)} />}
        </ThemeProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}
