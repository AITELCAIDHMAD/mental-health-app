import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useGlobalStore } from '@/hooks/zustend';
import { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Add icons (using emoji for simplicity; for assets/svgs swap accordingly)
const ONBOARDING_STEPS = [
    {
        icon: "💡",
        title: "Welcome to Calme: Anxiety & Stress Relief",
        description: "All data is saved locally. Nothing is shared or synced.",
    },

    {
        icon: "🎵",
        title: "Sleep & Relax Music",
        description: "Listen to calming music to help you relax and fall asleep.",
    },
    {
        icon: "🎥",
        title: "Motivational Videos",
        description: "Watch motivating videos to inspire and energize your day.",
    },
    {
        icon: "🫁",
        title: "Breathing Techniques",
        description: "You can practice breath techniques to calm your mind.",
    },
    {
        icon: "📓",
        title: "Daily Journaling",
        description: "You can journal your day to gain insights and clarity.",
    },
    {
        icon: "😊",
        title: "Mood Tracking",
        description: "Track your mood over time to understand patterns.",
    },
    {
        icon: "🎯",
        title: "Goal Tracking",
        description: "Set and track your goals for personal growth.",
    },
    {
        icon: "🗒️",
        title: "Notes",
        description: "Add your notes and thoughts as you wish.",
    }
];

// To use: <OnboardingModal visible={modalVisible} onClose={()=>setModalVisible(false)} />
export function OnboardingModal({ visible, onClose }: { visible: boolean, onClose: () => void }) {
    const darkMode = useGlobalStore((state) => state.darkMode);
    const colors = Colors[darkMode ? 'dark' : 'light'];
    const [step, setStep] = useState(0);

    const isLastStep = step === ONBOARDING_STEPS.length - 1;
    const handleNext = () => {
        if (isLastStep) {
            onClose();
            setStep(0); // reset for next open
        } else {
            setStep((prev) => prev + 1);
        }
    };
    const handleBack = () => {
        if (step === 0) {
            onClose();
            setStep(0);
        } else {
            setStep((prev) => prev - 1);
        }
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
            transparent={true}
        >
            <ThemedView style={[styles.overlay, { backgroundColor: colors.background + "EE" }]}>
                <View style={[styles.container, { backgroundColor: colors.card }]}>
                    <ScrollView
                        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}
                        keyboardShouldPersistTaps="handled"
                    >
                        <Text style={[styles.icon, { color: colors.tint }]} accessible accessibilityLabel="Onboarding step icon">
                            {ONBOARDING_STEPS[step].icon}
                        </Text>
                        <ThemedText type="title" style={[styles.title, { color: colors.text }]}>
                            {ONBOARDING_STEPS[step].title}
                        </ThemedText>
                        <ThemedText style={[styles.description, { color: colors.icon }]}>
                            {ONBOARDING_STEPS[step].description}
                        </ThemedText>
                    </ScrollView>
                    <View style={styles.footer}>
                        <View style={styles.progressContainer}>
                            {ONBOARDING_STEPS.map((_, idx) => (
                                <View
                                    key={idx}
                                    style={[
                                        styles.progressDot,
                                        { backgroundColor: idx === step ? colors.tint : colors.border },
                                    ]}
                                />
                            ))}
                        </View>
                        <View style={styles.buttonsRow}>
                            {/* Optionally add back button on the left if needed */}
                            <TouchableOpacity onPress={handleNext} style={[styles.button, { backgroundColor: colors.tint }]}>
                                <ThemedText style={[styles.buttonText, { color: "#fff" }]}>
                                    {isLastStep ? "Done" : "Next"}
                                </ThemedText>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </ThemedView>
        </Modal>
    );
}


const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'center',
        backgroundColor: '#000A',
        zIndex: 9999,
    },
    container: {
        marginHorizontal: 16,
        marginVertical: 40,
        borderRadius: 16,
        overflow: 'hidden',
        minHeight: 380,
        justifyContent: 'space-between',
        elevation: 8,
    },
    icon: {
        fontSize: 48,
        marginBottom: 8,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 30,
        marginTop: 16,
    },
    description: {
        fontSize: 18,
        textAlign: 'center',
        marginHorizontal: 10,
    },
    footer: {
        padding: 16,
    },
    progressContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 12,
    },
    progressDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginHorizontal: 4,
    },
    buttonsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    button: {
        flex: 1,
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginHorizontal: 6,
    },
    buttonText: {
        fontSize: 17,
        fontWeight: '600',
    },
});