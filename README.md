# Mindora: Mental Health & Daily Journal

A comprehensive mental health companion app built with React Native and Expo. Mindora helps users track their mood, journal their thoughts, practice breathing exercises, manage anxiety, and access mental health resources - all with beautiful, modern UI and dark mode support.

## ✨ Features

### 🏠 Home - Advanced Mood Tracker
- **Interactive Mood Tracking** - Select from 5 mood levels with emoji-based interface
- **Mood Analytics** - View weekly mood charts and statistics
- **Detailed Insights** - Track mood patterns, triggers, and activities
- **Streak Tracking** - Build consistency with daily check-in streaks
- **Smart Notes** - Add context with notes, triggers, and activities for each mood entry
- **Daily Affirmations** - Start your day with positive affirmations
- **Mood History** - Review past moods with visual analytics

### 📝 Enhanced Journal
- **Rich Journal Entries** - Write detailed entries with titles and content
- **Mood Association** - Link journal entries to your emotional state
- **Gratitude Journal** - Dedicated gratitude entries with special icon
- **Tags & Organization** - Categorize entries with customizable tags
- **Search & Filter** - Find entries quickly with search and filter options
- **Favorites** - Star important entries for easy access
- **Edit & Delete** - Full entry management capabilities

### 🧘 Breathing & Wellness Tools
- **5 Breathing Exercises**:
  - 4-7-8 Breathing (Anxiety relief)
  - Box Breathing (Stress management)
  - Deep Breathing (General stress relief)
  - Calm Breathing (Better sleep)
  - Energizing Breath (Focus & energy)
- **Animated Guidance** - Visual breathing circle with real-time animation
- **Categorized Exercises** - Organized by purpose (anxiety, stress, sleep, focus)
- **Cycle Tracking** - Monitor your progress through each session

### 🛡️ Anxiety Relief Techniques
- **5-4-3-2-1 Grounding** - Sensory grounding technique
- **Progressive Muscle Relaxation** - Release physical tension
- **Thought Stopping** - Interrupt negative patterns
- **Body Scan Meditation** - Full body awareness practice
- **Safe Place Visualization** - Calming mental imagery
- **Step-by-Step Guidance** - Clear instructions for each technique
- **Progress Tracking** - Navigate through multi-step exercises

### 🆘 Resources & Support
- **Emergency Hotlines** - Quick access to 24/7 crisis support (988, Crisis Text Line, 911)
- **Mental Health Resources** - Curated list of trusted organizations
- **Daily Affirmations** - Rotating positive affirmations with refresh button
- **Self-Care Tips** - 8 evidence-based self-care practices
- **Direct Calling** - One-tap calling to emergency contacts
- **Important Disclaimer** - Clear guidance about professional help

## 🎨 Design Features

- **Modern UI** - Clean, intuitive interface with smooth animations
- **Dark Mode** - Full dark mode support that respects system preferences
- **Color-Coded Moods** - Visual mood indicators throughout the app
- **Haptic Feedback** - Tactile responses for better user experience
- **Responsive Design** - Works seamlessly on all screen sizes
- **Accessibility** - High contrast colors and clear typography

## 🛠️ Tech Stack

- **React Native** - Cross-platform mobile development
- **Expo** - Development platform and tooling
- **TypeScript** - Type-safe code with comprehensive interfaces
- **Expo Router** - File-based navigation
- **AsyncStorage** - Secure local data persistence
- **date-fns** - Date formatting and manipulation
- **React Native Reanimated** - Smooth 60fps animations
- **Expo Haptics** - Tactile feedback integration
- **Victory Native** - Data visualization (charts)

## 📊 Data & Privacy

All data is stored locally on your device using AsyncStorage. **No data is sent to external servers**, ensuring complete privacy and security. Your mood entries, journal entries, and all personal information stay on your device.

## 🚀 Getting Started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

3. Open the app:
   - Press `w` for web browser
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app

## 📁 Project Structure

```
mental-health-app/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx          # Home with mood tracker & analytics
│   │   ├── journal.tsx        # Journal with search & filters
│   │   ├── breathing.tsx      # Breathing & anxiety relief tools
│   │   ├── resources.tsx      # Resources & affirmations
│   │   └── _layout.tsx        # Tab navigation layout
│   └── _layout.tsx            # Root layout
├── components/                # Reusable UI components
├── constants/
│   ├── theme.ts              # Enhanced theme with dark mode
│   └── data.ts               # Static data (exercises, resources, affirmations)
├── types/
│   └── index.ts              # TypeScript interfaces
├── utils/
│   ├── storage.ts            # AsyncStorage service
│   └── moodAnalytics.ts      # Mood analytics & calculations
└── hooks/                    # Custom React hooks
```

## 🎯 Key Features Detail

### Mood Analytics
- **Average Mood Score** - Track your overall emotional state
- **Mood Distribution** - See percentage breakdown of each mood
- **Common Triggers** - Identify patterns in what affects your mood
- **Weekly Charts** - Visual representation of mood over time
- **Activity Correlation** - Link activities to mood states

### Journal Enhancements
- **Search** - Find entries by title, content, or tags
- **Filters** - View all entries, gratitude entries, or favorites
- **Tags** - 10 pre-defined tags (Work, Personal, Health, etc.)
- **Mood Icons** - Visual indicators on each entry
- **Quick Actions** - Long-press to delete, tap to edit

### Wellness Tools
- **Categorized Exercises** - Organized by anxiety, stress, sleep, and focus
- **Real-time Animation** - Breathing circle scales with inhale/exhale
- **Multiple Techniques** - 5 breathing exercises + 5 anxiety techniques
- **Progress Tracking** - Step-by-step navigation through techniques

## ⚠️ Important Note

This app is not a substitute for professional medical advice, diagnosis, or treatment. If you're experiencing a mental health crisis, please contact emergency services or a mental health professional immediately.

### Emergency Contacts

- **National Suicide Prevention Lifeline**: 988
- **Crisis Text Line**: Text HOME to 741741
- **Emergency Services**: 911

## 📱 Development Scripts

- `npm start` - Start the development server
- `npm run android` - Run on Android
- `npm run ios` - Run on iOS  
- `npm run web` - Run on web
- `npm run lint` - Run ESLint

## 🌟 What's New in This Version

- ✅ Enhanced mood tracking with triggers and activities
- ✅ Advanced mood analytics with charts and insights
- ✅ Gratitude journal feature
- ✅ Search and filter for journal entries
- ✅ Tag system for better organization
- ✅ 5 breathing exercises categorized by purpose
- ✅ 5 anxiety relief techniques with step-by-step guidance
- ✅ Daily affirmations with refresh capability
- ✅ Full dark mode support
- ✅ Haptic feedback throughout
- ✅ Improved UI with modern design
- ✅ Streak tracking for consistency
- ✅ Favorite entries feature

## 📚 Learn More

- [Expo documentation](https://docs.expo.dev/)
- [React Native documentation](https://reactnative.dev/)
- [Expo Router documentation](https://docs.expo.dev/router/introduction/)
- [Mental Health Resources](https://www.nami.org)

## 📄 License

This project is private and for personal use.

---

Built with ❤️ using React Native and Expo
