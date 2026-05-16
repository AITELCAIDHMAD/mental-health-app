import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useGlobalStore } from '@/hooks/zustend';
import type { CommunityPost } from '@/types';
import { storageService } from '@/utils/storage';
import * as Haptics from 'expo-haptics';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { Alert, Image, Linking, Modal, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

const CATEGORIES = [
  { id: 'all', label: 'All', emoji: '🌟' },
  { id: 'meditation', label: 'Meditation', emoji: '🧘' },
  { id: 'motivation', label: 'Motivation', emoji: '💪' },
  { id: 'anxiety', label: 'Anxiety', emoji: '😰' },
  { id: 'depression', label: 'Depression', emoji: '💙' },
  { id: 'sleep', label: 'Sleep', emoji: '😴' },
  { id: 'general', label: 'General', emoji: '💬' },
] as const;

const SAMPLE_POSTS: CommunityPost[] = [
  {
    id: '1',
    title: '10 Minute Guided Meditation for Anxiety',
    description: 'A calming meditation to help reduce anxiety and stress',
    videoUrl: 'https://www.youtube.com/watch?v=O-6f5wQXSu8',
    videoId: 'O-6f5wQXSu8',
    thumbnailUrl: 'https://img.youtube.com/vi/O-6f5wQXSu8/hqdefault.jpg',
    author: 'Sarah M.',
    category: 'meditation',
    likes: 124,
    timestamp: Date.now() - 86400000,
  },
  {
    id: '2',
    title: 'Overcoming Depression: A Personal Journey',
    description: 'My story of recovery and hope',
    videoUrl: 'https://www.youtube.com/watch?v=MB5IX-np5fE',
    videoId: 'MB5IX-np5fE',
    thumbnailUrl: 'https://img.youtube.com/vi/MB5IX-np5fE/hqdefault.jpg',
    author: 'John D.',
    category: 'depression',
    likes: 89,
    timestamp: Date.now() - 172800000,
  },
  {
    id: '3',
    title: 'Sleep Meditation - Deep Relaxation',
    description: 'Fall asleep peacefully with this guided meditation',
    videoUrl: 'https://www.youtube.com/watch?v=1vx8iUvfyCY',
    videoId: '1vx8iUvfyCY',
    thumbnailUrl: 'https://img.youtube.com/vi/1vx8iUvfyCY/hqdefault.jpg',
    author: 'Emma W.',
    category: 'sleep',
    likes: 256,
    timestamp: Date.now() - 259200000,
  },
];

export default function CommunityScreen() {
  const darkMode = useGlobalStore((state) => state.darkMode);
  const colors = Colors[darkMode ? 'dark' : 'light'];

  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<CommunityPost[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCategory, setNewCategory] = useState<CommunityPost['category']>('general');
  const [userName, setUserName] = useState('');

  useEffect(() => {
    loadPosts();
  }, []);

  useEffect(() => {
    filterPosts();
  }, [posts, selectedCategory, searchQuery]);

  const loadPosts = async () => {
    const savedPosts = await storageService.getCommunityPosts();
    const allPosts = savedPosts.length > 0 ? savedPosts : SAMPLE_POSTS;
    setPosts(allPosts.sort((a: CommunityPost, b: CommunityPost) => b.timestamp - a.timestamp));
  };

  const filterPosts = () => {
    let filtered = [...posts];

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(post => post.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(post =>
        post.title.toLowerCase().includes(query) ||
        post.description?.toLowerCase().includes(query) ||
        post.author.toLowerCase().includes(query)
      );
    }

    setFilteredPosts(filtered);
  };

  const extractVideoId = (url: string): string | null => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/,
      /youtube\.com\/embed\/([^&\n?#]+)/,
      /youtube\.com\/v\/([^&\n?#]+)/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }
    return null;
  };

  const openSuggestModal = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setNewVideoUrl('');
    setNewTitle('');
    setNewDescription('');
    setNewCategory('general');
    setUserName('');
    setModalVisible(true);
  };

  const suggestVideo = async () => {
    if (!newVideoUrl.trim() || !newTitle.trim() || !userName.trim()) {
      Alert.alert('Error', 'Please fill in video URL, title, and your name');
      return;
    }

    const videoId = extractVideoId(newVideoUrl);
    if (!videoId) {
      Alert.alert('Error', 'Please enter a valid YouTube URL');
      return;
    }

    const newPost: CommunityPost = {
      id: Date.now().toString(),
      title: newTitle.trim(),
      description: newDescription.trim() || undefined,
      videoUrl: newVideoUrl.trim(),
      videoId,
      thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      author: userName.trim(),
      category: newCategory,
      likes: 0,
      timestamp: Date.now(),
      suggestedBy: 'You',
    };

    try {
      await storageService.saveCommunityPost(newPost);
      setModalVisible(false);
      loadPosts();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Success', 'Your video has been shared with the community!');
    } catch (error) {
      Alert.alert('Error', 'Failed to share video. Please try again.');
    }
  };

  const toggleLike = async (post: CommunityPost) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    const updatedPost: CommunityPost = {
      ...post,
      isLiked: !post.isLiked,
      likes: post.isLiked ? post.likes - 1 : post.likes + 1,
    };

    try {
      await storageService.updateCommunityPost(updatedPost);
      loadPosts();
    } catch (error) {
      Alert.alert('Error', 'Failed to update like status.');
    }
  };

  const openVideo = async (url: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await WebBrowser.openBrowserAsync(url);
      } else {
        Alert.alert('Error', 'Cannot open video URL');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open video');
    }
  };

  const deletePost = async (id: string) => {
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await storageService.deleteCommunityPost(id);
              loadPosts();
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            } catch (error) {
              Alert.alert('Error', 'Failed to delete post.');
            }
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ThemedView style={[styles.header, { borderBottomColor: colors.border }]}>
        <View style={styles.headerTop}>
          <ThemedText type="title" style={styles.title}>
            Community
          </ThemedText>
          <TouchableOpacity
            style={[styles.suggestButton, { backgroundColor: colors.tint }]}
            onPress={openSuggestModal}
          >
            <ThemedText style={styles.suggestButtonText}>+ Suggest Video</ThemedText>
          </TouchableOpacity>
        </View>

        <TextInput
          style={[styles.searchInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search videos..."
          placeholderTextColor={colors.icon}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContainer}
        >
          {CATEGORIES.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryButton,
                { backgroundColor: colors.card, borderColor: colors.border },
                selectedCategory === category.id && { backgroundColor: colors.tint, borderColor: colors.tint },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setSelectedCategory(category.id);
              }}
            >
              <ThemedText style={styles.categoryEmoji}>{category.emoji}</ThemedText>
              <ThemedText style={[
                styles.categoryText,
                { color: colors.text },
                selectedCategory === category.id && { color: '#fff' },
              ]}>
                {category.label}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </ThemedView>

      <ScrollView style={styles.content}>
        {filteredPosts.length > 0 ? (
          filteredPosts.map((post) => (
            <TouchableOpacity
              key={post.id}
              style={[styles.postCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => openVideo(post.videoUrl)}
              onLongPress={() => post.suggestedBy && deletePost(post.id)}
            >
              <Image
                source={{ uri: post.thumbnailUrl }}
                style={styles.thumbnail}
                resizeMode="cover"
              />
              <View style={styles.postContent}>
                <View style={styles.postHeader}>
                  <View style={styles.categoryBadge}>
                    <ThemedText style={styles.categoryBadgeText}>
                      {CATEGORIES.find(c => c.id === post.category)?.emoji} {post.category}
                    </ThemedText>
                  </View>
                  {post.suggestedBy && (
                    <View style={[styles.suggestedBadge, { backgroundColor: colors.success }]}>
                      <ThemedText style={styles.suggestedBadgeText}>By You</ThemedText>
                    </View>
                  )}
                </View>

                <ThemedText style={[styles.postTitle, { color: colors.text }]} numberOfLines={2}>
                  {post.title}
                </ThemedText>

                {post.description && (
                  <ThemedText style={[styles.postDescription, { color: colors.icon }]} numberOfLines={2}>
                    {post.description}
                  </ThemedText>
                )}

                <View style={styles.postFooter}>
                  <ThemedText style={[styles.authorText, { color: colors.icon }]}>
                    👤 {post.author}
                  </ThemedText>
                  <TouchableOpacity
                    style={styles.likeButton}
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleLike(post);
                    }}
                  >
                    <ThemedText style={styles.likeIcon}>
                      {post.isLiked ? '❤️' : '🤍'}
                    </ThemedText>
                    <ThemedText style={[styles.likeCount, { color: colors.text }]}>
                      {post.likes}
                    </ThemedText>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <ThemedView style={styles.emptyContainer}>
            <ThemedText style={styles.emptyEmoji}>🎥</ThemedText>
            <ThemedText style={[styles.emptyText, { color: colors.icon }]}>
              {searchQuery || selectedCategory !== 'all'
                ? 'No videos found'
                : 'No community posts yet. Be the first to suggest a video!'}
            </ThemedText>
          </ThemedView>
        )}
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <ThemedView style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <ThemedText style={[styles.modalCancelButton, { color: colors.icon }]}>Cancel</ThemedText>
            </TouchableOpacity>
            <ThemedText type="subtitle">Suggest Video</ThemedText>
            <TouchableOpacity onPress={suggestVideo}>
              <ThemedText style={[styles.modalSaveButton, { color: colors.tint }]}>Share</ThemedText>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} contentContainerStyle={{ paddingBottom: 60 }}>
            <ThemedText style={[styles.label, { color: colors.text }]}>Your Name</ThemedText>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              value={userName}
              onChangeText={setUserName}
              placeholder="Enter your name..."
              placeholderTextColor={colors.icon}
            />

            <ThemedText style={[styles.label, { color: colors.text }]}>YouTube Video URL *</ThemedText>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              value={newVideoUrl}
              onChangeText={setNewVideoUrl}
              placeholder="https://www.youtube.com/watch?v=..."
              placeholderTextColor={colors.icon}
              autoCapitalize="none"
              keyboardType="url"
            />

            <ThemedText style={[styles.label, { color: colors.text }]}>Video Title *</ThemedText>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              value={newTitle}
              onChangeText={setNewTitle}
              placeholder="Enter video title..."
              placeholderTextColor={colors.icon}
            />

            <ThemedText style={[styles.label, { color: colors.text }]}>Description (Optional)</ThemedText>
            <TextInput
              style={[styles.textArea, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              value={newDescription}
              onChangeText={setNewDescription}
              placeholder="Brief description of the video..."
              placeholderTextColor={colors.icon}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <ThemedText style={[styles.label, { color: colors.text }]}>Category</ThemedText>
            <View style={styles.categorySelector}>
              {CATEGORIES.filter(c => c.id !== 'all').map((category) => (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.categorySelectorButton,
                    { backgroundColor: colors.card, borderColor: colors.border },
                    newCategory === category.id && { backgroundColor: colors.tint, borderColor: colors.tint },
                  ]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setNewCategory(category.id as CommunityPost['category']);
                  }}
                >
                  <ThemedText style={styles.categorySelectorEmoji}>{category.emoji}</ThemedText>
                  <ThemedText style={[
                    styles.categorySelectorText,
                    { color: colors.text },
                    newCategory === category.id && { color: '#fff' },
                  ]}>
                    {category.label}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </ThemedView>
      </Modal>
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
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  suggestButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  suggestButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  searchInput: {
    padding: 12,
    borderRadius: 12,
    fontSize: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  categoriesContainer: {
    gap: 8,
    paddingVertical: 4,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  categoryEmoji: {
    fontSize: 16,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  postCard: {
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
    overflow: 'hidden',
  },
  thumbnail: {
    width: '100%',
    height: 200,
    backgroundColor: '#000',
  },
  postContent: {
    padding: 16,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(128, 128, 128, 0.2)',
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  suggestedBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  suggestedBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  postTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  postDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  postFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  authorText: {
    fontSize: 14,
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  likeIcon: {
    fontSize: 20,
  },
  likeCount: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 14,
    paddingHorizontal: 40,
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
  },
  modalCancelButton: {
    fontSize: 16,
  },
  modalSaveButton: {
    fontSize: 16,
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    marginTop: 16,
  },
  input: {
    fontSize: 16,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
  },
  textArea: {
    fontSize: 16,
    padding: 16,
    borderRadius: 12,
    minHeight: 100,
    marginBottom: 16,
    borderWidth: 1,
  },
  categorySelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  categorySelectorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  categorySelectorEmoji: {
    fontSize: 16,
  },
  categorySelectorText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
