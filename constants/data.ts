import type { BreathingExercise, Resource, EmergencyContact } from '../types';

export const BREATHING_EXERCISES: BreathingExercise[] = [
  {
    id: '1',
    name: '4-7-8 Breathing',
    description: 'A relaxing technique to reduce anxiety and promote sleep',
    duration: 240,
    inhale: 4,
    hold: 7,
    exhale: 8,
    cycles: 4,
  },
  {
    id: '2',
    name: 'Box Breathing',
    description: 'Used by Navy SEALs to stay calm and focused',
    duration: 240,
    inhale: 4,
    hold: 4,
    exhale: 4,
    cycles: 8,
  },
  {
    id: '3',
    name: 'Deep Breathing',
    description: 'Simple deep breathing to reduce stress',
    duration: 180,
    inhale: 5,
    hold: 2,
    exhale: 5,
    cycles: 6,
  },
];

export const MENTAL_HEALTH_RESOURCES: Resource[] = [
  {
    id: '1',
    title: 'National Suicide Prevention Lifeline',
    description: '24/7 free and confidential support',
    type: 'hotline',
    phone: '988',
  },
  {
    id: '2',
    title: 'Crisis Text Line',
    description: 'Text HOME to connect with a counselor',
    type: 'hotline',
    phone: '741741',
  },
  {
    id: '3',
    title: 'SAMHSA National Helpline',
    description: 'Treatment referral and information service',
    type: 'hotline',
    phone: '1-800-662-4357',
  },
  {
    id: '4',
    title: 'Mental Health America',
    description: 'Resources, screening tools, and support',
    type: 'website',
    url: 'https://www.mhanational.org',
  },
  {
    id: '5',
    title: 'NAMI - National Alliance on Mental Illness',
    description: 'Education, support, and advocacy',
    type: 'website',
    url: 'https://www.nami.org',
  },
];

export const EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    id: '1',
    name: 'National Suicide Prevention Lifeline',
    phone: '988',
    available247: true,
  },
  {
    id: '2',
    name: 'Crisis Text Line',
    phone: '741741',
    available247: true,
  },
  {
    id: '3',
    name: 'Emergency Services',
    phone: '911',
    available247: true,
  },
];
