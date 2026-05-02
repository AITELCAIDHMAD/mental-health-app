import { DrawerContentScrollView, DrawerItem } from '@react-navigation/drawer';
import { useRouter, usePathname } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { View, StyleSheet } from 'react-native';

export function CustomDrawerContent(props: any) {
  const router = useRouter();
  const pathname = usePathname();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const isActive = (path: string) => pathname === path || pathname.startsWith(path);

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
      </View>
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  drawerContent: {
    flex: 1,
  },
});
