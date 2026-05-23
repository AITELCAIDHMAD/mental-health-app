import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useGlobalStore } from '@/hooks/zustend';
import { DrawerContentScrollView, DrawerItem } from '@react-navigation/drawer';
import { usePathname, useRouter } from 'expo-router';
import { Alert, StyleSheet, Switch, TouchableOpacity, View } from 'react-native';
import Purchases from 'react-native-purchases';
import { ThemedText } from './themed-text';

export function CustomDrawerContent(props: any) {
  const router = useRouter();
  const pathname = usePathname();
  const darkMode = useGlobalStore((state) => state.darkMode);
  const colors = Colors[darkMode ? 'dark' : 'light'];

  const isActive = (path: string) => pathname === path || pathname.startsWith(path);
  const setDarkMode = useGlobalStore((state) => state.setDarkMode);


  const hasActivePlan = useGlobalStore((state) => state.hasActivePlan);
  const setHasActivePlan = useGlobalStore((state) => state.setHasActivePlan);

  const restorePurchases = async () => {
    const info = await Purchases.restorePurchases();
    const isPro = info.entitlements.active.pro;

    if (isPro) {
      Alert.alert('Restored', 'Premium is active on this device');
      setHasActivePlan(true);
    } else {
      Alert.alert('No Active Purchase', 'Nothing to restore');
      setHasActivePlan(false);
    }
  };

  return (
    <DrawerContentScrollView {...props}>
      <View style={styles.drawerContent}>
        <DrawerItem
          label="Home"
          icon={({ size }) => (
            <IconSymbol name="house.fill" color={isActive('/(tabs)') && !isActive('/(tabs)/goals') && !isActive('/(tabs)/notes') ? colors.tint : colors.icon} size={size} />
          )}
          onPress={() => router.push('/(tabs)')}
          labelStyle={{ color: isActive('/(tabs)') && !isActive('/(tabs)/goals') && !isActive('/(tabs)/notes') ? colors.tint : colors.text }}
          style={isActive('/(tabs)') && !isActive('/(tabs)/goals') && !isActive('/(tabs)/notes') ? { backgroundColor: colors.card } : undefined}
        />
        <DrawerItem
          label="Goals"
          icon={({ size }) => (
            <IconSymbol name="target" color={isActive('/(tabs)/goals') ? colors.tint : colors.icon} size={size} />
          )}
          onPress={() => router.push('/(tabs)/goals')}
          labelStyle={{ color: isActive('/(tabs)/goals') ? colors.tint : colors.text }}
          style={isActive('/(tabs)/goals') ? { backgroundColor: colors.card } : undefined}
        />
        <DrawerItem
          label="Notes"
          icon={({ size }) => (
            <IconSymbol name="note.text" color={isActive('/(tabs)/notes') ? colors.tint : colors.icon} size={size} />
          )}
          onPress={() => router.push('/(tabs)/notes')}
          labelStyle={{ color: isActive('/(tabs)/notes') ? colors.tint : colors.text }}
          style={isActive('/(tabs)/notes') ? { backgroundColor: colors.card } : undefined}
        />

        <DrawerItem
          label="Sleep"
          icon={({ size }) => (
            // Added SVG for the Sleep icon
            <svg
              width={size}
              height={size}
              viewBox="0 0 24 24"
              fill={isActive('/(tabs)/sleep') ? colors.tint : colors.icon}
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M20.354 15.354A9 9 0 0 1 8 3c-.553 0-.68.724-.218.953A7 7 0 1 0 20.307 15.572c.264-.14.186-.544-.047-.218z" />
            </svg>
          )}

          onPress={() => router.push('/(tabs)/sleep')}
          labelStyle={{ color: isActive('/(tabs)/sleep') ? colors.tint : colors.text }}
          style={isActive('/(tabs)/sleep') ? { backgroundColor: colors.card } : undefined}
        />

        <View
          style={{
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderBottomColor: colors.border ?? '#ccc',
            marginVertical: 16,
            marginHorizontal: 8,
          }}
        />

        <View style={styles.darkModeToggleContainer}>
          <IconSymbol name={darkMode ? "moon.stars.fill" : "sun.max.fill"} color={colors.icon} size={22} />
          <ThemedText style={{ marginLeft: 8, fontSize: 16 }}>
            {darkMode ? 'Dark' : 'Light'} mode
          </ThemedText>
          <Switch
            value={darkMode}
            onValueChange={setDarkMode}
            thumbColor={darkMode ? colors.tint : colors.card}
            trackColor={{ false: '#ccc', true: colors.tint }}
            style={{ marginLeft: 12, marginRight: 8 }}
            accessibilityLabel="Toggle dark mode"
          />
        </View>
      </View>


      {hasActivePlan ? (
        <View style={styles.darkModeToggleContainer}>
          <IconSymbol name="star.fill" color={colors.tint} size={22} />
          <ThemedText style={{ marginLeft: 8, fontSize: 16, color: colors.tint }}>
            Premium Active
          </ThemedText>
        </View>
      ) : (
        <View style={styles.darkModeToggleContainer}>
          <IconSymbol name="arrow.clockwise" color={colors.icon} size={22} />

          <TouchableOpacity
            style={{
              marginLeft: 12,
              marginRight: 8,
              paddingVertical: 6,
              paddingHorizontal: 13,
              backgroundColor: colors.tint,
              borderRadius: 16,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onPress={restorePurchases}
            accessibilityLabel="Restore purchases"
          >
            <ThemedText style={{ color: "#fff", fontSize: 16 }}> Restore Purchases</ThemedText>
          </TouchableOpacity>
        </View>
      )}


    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  drawerContent: {
    flex: 1,
  },
  darkModeToggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 24,
    marginLeft: 8,
    paddingVertical: 8,
  },
});
