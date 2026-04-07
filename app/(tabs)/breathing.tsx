import { useState, useEffect, useRef } from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, View, Modal, Animated } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BREATHING_EXERCISES } from '@/constants/data';
import type { BreathingExercise } from '@/types';

type BreathingPhase = 'inhale' | 'hold' | 'exhale' | 'rest';

export default function BreathingScreen() {
  const [selectedExercise, setSelectedExercise] = useState<BreathingExercise | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [currentPhase, setCurrentPhase] = useState<BreathingPhase>('inhale');
  const [currentCycle, setCurrentCycle] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const scaleAnim = useRef(new Animated.Value(1)).current;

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
    if (isActive) {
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
    setSelectedExercise(exercise);
    setIsActive(true);
    setCurrentPhase('inhale');
    setCurrentCycle(0);
    setCountdown(exercise.inhale);
  };

  const stopExercise = () => {
    setIsActive(false);
    setSelectedExercise(null);
    setCurrentPhase('inhale');
    setCurrentCycle(0);
    setCountdown(0);
    scaleAnim.setValue(1);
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
        return '#4CAF50';
      case 'hold':
        return '#2196F3';
      case 'exhale':
        return '#FF9800';
      case 'rest':
        return '#9E9E9E';
      default:
        return '#4CAF50';
    }
  };

  return (
    <View style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>
          Breathing Exercises
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          Guided breathing to reduce stress and anxiety
        </ThemedText>
      </ThemedView>

      <ScrollView style={styles.content}>
        {BREATHING_EXERCISES.map((exercise) => (
          <TouchableOpacity
            key={exercise.id}
            style={styles.exerciseCard}
            onPress={() => startExercise(exercise)}
          >
            <ThemedText style={styles.exerciseName}>{exercise.name}</ThemedText>
            <ThemedText style={styles.exerciseDescription}>
              {exercise.description}
            </ThemedText>
            <View style={styles.exerciseDetails}>
              <ThemedText style={styles.exerciseDetail}>
                ⏱️ {Math.floor(exercise.duration / 60)} min
              </ThemedText>
              <ThemedText style={styles.exerciseDetail}>
                🔄 {exercise.cycles} cycles
              </ThemedText>
            </View>
          </TouchableOpacity>
        ))}

        <ThemedView style={styles.infoSection}>
          <ThemedText type="subtitle" style={styles.infoTitle}>
            Benefits of Breathing Exercises
          </ThemedText>
          <ThemedText style={styles.infoText}>
            • Reduces stress and anxiety{'\n'}
            • Improves focus and concentration{'\n'}
            • Lowers blood pressure{'\n'}
            • Promotes better sleep{'\n'}
            • Enhances emotional regulation
          </ThemedText>
        </ThemedView>
      </ScrollView>

      <Modal
        visible={isActive}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={stopExercise}
      >
        <ThemedView style={styles.exerciseModal}>
          <TouchableOpacity style={styles.closeButton} onPress={stopExercise}>
            <ThemedText style={styles.closeButtonText}>✕</ThemedText>
          </TouchableOpacity>

          <View style={styles.exerciseContent}>
            <ThemedText style={styles.exerciseTitle}>
              {selectedExercise?.name}
            </ThemedText>

            <View style={styles.cycleCounter}>
              <ThemedText style={styles.cycleText}>
                Cycle {currentCycle + 1} of {selectedExercise?.cycles}
              </ThemedText>
            </View>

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
                <ThemedText style={styles.phaseText}>{getPhaseText()}</ThemedText>
                <ThemedText style={styles.countdownText}>{countdown}</ThemedText>
              </Animated.View>
            </View>

            <ThemedText style={styles.instructionText}>
              Follow the circle as it expands and contracts
            </ThemedText>
          </View>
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
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.7,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  exerciseCard: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#f5f5f5',
    marginBottom: 16,
  },
  exerciseName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  exerciseDescription: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.8,
    marginBottom: 12,
  },
  exerciseDetails: {
    flexDirection: 'row',
    gap: 16,
  },
  exerciseDetail: {
    fontSize: 14,
    opacity: 0.7,
  },
  infoSection: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#e3f2fd',
    marginTop: 16,
    marginBottom: 32,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 24,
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
    backgroundColor: 'rgba(0,0,0,0.1)',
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
  },
  cycleText: {
    fontSize: 16,
    opacity: 0.7,
  },
  breathingCircleContainer: {
    width: 250,
    height: 250,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  breathingCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  phaseText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  countdownText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
  },
  instructionText: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.7,
  },
});