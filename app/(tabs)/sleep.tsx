import { Colors } from "@/constants/theme";
import { useGlobalStore } from "@/hooks/zustend";
import { Ionicons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import TrackPlayer, {
  Capability,
  Event,
  RepeatMode,
  State,
  Track,
  usePlaybackState,
  useProgress,
} from "react-native-track-player";

interface MusicTrack extends Track {
  id: string;
  url: string;
  title: string;
  artist: string;
  duration: number;
}

export default function Sleep() {
  const isDarkMode = useGlobalStore((state) => state.darkMode);
  const colors = Colors[isDarkMode ? "dark" : "light"];
  const playbackState = usePlaybackState();
  const progress = useProgress();

  const [currentTrack, setCurrentTrack] = useState<MusicTrack | null>(null);
  const [isPlayerReady, setIsPlayerReady] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>(RepeatMode.Off);
  const [playlist, setPlaylist] = useState<MusicTrack[]>([]);
  const [isLoadingPlaylist, setIsLoadingPlaylist] = useState(true);
  const [playlistError, setPlaylistError] = useState<string | null>(null);

  useEffect(() => {
    fetchPlaylist();
    return () => {
      TrackPlayer.reset();
    };
  }, []);

  useEffect(() => {
    if (playlist.length > 0 && !isPlayerReady) {
      setupPlayer();
    }
  }, [playlist]);

  const fetchPlaylist = async () => {
    try {
      setIsLoadingPlaylist(true);
      setPlaylistError(null);
      const response = await fetch("https://calme.lafloryal.com/sleep.json");
      
      if (!response.ok) {
        throw new Error("Failed to fetch playlist");
      }
      
      const data = await response.json();
      
      // Add id to each track if not present
      const playlistWithIds = data.map((track: any, index: number) => ({
        ...track,
        id: track.id || String(index + 1),
      }));
      
      setPlaylist(playlistWithIds);
    } catch (error) {
      console.error("Error fetching playlist:", error);
      setPlaylistError("Failed to load playlist. Please try again.");
    } finally {
      setIsLoadingPlaylist(false);
    }
  };

  const setupPlayer = async () => {
    try {
      await TrackPlayer.setupPlayer();
      await TrackPlayer.updateOptions({
        capabilities: [
          Capability.Play,
          Capability.Pause,
          Capability.SkipToNext,
          Capability.SkipToPrevious,
          Capability.SeekTo,
        ],
        compactCapabilities: [
          Capability.Play,
          Capability.Pause,
          Capability.SkipToNext,
          Capability.SkipToPrevious,
        ],
      });

      await TrackPlayer.add(playlist);
      await TrackPlayer.setRepeatMode(RepeatMode.Off);
      setIsPlayerReady(true);

      TrackPlayer.addEventListener(Event.PlaybackActiveTrackChanged, async () => {
        const track = await TrackPlayer.getActiveTrack();
        setCurrentTrack(track as MusicTrack);
      });
    } catch (error) {
      console.error("Error setting up player:", error);
    }
  };

  const togglePlayback = async () => {
    const state = await TrackPlayer.getPlaybackState();
    if (state.state === State.Playing) {
      await TrackPlayer.pause();
    } else {
      await TrackPlayer.play();
    }
  };

  const skipToNext = async () => {
    await TrackPlayer.skipToNext();
  };

  const skipToPrevious = async () => {
    await TrackPlayer.skipToPrevious();
  };

  const seekTo = async (position: number) => {
    await TrackPlayer.seekTo(position);
  };

  const toggleRepeatMode = async () => {
    let newMode: RepeatMode;
    if (repeatMode === RepeatMode.Off) {
      newMode = RepeatMode.Queue;
    } else if (repeatMode === RepeatMode.Queue) {
      newMode = RepeatMode.Track;
    } else {
      newMode = RepeatMode.Off;
    }
    await TrackPlayer.setRepeatMode(newMode);
    setRepeatMode(newMode);
  };

  const getRepeatIcon = (): string => {
    switch (repeatMode) {
      case RepeatMode.Track:
        return "repeat";
      case RepeatMode.Queue:
        return "repeat";
      default:
        return "repeat";
    }
  };

  const playTrack = async (index: number) => {
    await TrackPlayer.skip(index);
    await TrackPlayer.play();
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const isPlaying = playbackState.state === State.Playing;

  if (isLoadingPlaylist || !isPlayerReady) {
    return (
      <View
        style={[
          styles.container,
          styles.centerContainer,
          { backgroundColor: colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={colors.text} />
        <Text style={[styles.loadingText, { color: colors.text }]}>
          {isLoadingPlaylist ? "Loading Playlist..." : "Setting up Player..."}
        </Text>
      </View>
    );
  }

  if (playlistError) {
    return (
      <View
        style={[
          styles.container,
          styles.centerContainer,
          { backgroundColor: colors.background },
        ]}
      >
        <Text style={[styles.errorText, { color: colors.text }]}>
          {playlistError}
        </Text>
        <TouchableOpacity
          onPress={fetchPlaylist}
          style={[
            styles.retryButton,
            {
              backgroundColor: isDarkMode ? "#fff" : "#000",
            },
          ]}
          data-tooltip-id="global"
          data-tooltip-content="Retry loading playlist"
        >
          <Text
            style={[
              styles.retryButtonText,
              { color: isDarkMode ? "#000" : "#fff" },
            ]}
          >
            Retry
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (playlist.length === 0) {
    return (
      <View
        style={[
          styles.container,
          styles.centerContainer,
          { backgroundColor: colors.background },
        ]}
      >
        <Text style={[styles.errorText, { color: colors.text }]}>
          No tracks available
        </Text>
        <TouchableOpacity
          onPress={fetchPlaylist}
          style={[
            styles.retryButton,
            {
              backgroundColor: isDarkMode ? "#fff" : "#000",
            },
          ]}
          data-tooltip-id="global"
          data-tooltip-content="Retry loading playlist"
        >
          <Text
            style={[
              styles.retryButtonText,
              { color: isDarkMode ? "#000" : "#fff" },
            ]}
          >
            Retry
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <Text style={[styles.header, { color: colors.text }]}>
        Sleep Music
      </Text>

      {/* Player Controls */}
      <View
        style={[
          styles.playerContainer,
          {
            backgroundColor: isDarkMode ? "#1a1a1a" : "#f5f5f5",
            borderColor: isDarkMode ? "#333" : "#ddd",
          },
        ]}
      >
        <Text style={[styles.trackTitle, { color: colors.text }]}>
          {currentTrack?.title || "Select a track"}
        </Text>
        <Text style={[styles.trackArtist, { color: colors.text }]}>
          {currentTrack?.artist || ""}
        </Text>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <Text style={[styles.timeText, { color: colors.text }]}>
            {formatTime(progress.position)}
          </Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={progress.duration}
            value={progress.position}
            onSlidingComplete={seekTo}
            minimumTrackTintColor={isDarkMode ? "#fff" : "#000"}
            maximumTrackTintColor={isDarkMode ? "#666" : "#ccc"}
            thumbTintColor={isDarkMode ? "#fff" : "#000"}
          />
          <Text style={[styles.timeText, { color: colors.text }]}>
            {formatTime(progress.duration)}
          </Text>
        </View>

        {/* Control Buttons */}
        <View style={styles.controlsContainer}>
          <TouchableOpacity
            onPress={skipToPrevious}
            style={styles.controlButton}
            data-tooltip-id="global"
            data-tooltip-content="Previous Track"
          >
            <Ionicons
              name="play-skip-back"
              size={36}
              color={colors.text}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={togglePlayback}
            style={[
              styles.playButton,
              {
                backgroundColor: isDarkMode ? "#fff" : "#000",
              },
            ]}
            data-tooltip-id="global"
            data-tooltip-content={isPlaying ? "Pause" : "Play"}
          >
            <Ionicons
              name={isPlaying ? "pause" : "play"}
              size={40}
              color={isDarkMode ? "#000" : "#fff"}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={skipToNext}
            style={styles.controlButton}
            data-tooltip-id="global"
            data-tooltip-content="Next Track"
          >
            <Ionicons
              name="play-skip-forward"
              size={36}
              color={colors.text}
            />
          </TouchableOpacity>
        </View>

        {/* Repeat Mode Button */}
        <View style={styles.repeatContainer}>
          <TouchableOpacity
            onPress={toggleRepeatMode}
            style={styles.repeatButton}
            data-tooltip-id="global"
            data-tooltip-content={
              repeatMode === RepeatMode.Off
                ? "Repeat Off"
                : repeatMode === RepeatMode.Queue
                  ? "Repeat All"
                  : "Repeat One"
            }
          >
            <Ionicons
              name={getRepeatIcon() as any}
              size={24}
              color={repeatMode === RepeatMode.Off ? colors.text + "60" : colors.text}
            />
            {repeatMode === RepeatMode.Track && (
              <Text
                style={[
                  styles.repeatOneText,
                  { color: colors.text },
                ]}
              >
                1
              </Text>
            )}
          </TouchableOpacity>
          <Text style={[styles.repeatLabel, { color: colors.text }]}>
            {repeatMode === RepeatMode.Off
              ? "No Repeat"
              : repeatMode === RepeatMode.Queue
                ? "Repeat All"
                : "Repeat One"}
          </Text>
        </View>
      </View>

      {/* Playlist */}
      <View style={styles.playlistContainer}>
        <Text style={[styles.playlistHeader, { color: colors.text }]}>
          Playlist
        </Text>
        <FlatList
          data={playlist}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <TouchableOpacity
              style={[
                styles.playlistItem,
                {
                  backgroundColor:
                    currentTrack?.id === item.id
                      ? isDarkMode
                        ? "#2a2a2a"
                        : "#e0e0e0"
                      : "transparent",
                  borderColor: isDarkMode ? "#333" : "#ddd",
                },
              ]}
              onPress={() => playTrack(index)}
              data-tooltip-id="global"
              data-tooltip-content={`Play ${item.title}`}
            >
              <View style={styles.playlistItemContent}>
                <Ionicons
                  name={
                    currentTrack?.id === item.id && isPlaying
                      ? "volume-high"
                      : "musical-note"
                  }
                  size={24}
                  color={colors.text}
                  style={styles.playlistIcon}
                />
                <View style={styles.trackInfo}>
                  <Text
                    style={[
                      styles.playlistTitle,
                      { color: colors.text },
                    ]}
                  >
                    {item.title}
                  </Text>
                  <Text
                    style={[
                      styles.playlistArtist,
                      { color: colors.text, opacity: 0.7 },
                    ]}
                  >
                    {item.artist} • {formatTime(item.duration)}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  centerContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  errorText: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 24,
  },
  retryButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  header: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 24,
    marginTop: 20,
  },
  playerContainer: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    borderWidth: 1,
  },
  trackTitle: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  trackArtist: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 24,
    opacity: 0.7,
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },
  slider: {
    flex: 1,
    marginHorizontal: 12,
  },
  timeText: {
    fontSize: 12,
    width: 40,
    textAlign: "center",
  },
  controlsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 32,
  },
  controlButton: {
    padding: 12,
  },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  playlistContainer: {
    flex: 1,
  },
  playlistHeader: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
  },
  playlistItem: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  playlistItemContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  playlistIcon: {
    marginRight: 16,
  },
  trackInfo: {
    flex: 1,
  },
  playlistTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  playlistArtist: {
    fontSize: 14,
  },
  repeatContainer: {
    marginTop: 20,
    alignItems: "center",
  },
  repeatButton: {
    padding: 12,
    position: "relative",
  },
  repeatOneText: {
    position: "absolute",
    fontSize: 10,
    fontWeight: "bold",
    bottom: 12,
    right: 12,
  },
  repeatLabel: {
    fontSize: 12,
    marginTop: 4,
    opacity: 0.8,
  },
});