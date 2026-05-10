import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ANXIETY_TECHNIQUES, BREATHING_EXERCISES } from '@/constants/data';
import { Colors } from '@/constants/theme';
import { useGlobalStore } from '@/hooks/zustend';
import type { AnxietyTechnique, BreathingExercise } from '@/types';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Animated, Modal, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

type BreathingPhase = 'inhale' | 'hold' | 'exhale' | 'rest';
type TabType = 'breathing' | 'anxiety';

export default function BreathingScreen() {
  const darkMode = useGlobalStore((state) => state.darkMode);
  const colors = Colors[darkMode ? 'dark' : 'light'];

  const [selectedTab, setSelectedTab] = useState<TabType>('breathing');
  const [selectedExercise, setSelectedExercise] = useState<BreathingExercise | null>(null);
  const [selectedTechnique, setSelectedTechnique] = useState<AnxietyTechnique | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [currentPhase, setCurrentPhase] = useState<BreathingPhase>('inhale');
  const [currentCycle, setCurrentCycle] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const scaleAnim = useRef(new Animated.Value(1)).current;


  const hasActivePlan = useGlobalStore((state) => state.hasActivePlan);
  const setShowPaywallModal = useGlobalStore((state) => state.setShowPaywallModal);

  useEffect(() => {
    if (isActive && selectedExercise) {
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            advancePhase();
            return getNextPhaseTime();
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [isActive, currentPhase, selectedExercise]);

  useEffect(() => {
    if (isActive && selectedExercise) {
      animateCircle();
    }
  }, [currentPhase, isActive]);

  const getNextPhaseTime = (): number => {
    if (!selectedExercise) return 0;

    switch (currentPhase) {
      case 'inhale':
        return selectedExercise.hold;
      case 'hold':
        return selectedExercise.exhale;
      case 'exhale':
        return 2;
      case 'rest':
        return selectedExercise.inhale;
      default:
        return 0;
    }
  };

  const advancePhase = () => {
    if (!selectedExercise) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    setCurrentPhase((prev) => {
      switch (prev) {
        case 'inhale':
          return 'hold';
        case 'hold':
          return 'exhale';
        case 'exhale':
          setCurrentCycle((c) => {
            const nextCycle = c + 1;
            if (nextCycle >= selectedExercise.cycles) {
              stopExercise();
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              return 0;
            }
            return nextCycle;
          });
          return 'rest';
        case 'rest':
          return 'inhale';
        default:
          return 'inhale';
      }
    });
  };

  const animateCircle = () => {
    const toValue = currentPhase === 'inhale' ? 1.5 : currentPhase === 'exhale' ? 0.7 : 1;
    const duration = currentPhase === 'inhale'
      ? (selectedExercise?.inhale || 4) * 1000
      : currentPhase === 'exhale'
        ? (selectedExercise?.exhale || 4) * 1000
        : 1000;

    Animated.timing(scaleAnim, {
      toValue,
      duration,
      useNativeDriver: true,
    }).start();
  };

  const startExercise = (exercise: BreathingExercise) => {

    // check if user has active plan
    if (!hasActivePlan) {
      setShowPaywallModal(new Date().getTime());
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedExercise(exercise);
    setIsActive(true);
    setCurrentPhase('inhale');
    setCurrentCycle(0);
    setCountdown(exercise.inhale);
  };

  const stopExercise = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsActive(false);
    setSelectedExercise(null);
    setCurrentPhase('inhale');
    setCurrentCycle(0);
    setCountdown(0);
    scaleAnim.setValue(1);
  };

  const startTechnique = (technique: AnxietyTechnique) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedTechnique(technique);
    setCurrentStep(0);
  };

  const nextStep = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (selectedTechnique && currentStep < selectedTechnique.steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const previousStep = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const closeTechnique = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedTechnique(null);
    setCurrentStep(0);
  };

  const getPhaseText = () => {
    switch (currentPhase) {
      case 'inhale':
        return 'Breathe In';
      case 'hold':
        return 'Hold';
      case 'exhale':
        return 'Breathe Out';
      case 'rest':
        return 'Rest';
      default:
        return '';
    }
  };

  const getPhaseColor = () => {
    switch (currentPhase) {
      case 'inhale':
        return colors.success;
      case 'hold':
        return colors.info;
      case 'exhale':
        return colors.warning;
      case 'rest':
        return colors.icon;
      default:
        return colors.success;
    }
  };

  const getCategoryColor = (category?: string) => {
    switch (category) {
      case 'anxiety':
        return colors.error;
      case 'stress':
        return colors.warning;
      case 'sleep':
        return colors.info;
      case 'focus':
        return colors.success;
      default:
        return colors.tint;
    }
  };

  const groupedExercises = BREATHING_EXERCISES.reduce((acc, exercise) => {
    const category = exercise.category || 'other';
    if (!acc[category]) acc[category] = [];
    acc[category].push(exercise);
    return acc;
  }, {} as Record<string, BreathingExercise[]>);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ThemedView style={[styles.header, { borderBottomColor: colors.border }]}>
        <ThemedText type="title" style={styles.title}>
          Wellness Tools
        </ThemedText>
        <View style={styles.tabButtons}>
          <TouchableOpacity
            style={[
              styles.tabButton,
              { backgroundColor: colors.card, borderColor: colors.border },
              selectedTab === 'breathing' && { backgroundColor: colors.tint, borderColor: colors.tint },
            ]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setSelectedTab('breathing');
            }}
          >
            <ThemedText style={[
              styles.tabButtonText,
              { color: colors.text },
              selectedTab === 'breathing' && { color: '#fff' },
            ]}>
              🧘 Breathing
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tabButton,
              { backgroundColor: colors.card, borderColor: colors.border },
              selectedTab === 'anxiety' && { backgroundColor: colors.tint, borderColor: colors.tint },
            ]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setSelectedTab('anxiety');
            }}
          >
            <ThemedText style={[
              styles.tabButtonText,
              { color: colors.text },
              selectedTab === 'anxiety' && { color: '#fff' },
            ]}>
              🛡️ Anxiety Relief
            </ThemedText>
          </TouchableOpacity>
        </View>
      </ThemedView>

      <ScrollView style={styles.content}>
        {selectedTab === 'breathing' ? (
          <>
            {Object.entries(groupedExercises).map(([category, exercises]) => (
              <View key={category} style={styles.categorySection}>
                <ThemedText style={[styles.categoryTitle, { color: colors.text }]}>
                  {category === 'anxiety' && '😰 For Anxiety'}
                  {category === 'stress' && '😌 For Stress Relief'}
                  {category === 'sleep' && '😴 For Better Sleep'}
                  {category === 'focus' && '🎯 For Focus'}
                  {category === 'other' && '🧘 General Breathing'}
                </ThemedText>
                {exercises.map((exercise) => (
                  <TouchableOpacity
                    key={exercise.id}
                    style={[styles.exerciseCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                    onPress={() => startExercise(exercise)}
                  >
                    <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(exercise.category) }]}>
                      <ThemedText style={styles.categoryBadgeText}>
                        {exercise.category?.toUpperCase() || 'GENERAL'}
                      </ThemedText>
                    </View>
                    <ThemedText style={[styles.exerciseName, { color: colors.text }]}>
                      {exercise.name}
                    </ThemedText>
                    <ThemedText style={[styles.exerciseDescription, { color: colors.icon }]}>
                      {exercise.description}
                    </ThemedText>
                    <View style={styles.exerciseDetails}>
                      {/* Make the icons for counter larger and vertically centered; allow icon to show fully */}
                      <ThemedText style={[styles.exerciseDetail, styles.detailIconLarge, { color: colors.icon }]}>
                        <TextWithCenteredIcon icon="⏱️" text={`${Math.floor(exercise.duration / 60)} min`} />
                      </ThemedText>
                      <ThemedText style={[styles.exerciseDetail, styles.detailIconLarge, { color: colors.icon }]}>
                        <TextWithCenteredIcon icon="🔄" text={`${exercise.cycles} cycles`} />
                      </ThemedText>
                      <ThemedText style={[styles.exerciseDetail, { color: colors.icon }]}>
                        {exercise.inhale}-{exercise.hold}-{exercise.exhale}
                      </ThemedText>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </>
        ) : (
          <>
            <ThemedText style={[styles.sectionDescription, { color: colors.text }]}>
              Quick techniques to help manage anxiety and stress in the moment
            </ThemedText>
            {ANXIETY_TECHNIQUES.map((technique) => (
              <TouchableOpacity
                key={technique.id}
                style={[styles.techniqueCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => startTechnique(technique)}
              >
                <View style={styles.techniqueHeader}>
                  {/* Proper wrapper for the icon */}
                  <View style={styles.techniqueIconWrapper}>
                    <ThemedText style={styles.techniqueIcon}>{technique.icon}</ThemedText>
                  </View>
                  <View style={styles.techniqueInfo}>
                    <ThemedText style={[styles.techniqueName, { color: colors.text }]}>
                      {technique.name}
                    </ThemedText>
                    <ThemedText style={[styles.techniqueDescription, { color: colors.icon }]}>
                      {technique.description}
                    </ThemedText>
                  </View>
                </View>
                <View style={styles.techniqueMeta}>
                  <ThemedText style={[styles.techniqueDetail, { color: colors.icon }]}>
                    ⏱️ ~{technique.duration} min
                  </ThemedText>
                  <ThemedText style={[styles.techniqueDetail, { color: colors.icon }]}>
                    {technique.steps.length} steps
                  </ThemedText>
                </View>
              </TouchableOpacity>
            ))}

          </>
        )}
      </ScrollView>

      <Modal
        visible={isActive}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={stopExercise}
      >
        <ThemedView style={[styles.exerciseModal, { backgroundColor: colors.background }]}>
          <TouchableOpacity style={[styles.closeButton, { backgroundColor: 'rgba(0,0,0,0.1)' }]} onPress={stopExercise}>
            <ThemedText style={styles.closeButtonText}>✕</ThemedText>
          </TouchableOpacity>

          <View style={styles.exerciseContent}>
            <ThemedText style={[styles.exerciseTitle, { color: colors.text }]}>
              {selectedExercise?.name}
            </ThemedText>

            <View style={styles.cycleCounter}>
              <ThemedText style={[styles.cycleText, { color: colors.icon }]}>
                Cycle {currentCycle + 1} of {selectedExercise?.cycles}
              </ThemedText>
            </View>

            {/* ----------- FIX: Stack phase text and counter horizontally, properly centered --------- */}
            <View style={styles.breathingCircleContainer}>
              <Animated.View
                style={[
                  styles.breathingCircle,
                  {
                    transform: [{ scale: scaleAnim }],
                    backgroundColor: getPhaseColor(),
                  },
                ]}
              >
                <View style={styles.circleTextCounterRow}>
                  <ThemedText style={styles.phaseText}>{getPhaseText()}</ThemedText>
                  <ThemedText style={styles.countdownText}>{countdown}</ThemedText>
                </View>
              </Animated.View>
            </View>
            {/* --------------------------------------------------------------------------------------- */}

            <ThemedText style={[styles.instructionText, { color: colors.icon }]}>
              Follow the circle as it expands and contracts
            </ThemedText>
          </View>
        </ThemedView>
      </Modal>

      <Modal
        visible={selectedTechnique !== null}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={closeTechnique}
      >
        <ThemedView style={[styles.techniqueModal, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={closeTechnique}>
              <ThemedText style={[styles.modalCancelButton, { color: colors.icon }]}>Close</ThemedText>
            </TouchableOpacity>
            <ThemedText type="subtitle">
              {selectedTechnique?.icon} {selectedTechnique?.name}
            </ThemedText>
            <View style={{ width: 60 }} />
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.progressBar}>
              {selectedTechnique?.steps.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.progressDot,
                    { backgroundColor: colors.border },
                    index <= currentStep && { backgroundColor: colors.tint },
                  ]}
                />
              ))}
            </View>

            <View style={styles.stepContainer}>
              <ThemedText style={[styles.stepNumber, { color: colors.icon }]}>
                Step {currentStep + 1} of {selectedTechnique?.steps.length}
              </ThemedText>
              <ThemedText style={[styles.stepText, { color: colors.text }]}>
                {selectedTechnique?.steps[currentStep]}
              </ThemedText>
            </View>

            <View style={styles.navigationButtons}>
              <TouchableOpacity
                style={[
                  styles.navButton,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  currentStep === 0 && { opacity: 0.5 },
                ]}
                onPress={previousStep}
                disabled={currentStep === 0}
              >
                <ThemedText style={[styles.navButtonText, { color: colors.text }]}>← Previous</ThemedText>
              </TouchableOpacity>

              {currentStep < (selectedTechnique?.steps.length || 0) - 1 ? (
                <TouchableOpacity
                  style={[styles.navButton, { backgroundColor: colors.tint, borderColor: colors.tint }]}
                  onPress={nextStep}
                >
                  <ThemedText style={styles.navButtonTextPrimary}>Next →</ThemedText>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[styles.navButton, { backgroundColor: colors.success, borderColor: colors.success }]}
                  onPress={closeTechnique}
                >
                  <ThemedText style={styles.navButtonTextPrimary}>Complete ✓</ThemedText>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>
        </ThemedView>
      </Modal>
    </View>
  );
}

// Helper component to render a large icon properly centered with the text (for counters)
import { Text } from 'react-native';
function TextWithCenteredIcon({ icon, text }: { icon: string, text: string }) {
  // Give icon a larger font size and vertical centering
  return (
    <Text style={{ fontSize: 19, textAlignVertical: 'center' }}>
      <Text style={{ fontSize: 21 }}>{icon} </Text>
      {text}
    </Text>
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
    marginBottom: 16,
  },
  tabButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  tabButton: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  categorySection: {
    marginBottom: 32,
  },
  categoryTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  sectionDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  exerciseCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 12,
  },
  categoryBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  exerciseName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  exerciseDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  exerciseDetails: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center', // ensure vertical centering of icons/text
  },
  exerciseDetail: {
    fontSize: 14,
  },
  detailIconLarge: {
    // Enlarge the emoji/icon and provide height
    minHeight: 28,
  },
  techniqueCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  techniqueHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  techniqueIconWrapper: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    overflow: 'hidden',
  },
  techniqueIcon: {
    fontSize: 40,
    textAlign: 'center',
    lineHeight: 48,
  },
  techniqueInfo: {
    flex: 1,
  },
  techniqueName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  techniqueDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  techniqueMeta: {
    flexDirection: 'row',
    gap: 16,
  },
  techniqueDetail: {
    fontSize: 14,
  },
  exerciseModal: {
    flex: 1,
    justifyContent: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  exerciseContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  exerciseTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  cycleCounter: {
    marginBottom: 40,
    alignItems: 'center',
  },
  cycleText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: '600',
    marginTop: 10,
  },
  breathingCircleContainer: {
    width: 300,
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
    overflow: 'visible',
  },
  breathingCircle: {
    width: 250,
    height: 250,
    borderRadius: 125,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    overflow: 'visible',
  },
  // --- Column layout for phase text & counter ---
  circleTextCounterRow: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  // ---------------------------------------------------
  phaseText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 0,
  },
  countdownText: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#fff',
  },
  instructionText: {
    fontSize: 16,
    textAlign: 'center',
  },
  techniqueModal: {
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
  modalContent: {
    flex: 1,
    padding: 20,
  },
  progressBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 32,
  },
  progressDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  stepContainer: {
    marginBottom: 32,
  },
  stepNumber: {
    fontSize: 14,
    marginBottom: 12,
  },
  stepText: {
    fontSize: 24,
    lineHeight: 36,
    fontWeight: '600',
  },
  navigationButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  navButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  navButtonTextPrimary: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});