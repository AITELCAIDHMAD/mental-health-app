import { Colors } from "@/constants/theme";
import { useGlobalStore } from "@/hooks/zustend";
import { useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import YoutubePlayer from "react-native-youtube-iframe";

interface MotivationalVideo {
  id: string;
  title: string;
  videoId: string;
  duration: string;
  category: string;
}

const motivationalVideos: MotivationalVideo[] = [
  {
    id: "1",
    title: "Overcome Anxiety - Guided Meditation",
    videoId: "ZToicYcHIOU",
    duration: "10:00",
    category: "Meditation"
  },
  {
    id: "2",
    title: "Daily Motivation for Success",
    videoId: "g-jwWYX7Jlo",
    duration: "5:24",
    category: "Motivation"
  },
  {
    id: "3",
    title: "Stress Relief & Relaxation",
    videoId: "1ZYbU82GVz4",
    duration: "15:00",
    category: "Relaxation"
  },
  {
    id: "4",
    title: "Building Self Confidence",
    videoId: "w-HYZv6HzAs",
    duration: "12:30",
    category: "Self-Help"
  },
  {
    id: "5",
    title: "Mindfulness Practice",
    videoId: "nOJTbWC-ULc",
    duration: "8:45",
    category: "Mindfulness"
  },
  {
    id: "6",
    title: "Positive Affirmations for Mental Health",
    videoId: "4eo5XZPMvrE",
    duration: "20:00",
    category: "Affirmations"
  }
];

export default function Motivation() {
  const isDarkMode = useGlobalStore((state) => state.darkMode);
  const colors = Colors[isDarkMode ? 'dark' : 'light'];
  const [playingId, setPlayingId] = useState<string | null>(null);

  const renderVideoItem = ({ item }: { item: MotivationalVideo }) => (
    <View style={[styles.videoContainer, { backgroundColor: isDarkMode ? '#1a1a1a' : '#ffffff' }]}>
      <View style={styles.playerWrapper}>
        <YoutubePlayer
          height={220}
          videoId={item.videoId}
          play={playingId === item.id}
          onChangeState={(state: any) => {
            if (state === "ended" || state === "paused") {
              setPlayingId(null);
            } else if (state === "playing") {
              setPlayingId(item.id);
            }
          }}
        />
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
      <FlatList
        data={motivationalVideos}
        renderItem={renderVideoItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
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
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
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
});