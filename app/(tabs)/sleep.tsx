import { Colors } from "@/constants/theme";
import { useGlobalStore } from "@/hooks/zustend";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Slider from "@react-native-community/slider";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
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
import { fetchJson } from "../fetch";

interface MusicTrack extends Track {
  id: string;
  url: string;
  title: string;
  artist: string;
  duration: number;
}

type TabType = "all" | "pinned";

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
  const [pinnedTracks, setPinnedTracks] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>("all");

  const setShowPaywallModal = useGlobalStore((state) => state.setShowPaywallModal);
  const hasActivePlan = useGlobalStore((state) => state.hasActivePlan);

  useEffect(() => {
    fetchPlaylist();
    loadPinnedTracks();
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
      const response = await fetchJson<MusicTrack[]>({ url: "https://calme.lafloryal.com/sleep.json" });
      if (response.success) {
        setPlaylist(response.data);
      } else {
        setPlaylistError("Failed to load playlist. Please try again.");
      }
    } catch (error) {
      console.error("Error fetching playlist:", error);
      setPlaylistError("Failed to load playlist. Please try again.");
    } finally {
      setIsLoadingPlaylist(false);
    }
  };

  const loadPinnedTracks = async () => {
    try {
      const savedPinnedTracks = await AsyncStorage.getItem("pinnedSleepTracks");
      if (savedPinnedTracks) {
        setPinnedTracks(new Set(JSON.parse(savedPinnedTracks)));
      }
    } catch (error) {
      console.error("Error loading pinned tracks:", error);
    }
  };

  const savePinnedTracks = async (tracks: Set<string>) => {
    try {
      await AsyncStorage.setItem("pinnedSleepTracks", JSON.stringify(Array.from(tracks)));
    } catch (error) {
      console.error("Error saving pinned tracks:", error);
    }
  };

  const togglePinTrack = async (trackId: string) => {
    const newPinnedTracks = new Set(pinnedTracks);
    if (newPinnedTracks.has(trackId)) {
      newPinnedTracks.delete(trackId);
    } else {
      newPinnedTracks.add(trackId);
    }
    setPinnedTracks(newPinnedTracks);
    await savePinnedTracks(newPinnedTracks);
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

    // check if user has active plan
    if (!hasActivePlan) {
      setShowPaywallModal(new Date().getTime());
      return;
    }

    const state = await TrackPlayer.getPlaybackState();
    if (state.state === State.Playing) {
      await TrackPlayer.pause();
    } else {
      await TrackPlayer.play();
    }
  };

  const skipToNext = async () => {

    // check if user has active plan
    if (!hasActivePlan) {
      setShowPaywallModal(new Date().getTime());
      return;
    }

    try {
      const queue = await TrackPlayer.getQueue();
      const currentIndex = await TrackPlayer.getActiveTrackIndex();

      if (queue.length === 0 || currentIndex === null || currentIndex === undefined) {
        return;
      }

      // Only skip if not at the end of queue (unless repeat is on)
      if (currentIndex < queue.length - 1 || repeatMode !== RepeatMode.Off) {
        await TrackPlayer.skipToNext();
      }
    } catch (error) {
      console.error("Error skipping to next:", error);
    }
  };

  const skipToPrevious = async () => {

    // check if user has active plan
    if (!hasActivePlan) {
      setShowPaywallModal(new Date().getTime());
      return;
    }

    try {
      const queue = await TrackPlayer.getQueue();
      const currentIndex = await TrackPlayer.getActiveTrackIndex();

      if (queue.length === 0 || currentIndex === null || currentIndex === undefined) {
        return;
      }

      // Only skip if not at the start of queue
      if (currentIndex > 0 || repeatMode !== RepeatMode.Off) {
        await TrackPlayer.skipToPrevious();
      }
    } catch (error) {
      console.error("Error skipping to previous:", error);
    }
  };

  const seekTo = async (position: number) => {


    // check if user has active plan
    if (!hasActivePlan) {
      setShowPaywallModal(new Date().getTime());
      return;
    }

    await TrackPlayer.seekTo(position);
  };

  const toggleRepeatMode = async () => {


    // check if user has active plan
    if (!hasActivePlan) {
      setShowPaywallModal(new Date().getTime());
      return;
    }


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
    if (!hasActivePlan) {
      setShowPaywallModal(new Date().getTime());
      return;
    }

    try {
      // Validate index before skipping
      if (index < 0 || index >= playlist.length) {
        console.error("Invalid track index:", index);
        return;
      }

      const queue = await TrackPlayer.getQueue();
      if (queue.length === 0) {
        console.error("Queue is empty");
        return;
      }

      await TrackPlayer.skip(index);
      await TrackPlayer.play();
    } catch (error) {
      console.error("Error playing track:", error);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const getFilteredAndSortedPlaylist = (): MusicTrack[] => {
    // Filter by active tab
    let filteredPlaylist = playlist;

    if (activeTab === "pinned") {
      filteredPlaylist = playlist.filter((track) => pinnedTracks.has(track.id));
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filteredPlaylist = filteredPlaylist.filter((track) =>
        track.title.toLowerCase().includes(query) ||
        track.artist.toLowerCase().includes(query)
      );
    }

    // Sort: pinned tracks first (only for "all" tab), then regular tracks
    if (activeTab === "all") {
      return filteredPlaylist.sort((a, b) => {
        const aIsPinned = pinnedTracks.has(a.id);
        const bIsPinned = pinnedTracks.has(b.id);

        if (aIsPinned && !bIsPinned) return -1;
        if (!aIsPinned && bIsPinned) return 1;
        return 0;
      });
    }

    return filteredPlaylist;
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

      {/* Tab Container */}
      <View
        style={[
          styles.tabContainer,
          { borderBottomColor: isDarkMode ? "#333" : "#e0e0e0" },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === "all" && styles.activeTab,
            activeTab === "all" && { borderBottomColor: colors.text },
          ]}
          onPress={() => setActiveTab("all")}
          data-tooltip-id="global"
          data-tooltip-content="View all tracks"
        >
          <Ionicons
            name="musical-notes"
            size={18}
            color={activeTab === "all" ? colors.text : colors.text + "60"}
            style={styles.tabIcon}
          />
          <Text
            style={[
              styles.tabText,
              {
                color: activeTab === "all" ? colors.text : colors.text + "60",
              },
            ]}
          >
            All Tracks
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === "pinned" && styles.activeTab,
            activeTab === "pinned" && { borderBottomColor: colors.text },
          ]}
          onPress={() => setActiveTab("pinned")}
          data-tooltip-id="global"
          data-tooltip-content="View pinned tracks"
        >
          <Ionicons
            name="pin"
            size={18}
            color={activeTab === "pinned" ? colors.text : colors.text + "60"}
            style={styles.tabIcon}
          />
          <Text
            style={[
              styles.tabText,
              {
                color:
                  activeTab === "pinned" ? colors.text : colors.text + "60",
              },
            ]}
          >
            Pinned ({pinnedTracks.size})
          </Text>
        </TouchableOpacity>
      </View>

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
              size={24}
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
              size={28}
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
              size={24}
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
              size={18}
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
          {activeTab === "all" ? "Playlist" : "Pinned Tracks"}
        </Text>

        {/* Search Input */}
        <View
          style={[
            styles.searchContainer,
            {
              backgroundColor: isDarkMode ? "#1a1a1a" : "#f5f5f5",
              borderColor: isDarkMode ? "#333" : "#ddd",
            },
          ]}
        >
          <Ionicons
            name="search"
            size={18}
            color={colors.text}
            style={styles.searchIcon}
          />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search songs..."
            placeholderTextColor={colors.text + "60"}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery("")}
              style={styles.clearButton}
              data-tooltip-id="global"
              data-tooltip-content="Clear search"
            >
              <Ionicons
                name="close-circle"
                size={18}
                color={colors.text + "60"}
              />
            </TouchableOpacity>
          )}
        </View>

        {getFilteredAndSortedPlaylist().length === 0 && activeTab === "pinned" ? (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="pin-outline"
              size={64}
              color={colors.text + "40"}
            />
            <Text style={[styles.emptyText, { color: colors.text }]}>
              No pinned tracks yet
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.text }]}>
              Pin your favorite tracks to find them quickly
            </Text>
          </View>
        ) : (
          <FlatList
            data={getFilteredAndSortedPlaylist()}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => {
              const isPinned = pinnedTracks.has(item.id);
              const originalIndex = playlist.findIndex((t) => t.id === item.id);

              return (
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
                  onPress={() => {
                    if (originalIndex !== -1) {
                      playTrack(originalIndex);
                    }
                  }}
                  disabled={originalIndex === -1}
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
                      <View style={styles.titleRow}>
                        <Text
                          style={[
                            styles.playlistTitle,
                            { color: colors.text },
                          ]}
                        >
                          {item.title}
                        </Text>
                        {isPinned && activeTab === "all" && (
                          <Ionicons
                            name="pin"
                            size={16}
                            color={colors.text}
                            style={styles.pinnedIndicator}
                          />
                        )}
                      </View>
                      <Text
                        style={[
                          styles.playlistArtist,
                          { color: colors.text, opacity: 0.7 },
                        ]}
                      >
                        {item.artist} • {formatTime(item.duration)}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => togglePinTrack(item.id)}
                      style={styles.pinButton}
                      data-tooltip-id="global"
                      data-tooltip-content={isPinned ? "Unpin" : "Pin to top"}
                    >
                      <Ionicons
                        name={isPinned ? "pin" : "pin-outline"}
                        size={24}
                        color={isPinned ? colors.text : colors.text + "60"}
                      />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              );
            }}
          />
        )}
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
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 12,
    marginTop: 12,
  },
  tabContainer: {
    flexDirection: "row",
    borderBottomWidth: 1,
    marginBottom: 10,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  activeTab: {
    borderBottomWidth: 2,
  },
  tabIcon: {
    marginRight: 4,
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
  },
  playerContainer: {
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
  },
  trackTitle: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 2,
  },
  trackArtist: {
    fontSize: 13,
    textAlign: "center",
    marginBottom: 8,
    opacity: 0.7,
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  slider: {
    flex: 1,
    marginHorizontal: 8,
  },
  timeText: {
    fontSize: 11,
    width: 35,
    textAlign: "center",
  },
  controlsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  controlButton: {
    padding: 4,
  },
  playButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  playlistContainer: {
    flex: 1,
  },
  playlistHeader: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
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
    marginTop: 8,
    alignItems: "center",
  },
  repeatButton: {
    padding: 6,
    position: "relative",
  },
  repeatOneText: {
    position: "absolute",
    fontSize: 7,
    fontWeight: "bold",
    bottom: 6,
    right: 6,
  },
  repeatLabel: {
    fontSize: 10,
    marginTop: 2,
    opacity: 0.8,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 10,
    borderWidth: 1,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  clearButton: {
    padding: 4,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  pinnedIndicator: {
    marginLeft: 8,
  },
  pinButton: {
    padding: 8,
    marginLeft: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    paddingTop: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
    textAlign: "center",
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    opacity: 0.7,
  },
});