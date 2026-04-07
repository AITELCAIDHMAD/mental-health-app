import { StyleSheet, ScrollView, TouchableOpacity, View, Linking, Alert } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MENTAL_HEALTH_RESOURCES, EMERGENCY_CONTACTS } from '@/constants/data';
import type { Resource, EmergencyContact } from '@/types';

export default function ResourcesScreen() {
  const handleResourcePress = async (resource: Resource) => {
    if (resource.type === 'hotline' && resource.phone) {
      const phoneUrl = `tel:${resource.phone}`;
      const canOpen = await Linking.canOpenURL(phoneUrl);
      
      if (canOpen) {
        Alert.alert(
          resource.title,
          `Call ${resource.phone}?`,
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Call', onPress: () => Linking.openURL(phoneUrl) },
          ]
        );
      } else {
        Alert.alert('Error', 'Unable to make phone calls on this device');
      }
    } else if (resource.type === 'website' && resource.url) {
      const canOpen = await Linking.canOpenURL(resource.url);
      if (canOpen) {
        Linking.openURL(resource.url);
      } else {
        Alert.alert('Error', 'Unable to open this link');
      }
    }
  };

  const handleEmergencyCall = async (contact: EmergencyContact) => {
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
            onPress: () => Linking.openURL(phoneUrl) 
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
    <ScrollView style={styles.container}>
      <ThemedView style={styles.content}>
        <ThemedView style={styles.emergencySection}>
          <ThemedText type="title" style={styles.emergencyTitle}>
            🚨 Emergency Contacts
          </ThemedText>
          <ThemedText style={styles.emergencySubtitle}>
            If you're in crisis, please reach out immediately
          </ThemedText>

          {EMERGENCY_CONTACTS.map((contact) => (
            <TouchableOpacity
              key={contact.id}
              style={styles.emergencyCard}
              onPress={() => handleEmergencyCall(contact)}
            >
              <View style={styles.emergencyCardContent}>
                <ThemedText style={styles.emergencyName}>{contact.name}</ThemedText>
                <ThemedText style={styles.emergencyPhone}>{contact.phone}</ThemedText>
                {contact.available247 && (
                  <ThemedText style={styles.emergencyAvailability}>
                    Available 24/7
                  </ThemedText>
                )}
              </View>
              <ThemedText style={styles.callIcon}>📞</ThemedText>
            </TouchableOpacity>
          ))}
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Mental Health Resources
          </ThemedText>

          {MENTAL_HEALTH_RESOURCES.map((resource) => (
            <TouchableOpacity
              key={resource.id}
              style={styles.resourceCard}
              onPress={() => handleResourcePress(resource)}
            >
              <ThemedText style={styles.resourceIcon}>
                {getResourceIcon(resource.type)}
              </ThemedText>
              <View style={styles.resourceContent}>
                <ThemedText style={styles.resourceTitle}>{resource.title}</ThemedText>
                <ThemedText style={styles.resourceDescription}>
                  {resource.description}
                </ThemedText>
                {resource.phone && (
                  <ThemedText style={styles.resourceContact}>{resource.phone}</ThemedText>
                )}
                {resource.url && (
                  <ThemedText style={styles.resourceContact} numberOfLines={1}>
                    {resource.url}
                  </ThemedText>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Self-Care Tips
          </ThemedText>

          <ThemedView style={styles.tipCard}>
            <ThemedText style={styles.tipTitle}>🧘‍♀️ Practice Mindfulness</ThemedText>
            <ThemedText style={styles.tipText}>
              Take a few minutes each day to focus on your breathing and be present in the moment.
            </ThemedText>
          </ThemedView>

          <ThemedView style={styles.tipCard}>
            <ThemedText style={styles.tipTitle}>💪 Stay Active</ThemedText>
            <ThemedText style={styles.tipText}>
              Regular exercise can help reduce stress and improve your mood.
            </ThemedText>
          </ThemedView>

          <ThemedView style={styles.tipCard}>
            <ThemedText style={styles.tipTitle}>😴 Prioritize Sleep</ThemedText>
            <ThemedText style={styles.tipText}>
              Aim for 7-9 hours of quality sleep each night for better mental health.
            </ThemedText>
          </ThemedView>

          <ThemedView style={styles.tipCard}>
            <ThemedText style={styles.tipTitle}>🤝 Connect with Others</ThemedText>
            <ThemedText style={styles.tipText}>
              Maintain relationships with friends and family. Social support is vital.
            </ThemedText>
          </ThemedView>

          <ThemedView style={styles.tipCard}>
            <ThemedText style={styles.tipTitle}>🍎 Eat Well</ThemedText>
            <ThemedText style={styles.tipText}>
              A balanced diet can improve your energy levels and overall well-being.
            </ThemedText>
          </ThemedView>
        </ThemedView>

        <ThemedView style={styles.disclaimer}>
          <ThemedText style={styles.disclaimerText}>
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
  emergencySection: {
    marginBottom: 32,
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#ffebee',
  },
  emergencyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#c62828',
  },
  emergencySubtitle: {
    fontSize: 14,
    marginBottom: 16,
    opacity: 0.8,
  },
  emergencyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#fff',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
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
    marginBottom: 4,
  },
  emergencyPhone: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1976D2',
    marginBottom: 4,
  },
  emergencyAvailability: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '600',
  },
  callIcon: {
    fontSize: 32,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  resourceCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    marginBottom: 12,
  },
  resourceIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  resourceContent: {
    flex: 1,
  },
  resourceTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  resourceDescription: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.8,
    marginBottom: 4,
  },
  resourceContact: {
    fontSize: 14,
    color: '#1976D2',
    fontWeight: '600',
  },
  tipCard: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    marginBottom: 12,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  tipText: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.8,
  },
  disclaimer: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#fff3e0',
    marginBottom: 32,
  },
  disclaimerText: {
    fontSize: 12,
    lineHeight: 18,
    opacity: 0.8,
    textAlign: 'center',
  },
});