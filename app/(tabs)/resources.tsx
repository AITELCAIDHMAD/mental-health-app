import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AFFIRMATIONS, EMERGENCY_CONTACTS, MENTAL_HEALTH_RESOURCES } from '@/constants/data';
import { Colors } from '@/constants/theme';
import { useGlobalStore } from '@/hooks/zustend';
import type { EmergencyContact, Resource } from '@/types';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

export default function ResourcesScreen() {
  const darkMode = useGlobalStore((state) => state.darkMode);
  const colors = Colors[darkMode ? 'dark' : 'light'];

  const [dailyAffirmation, setDailyAffirmation] = useState('');
  const [affirmationCategory, setAffirmationCategory] = useState('');

  useEffect(() => {
    loadDailyAffirmation();
  }, []);

  const loadDailyAffirmation = () => {
    const randomAffirmation = AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)];
    setDailyAffirmation(randomAffirmation.text);
    setAffirmationCategory(randomAffirmation.category);
  };

  const handleResourcePress = async (resource: Resource) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (resource.type === 'hotline' && resource.phone) {
      const phoneUrl = `tel:${resource.phone}`;
      const canOpen = await Linking.canOpenURL(phoneUrl);

      if (canOpen) {
        Alert.alert(
          resource.title,
          `Call ${resource.phone}?`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Call',
              onPress: () => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                Linking.openURL(phoneUrl);
              }
            },
          ]
        );
      } else {
        Alert.alert('Error', 'Unable to make phone calls on this device');
      }
    } else if (resource.type === 'website' && resource.url) {
      const canOpen = await Linking.canOpenURL(resource.url);
      if (canOpen) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        Linking.openURL(resource.url);
      } else {
        Alert.alert('Error', 'Unable to open this link');
      }
    }
  };

  const handleEmergencyCall = async (contact: EmergencyContact) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    const phoneUrl = `tel:${contact.phone}`;
    const canOpen = await Linking.canOpenURL(phoneUrl);

    if (canOpen) {
      Alert.alert(
        'Emergency Contact',
        `Call ${contact.name} at ${contact.phone}?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Call Now',
            style: 'destructive',
            onPress: () => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
              Linking.openURL(phoneUrl);
            }
          },
        ]
      );
    } else {
      Alert.alert('Error', 'Unable to make phone calls on this device');
    }
  };

  const getResourceIcon = (type: Resource['type']) => {
    switch (type) {
      case 'hotline':
        return '📞';
      case 'website':
        return '🌐';
      case 'article':
        return '📄';
      case 'video':
        return '🎥';
      default:
        return '📌';
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <ThemedView style={styles.content}>
        <ThemedView style={[styles.affirmationSection, { backgroundColor: colors.tint }]}>
          <ThemedText style={styles.affirmationIcon}>✨</ThemedText>
          <ThemedText style={styles.affirmationLabel}>Daily Affirmation</ThemedText>
          <ThemedText style={styles.affirmationText}>"{dailyAffirmation}"</ThemedText>
          <TouchableOpacity
            style={[styles.refreshButton, { backgroundColor: 'rgba(255,255,255,0.2)' }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              loadDailyAffirmation();
            }}
          >
            <ThemedText style={styles.refreshButtonText}>🔄 New Affirmation</ThemedText>
          </TouchableOpacity>
        </ThemedView>

        <ThemedView style={[styles.emergencySection, { backgroundColor: '#fee2e2', borderColor: '#fca5a5' }]}>
          <View style={styles.emergencySectionHeader}>
            <ThemedText style={[styles.emergencyTitle, { color: '#b91c1c' }]}>
              🚨 Emergency Contacts
            </ThemedText>
            <ThemedText style={[styles.emergencySubtitle, { color: '#991b1b' }]}>
              If you're in crisis, please reach out immediately
            </ThemedText>
          </View>

          {EMERGENCY_CONTACTS.map((contact) => (
            <TouchableOpacity
              key={contact.id}
              style={[styles.emergencyCard, { backgroundColor: '#fff', borderColor: '#fca5a5' }]}
              onPress={() => handleEmergencyCall(contact)}
            >
              <View style={styles.emergencyCardContent}>
                <ThemedText style={[styles.emergencyName, { color: '#1f2937' }]}>
                  {contact.name}
                </ThemedText>
                <ThemedText style={[styles.emergencyPhone, { color: '#1976D2' }]}>
                  {contact.phone}
                </ThemedText>
                {contact.available247 && (
                  <View style={[styles.availabilityBadge, { backgroundColor: '#10b981' }]}>
                    <ThemedText style={styles.availabilityText}>
                      Available 24/7
                    </ThemedText>
                  </View>
                )}
              </View>
              <ThemedText style={styles.callIcon}>📞</ThemedText>
            </TouchableOpacity>
          ))}
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText type="subtitle" style={[styles.sectionTitle, { color: colors.text }]}>
            Mental Health Resources
          </ThemedText>

          {MENTAL_HEALTH_RESOURCES.map((resource) => (
            <TouchableOpacity
              key={resource.id}
              style={[styles.resourceCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => handleResourcePress(resource)}
            >
              <ThemedText style={styles.resourceIcon}>
                {getResourceIcon(resource.type)}
              </ThemedText>
              <View style={styles.resourceContent}>
                <ThemedText style={[styles.resourceTitle, { color: colors.text }]}>
                  {resource.title}
                </ThemedText>
                <ThemedText style={[styles.resourceDescription, { color: colors.icon }]}>
                  {resource.description}
                </ThemedText>
                {resource.phone && (
                  <ThemedText style={[styles.resourceContact, { color: colors.info }]}>
                    {resource.phone}
                  </ThemedText>
                )}
                {resource.url && (
                  <ThemedText style={[styles.resourceContact, { color: colors.info }]} numberOfLines={1}>
                    {resource.url}
                  </ThemedText>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText type="subtitle" style={[styles.sectionTitle, { color: colors.text }]}>
            Self-Care Tips
          </ThemedText>

          {[
            { icon: '🧘‍♀️', title: 'Practice Mindfulness', text: 'Take a few minutes each day to focus on your breathing and be present in the moment.' },
            { icon: '💪', title: 'Stay Active', text: 'Regular exercise can help reduce stress and improve your mood.' },
            { icon: '😴', title: 'Prioritize Sleep', text: 'Aim for 7-9 hours of quality sleep each night for better mental health.' },
            { icon: '🤝', title: 'Connect with Others', text: 'Maintain relationships with friends and family. Social support is vital.' },
            { icon: '🍎', title: 'Eat Well', text: 'A balanced diet can improve your energy levels and overall well-being.' },
            { icon: '📝', title: 'Journal Regularly', text: 'Writing about your thoughts and feelings can help process emotions.' },
            { icon: '🎯', title: 'Set Boundaries', text: 'Learn to say no and protect your time and energy.' },
            { icon: '🎨', title: 'Find Creative Outlets', text: 'Engage in activities that bring you joy and allow self-expression.' },
          ].map((tip, index) => (
            <ThemedView key={index} style={[styles.tipCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <ThemedText style={styles.tipIcon}>{tip.icon}</ThemedText>
              <View style={styles.tipContent}>
                <ThemedText style={[styles.tipTitle, { color: colors.text }]}>{tip.title}</ThemedText>
                <ThemedText style={[styles.tipText, { color: colors.icon }]}>{tip.text}</ThemedText>
              </View>
            </ThemedView>
          ))}
        </ThemedView>

        <ThemedView style={[styles.disclaimer, { backgroundColor: colors.warning + '20', borderColor: colors.warning }]}>
          <ThemedText style={[styles.disclaimerText, { color: colors.text }]}>
            This app is not a substitute for professional medical advice, diagnosis, or treatment.
            If you're experiencing a mental health crisis, please contact emergency services or a mental health professional immediately.
          </ThemedText>
        </ThemedView>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 60,
  },
  affirmationSection: {
    padding: 24,
    borderRadius: 20,
    marginBottom: 24,
    alignItems: 'center',
  },
  affirmationIcon: {
    fontSize: 48,
    marginBottom: 12,
    height: 56,
    lineHeight: 56,
    textAlign: 'center',
    // Ensures emoji fits inside container, adjust height if needed
  },
  affirmationLabel: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    marginBottom: 12,
    fontWeight: '600',
  },
  affirmationText: {
    fontSize: 20,
    lineHeight: 30,
    textAlign: 'center',
    color: '#fff',
    fontStyle: 'italic',
    marginBottom: 16,
  },
  refreshButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  refreshButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  emergencySection: {
    marginBottom: 32,
    padding: 20,
    borderRadius: 20,
    borderWidth: 2,
  },
  emergencySectionHeader: {
    marginBottom: 16,
  },
  emergencyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emergencySubtitle: {
    fontSize: 14,
    opacity: 0.9,
  },
  emergencyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  emergencyCardContent: {
    flex: 1,
  },
  emergencyName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  emergencyPhone: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 6,
  },
  availabilityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  availabilityText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  callIcon: {
    fontSize: 32,
    height: 40,
    width: 40,
    lineHeight: 40,
    textAlign: 'center',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  resourceCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    alignItems: 'center',
  },
  resourceIcon: {
    fontSize: 32,
    marginRight: 16,
    height: 40,
    width: 40,
    textAlign: 'center',
    lineHeight: 40,
  },
  resourceContent: {
    flex: 1,
  },
  resourceTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  resourceDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 6,
  },
  resourceContact: {
    fontSize: 14,
    fontWeight: '600',
  },
  tipCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    alignItems: 'center',
  },
  tipIcon: {
    fontSize: 32,
    marginRight: 16,
    height: 40,
    width: 40,
    textAlign: 'center',
    lineHeight: 40,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  tipText: {
    fontSize: 14,
    lineHeight: 20,
  },
  disclaimer: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 32,
  },
  disclaimerText: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
});