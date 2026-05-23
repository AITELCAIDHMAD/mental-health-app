import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { SLEEP_SOUNDS } from '@/constants/data';
import { Colors } from '@/constants/theme';
import { useGlobalStore } from '@/hooks/zustend';
import type { SleepSound } from '@/types';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

type TabType = 'all' | 'nature' | 'white-noise' | 'music' | 'ambient' | 'binaural' | 'bookmarks';

interface PlayerState {
  isPlaying: boolean;
  isLooping: boolean;
  currentTime: number;
  duration: number;
  volume: number;
}

export default function SleepScreen() {
  const darkMode = useGlobalStore((state) => state.darkMode);
  const colors = Colors[darkMode ? 'dark' : 'light'];
  const bookmarkedSounds = useGlobalStore((state) => state.bookmarkedSounds);
  const toggleBookmark = useGlobalStore((state) => state.toggleBookmark);

  const [selectedTab, setSelectedTab] = useState<TabType>('all');
  const [selectedSound, setSelectedSound] = useState<SleepSound | null>(null);
  const [playerState, setPlayerState] = useState<PlayerState>({
    isPlaying: false,
    isLooping: false,
    currentTime: 0,
    duration: 0,
    volume: 1.0,
  });

  const soundRef = useRef<Audio.Sound | null>(null);
  const hasActivePlan = useGlobalStore((state) => state.hasActivePlan);
  const setShowPaywallModal = useGlobalStore((state) => state.setShowPaywallModal);

  useEffect(() => {
    Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: true,
      shouldDuckAndroid: true,
    });

    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  useEffect(() => {
    if (soundRef.current) {
      soundRef.current.setIsLoopingAsync(playerState.isLooping);
    }
  }, [playerState.isLooping]);

  const loadAndPlaySound = async (sound: SleepSound) => {
    if (!hasActivePlan) {
      setShowPaywallModal(new Date().getTime());
      return;
    }

    try {
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: sound.audioUrl },
        { shouldPlay: true, isLooping: playerState.isLooping, volume: playerState.volume },
        onPlaybackStatusUpdate
      );

      soundRef.current = newSound;
      setSelectedSound(sound);
      setPlayerState((prev) => ({ ...prev, isPlaying: true }));
    } catch (error) {
      console.error('Error loading sound:', error);
    }
  };

  const onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      setPlayerState((prev) => ({
        ...prev,
        currentTime: status.positionMillis / 1000,
        duration: status.durationMillis ? status.durationMillis / 1000 : prev.duration,
        isPlaying: status.isPlaying,
      }));
    }
  };

  const togglePlayPause = async () => {
    if (!soundRef.current) return;

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      if (playerState.isPlaying) {
        await soundRef.current.pauseAsync();
      } else {
        await soundRef.current.playAsync();
      }
    } catch (error) {
      console.error('Error toggling play/pause:', error);
    }
  };

  const toggleLoop = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPlayerState((prev) => ({ ...prev, isLooping: !prev.isLooping }));
  };

  const handleSeek = async (value: number) => {
    if (!soundRef.current) return;
    try {
      await soundRef.current.setPositionAsync(value * 1000);
    } catch (error) {
      console.error('Error seeking:', error);
    }
  };

  const handleVolumeChange = async (value: number) => {
    if (!soundRef.current) return;
    try {
      await soundRef.current.setVolumeAsync(value);
      setPlayerState((prev) => ({ ...prev, volume: value }));
    } catch (error) {
      console.error('Error changing volume:', error);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getCategoryEmoji = (category: string): string => {
    switch (category) {
      case 'nature':
        return '🌿';
      case 'white-noise':
        return '🔊';
      case 'music':
        return '🎵';
      case 'ambient':
        return '🌌';
      case 'binaural':
        return '🧠';
      case 'bookmarks':
        return '⭐';
      default:
        return '🌙';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'nature':
        return colors.success;
      case 'white-noise':
        return colors.info;
      case 'music':
        return colors.warning;
      case 'ambient':
        return '#9b59b6';
      case 'binaural':
        return '#e74c3c';
      default:
        return colors.tint;
    }
  };

  const filteredSounds = selectedTab === 'all'
    ? SLEEP_SOUNDS
    : selectedTab === 'bookmarks'
      ? SLEEP_SOUNDS.filter((sound) => bookmarkedSounds.includes(sound.id))
      : SLEEP_SOUNDS.filter((sound) => sound.category === selectedTab);

  const tabs: Array<{ id: TabType; label: string }> = [
    { id: 'all', label: '🌙 All' },
    { id: 'nature', label: '🌿 Nature' },
    { id: 'white-noise', label: '🔊 White Noise' },
    { id: 'music', label: '🎵 Music' },
    { id: 'ambient', label: '🌌 Ambient' },
    { id: 'binaural', label: '🧠 Binaural' },
    { id: 'bookmarks', label: '⭐ Bookmarks' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ThemedView style={[styles.header, { borderBottomColor: colors.border }]}>
        <ThemedText type="title" style={styles.title}>
          Sleep Sounds
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: colors.icon }]}>
          Relaxing sounds to help you sleep better
        </ThemedText>
      </ThemedView>


    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  tabScroll: {
    maxHeight: 60,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  tabContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  soundCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  soundHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  categoryBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  bookmarkButton: {
    padding: 4,
  },
  bookmarkIcon: {
    fontSize: 24,
  },
  soundTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  soundDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  soundDuration: {
    fontSize: 14,
  },
  player: {
    borderTopWidth: 1,
    padding: 20,
    paddingBottom: 40,
  },
  playerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  playerInfo: {
    flex: 1,
  },
  playerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  playerCategory: {
    fontSize: 14,
  },
  playerBookmarkButton: {
    padding: 4,
  },
  playerBookmarkIcon: {
    fontSize: 28,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  timeText: {
    fontSize: 12,
    minWidth: 40,
  },
  slider: {
    flex: 1,
    height: 40,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlIcon: {
    fontSize: 24,
  },
  playButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playIcon: {
    fontSize: 28,
  },
  volumeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  volumeIcon: {
    fontSize: 20,
  },
  volumeSlider: {
    flex: 1,
    height: 40,
  },
});
