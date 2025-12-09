# FireBall Android APK Build Instructions

This document provides instructions to build the FireBall game APK for Android.

## Option 1: Using Expo EAS Build (Recommended - Cloud Build)

### Prerequisites
- Node.js 18+ installed
- Expo account (free at https://expo.dev)

### Steps

1. **Install EAS CLI globally:**
   ```bash
   npm install -g eas-cli
   ```

2. **Login to Expo:**
   ```bash
   eas login
   ```

3. **Build the APK:**
   ```bash
   cd fireball-native
   eas build --platform android --profile preview
   ```

4. **Download the APK:**
   After the build completes (usually 10-15 minutes), you'll receive a download link for the APK.

## Option 2: Using Expo Go for Testing

1. **Install Expo Go** on your Android device from Google Play Store

2. **Start the development server:**
   ```bash
   cd fireball-native
   npx expo start
   ```

3. **Scan the QR code** with Expo Go app to test the game

## Option 3: Local Build with Android Studio

### Prerequisites
- Node.js 18+
- Java JDK 17
- Android Studio with Android SDK
- Android NDK

### Steps

1. **Generate native Android project:**
   ```bash
   cd fireball-native
   npx expo prebuild --platform android
   ```

2. **Open in Android Studio:**
   - Open Android Studio
   - Select "Open an Existing Project"
   - Navigate to `fireball-native/android`

3. **Build APK:**
   - In Android Studio, go to Build > Build Bundle(s) / APK(s) > Build APK(s)
   - The APK will be in `android/app/build/outputs/apk/release/`

## Option 4: Using Snack.expo.dev (Online)

1. Visit https://snack.expo.dev
2. Upload the project files
3. Test directly in browser or on device
4. Download as APK through EAS Build

## Game Features

- Ball physics with realistic bouncing
- Touch-based paddle control
- 12 power-ups: Fireball, Bullets, Gravity, Levitate, Speed, Slow, Grow, Shrink, Sticky, Extra Life, Invisible, Combo
- 3 difficulty levels with multiple levels each
- Score system with combo multipliers
- High score leaderboard
- Sound effects and haptic feedback

## File Structure

```
fireball-native/
├── App.tsx                 # Main app entry
├── app.json               # Expo configuration
├── eas.json               # EAS Build configuration
├── assets/
│   ├── sounds/            # Game sound effects
│   └── *.png              # App icons
└── src/
    ├── components/        # React Native screens
    │   ├── MainMenu.tsx
    │   ├── GameScreen.tsx
    │   ├── Settings.tsx
    │   ├── HighScores.tsx
    │   └── GameOver.tsx
    └── game/              # Game engine
        ├── engine.ts
        ├── types.ts
        ├── levels.ts
        └── sounds.ts
```

## Troubleshooting

### Build fails with "Could not determine executable"
- Make sure EAS CLI is installed: `npm install -g eas-cli`

### Sound not playing
- Ensure device is not on silent mode
- Check sound volume in Settings screen

### Touch not responsive
- The game uses pan gestures - drag finger to move paddle
- Tap the LAUNCH button to release ball

## Support

For issues or questions, please check the source code documentation.
