# Mental Health App

A comprehensive mental health companion app built with React Native and Expo. This app helps users track their mood, journal their thoughts, practice breathing exercises, and access mental health resources.

## Features

### 🏠 Home - Mood Tracker
- Track your daily mood with visual emoji selectors
- View mood history over time
- Get personalized daily tips for mental wellness
- Simple, intuitive interface for daily check-ins

### 📝 Journal
- Write and save personal journal entries
- Associate moods with journal entries
- Edit and delete entries as needed
- Secure local storage of all entries

### 🧘 Breathing Exercises
- Guided breathing exercises with animations
- Multiple breathing techniques:
  - 4-7-8 Breathing for relaxation
  - Box Breathing for focus
  - Deep Breathing for stress relief
- Visual circle animations that guide your breathing
- Customizable cycle counts and durations

### 🆘 Resources
- Emergency mental health hotlines (24/7 access)
- Curated list of mental health resources
- Self-care tips and best practices
- Direct calling and web links to support services

## Tech Stack

- **React Native** - Cross-platform mobile development
- **Expo** - Development platform and tooling
- **TypeScript** - Type-safe code
- **Expo Router** - File-based navigation
- **AsyncStorage** - Local data persistence
- **date-fns** - Date formatting and manipulation
- **React Native Reanimated** - Smooth animations

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in:

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go)

## Project Structure

```
mental-health-app/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx          # Home screen with mood tracker
│   │   ├── journal.tsx        # Journal entries screen
│   │   ├── breathing.tsx      # Breathing exercises screen
│   │   ├── resources.tsx      # Mental health resources
│   │   └── _layout.tsx        # Tab navigation layout
│   └── _layout.tsx            # Root layout
├── components/                # Reusable UI components
├── constants/
│   ├── theme.ts              # Theme configuration
│   └── data.ts               # Static data (exercises, resources)
├── types/
│   └── index.ts              # TypeScript interfaces
├── utils/
│   └── storage.ts            # AsyncStorage service
└── hooks/                    # Custom React hooks
```

## Data Privacy

All data is stored locally on your device using AsyncStorage. No data is sent to external servers, ensuring your privacy and security.

## Important Note

This app is not a substitute for professional medical advice, diagnosis, or treatment. If you're experiencing a mental health crisis, please contact emergency services or a mental health professional immediately.

### Emergency Contacts

- **National Suicide Prevention Lifeline**: 988
- **Crisis Text Line**: Text HOME to 741741
- **Emergency Services**: 911

## Development Scripts

- `npm start` - Start the development server
- `npm run android` - Run on Android
- `npm run ios` - Run on iOS
- `npm run web` - Run on web
- `npm run lint` - Run ESLint

## Learn More

- [Expo documentation](https://docs.expo.dev/)
- [React Native documentation](https://reactnative.dev/)
- [Expo Router documentation](https://docs.expo.dev/router/introduction/)

## License

This project is private and for personal use.
