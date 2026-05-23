import { Colors } from "@/constants/theme";
import { useGlobalStore } from "@/hooks/zustend";
import { storageService } from "@/utils/storage";
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import YoutubePlayer from "react-native-youtube-iframe";
import { fetchJson } from "../fetch";

interface MotivationalVideo {
  id: string;
  title: string;
  videoId: string;
  duration: string;
  category: string;
}

type TabType = 'all' | 'pinned';



export default function Motivation() {
  const isDarkMode = useGlobalStore((state) => state.darkMode);
  const colors = Colors[isDarkMode ? 'dark' : 'light'];
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [motivationalVideos, setMotivationalVideos] = useState<MotivationalVideo[]>([]);
  const [pinnedVideoIds, setPinnedVideoIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const setShowPaywallModal = useGlobalStore((state) => state.setShowPaywallModal);
  const hasActivePlan = useGlobalStore((state) => state.hasActivePlan);

  useEffect(() => {
    const fetchMotivationalVideos = async () => {
      const response = await fetchJson<MotivationalVideo[]>({ url: "https://calme.lafloryal.com/motivation.json" });
      if (response.success) {
        setMotivationalVideos(response.data);
      } else {
        console.error("Error fetching motivational videos:", response.error);
      }
    };
    fetchMotivationalVideos();
  }, []);

  useEffect(() => {
    const loadPinnedVideos = async () => {
      const pinned = await storageService.getPinnedVideos();
      setPinnedVideoIds(pinned);
    };
    loadPinnedVideos();
  }, []);

  const handleTogglePin = async (videoId: string) => {
    await storageService.togglePinnedVideo(videoId);
    const updatedPinned = await storageService.getPinnedVideos();
    setPinnedVideoIds(updatedPinned);
  };

  const filteredVideos = activeTab === 'all'
    ? motivationalVideos
    : motivationalVideos.filter(video => pinnedVideoIds.includes(video.id));

  const renderVideoItem = ({ item }: { item: MotivationalVideo }) => {
    const isPinned = pinnedVideoIds.includes(item.id);

    return (
      <View style={[styles.videoContainer, { backgroundColor: isDarkMode ? '#1a1a1a' : '#ffffff' }]}>
        <View style={styles.playerWrapper}>
          <YoutubePlayer
            height={220}
            videoId={item.videoId}
            play={playingId === item.id}
            onChangeState={(state: any) => {
              //check if user has active plan
              if (!hasActivePlan) {
                setShowPaywallModal(new Date().getTime());
                return;
              }
              if (state === "ended" || state === "paused") {
                setPlayingId(null);
              } else if (state === "playing") {
                setPlayingId(item.id);
              }
            }}
          />
          <TouchableOpacity
            style={[styles.pinButton, { backgroundColor: isDarkMode ? 'rgba(0, 0, 0, 0.7)' : 'rgba(255, 255, 255, 0.9)' }]}
            onPress={() => handleTogglePin(item.id)}
            activeOpacity={0.7}
          >
            <MaterialIcons
              name={isPinned ? "bookmark" : "bookmark-border"}
              size={24}
              color={isPinned ? '#ff6b6b' : colors.text}
            />
          </TouchableOpacity>
        </View>
        <View style={styles.videoInfo}>
          <Text style={[styles.videoTitle, { color: colors.text }]}>
            {item.title}
          </Text>
          <View style={styles.metaContainer}>
            <Text style={[styles.categoryText, { color: colors.text, opacity: 0.7 }]}>
              {item.category}
            </Text>
            <Text style={[styles.durationText, { color: colors.text, opacity: 0.7 }]}>
              {item.duration}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Motivational Videos
        </Text>
        <Text style={[styles.headerSubtitle, { color: colors.text, opacity: 0.7 }]}>
          Boost your mental wellness with inspiring content
        </Text>
      </View>

      <View style={[styles.tabContainer, { borderBottomColor: isDarkMode ? '#333' : '#e0e0e0' }]}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'all' && styles.activeTab,
            activeTab === 'all' && { borderBottomColor: '#ff6b6b' }
          ]}
          onPress={() => setActiveTab('all')}
          activeOpacity={0.7}
        >
          <MaterialIcons
            name="video-library"
            size={20}
            color={activeTab === 'all' ? '#ff6b6b' : colors.text}
            style={styles.tabIcon}
          />
          <Text style={[
            styles.tabText,
            { color: activeTab === 'all' ? '#ff6b6b' : colors.text }
          ]}>
            All Videos
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'pinned' && styles.activeTab,
            activeTab === 'pinned' && { borderBottomColor: '#ff6b6b' }
          ]}
          onPress={() => setActiveTab('pinned')}
          activeOpacity={0.7}
        >
          <MaterialIcons
            name="bookmark"
            size={20}
            color={activeTab === 'pinned' ? '#ff6b6b' : colors.text}
            style={styles.tabIcon}
          />
          <Text style={[
            styles.tabText,
            { color: activeTab === 'pinned' ? '#ff6b6b' : colors.text }
          ]}>
            Pinned ({pinnedVideoIds.length})
          </Text>
        </TouchableOpacity>
      </View>

      {filteredVideos.length === 0 && activeTab === 'pinned' ? (
        <View style={styles.emptyContainer}>
          <MaterialIcons name="bookmark-border" size={64} color={colors.text} style={{ opacity: 0.3 }} />
          <Text style={[styles.emptyText, { color: colors.text, opacity: 0.6 }]}>
            No pinned videos yet
          </Text>
          <Text style={[styles.emptySubtext, { color: colors.text, opacity: 0.5 }]}>
            Tap the bookmark icon on any video to save it here
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredVideos}
          renderItem={renderVideoItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
  },
  tabContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  activeTab: {
    borderBottomWidth: 2,
  },
  tabIcon: {
    marginRight: 6,
  },
  tabText: {
    fontSize: 16,
    fontWeight: "600",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  videoContainer: {
    marginBottom: 24,
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  playerWrapper: {
    width: "100%",
    aspectRatio: 16 / 9,
    position: "relative",
  },
  pinButton: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  videoInfo: {
    padding: 16,
  },
  videoTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  metaContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryText: {
    fontSize: 14,
    fontWeight: "500",
  },
  durationText: {
    fontSize: 14,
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
  },
});