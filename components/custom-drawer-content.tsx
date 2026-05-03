import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useGlobalStore } from '@/hooks/zustend';
import { DrawerContentScrollView, DrawerItem } from '@react-navigation/drawer';
import { usePathname, useRouter } from 'expo-router';
import { StyleSheet, Switch, View } from 'react-native';
import { ThemedText } from './themed-text';

export function CustomDrawerContent(props: any) {
  const router = useRouter();
  const pathname = usePathname();
  const darkMode = useGlobalStore((state) => state.darkMode);
  const colors = Colors[darkMode ? 'dark' : 'light'];

  const isActive = (path: string) => pathname === path || pathname.startsWith(path);
  const setDarkMode = useGlobalStore((state) => state.setDarkMode);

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
