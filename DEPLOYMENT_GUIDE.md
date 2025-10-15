# 🚀 Pomodoro Focus - App Store & Play Store Deployment Guide

## Prerequisites

### 1. Developer Accounts

- **Apple Developer Account** ($99/year) - [developer.apple.com](https://developer.apple.com)
- **Google Play Console Account** ($25 one-time fee) - [play.google.com/console](https://play.google.com/console)

### 2. Required Tools

- **Expo CLI** (latest version)
- **EAS CLI** (Expo Application Services)
- **Xcode** (for iOS - macOS only)
- **Android Studio** (for Android)

## Step 1: Install EAS CLI

```bash
npm install -g @expo/eas-cli
```

## Step 2: Login to Expo

```bash
eas login
```

## Step 3: Configure EAS Project

```bash
eas build:configure
```

This will create/update your `eas.json` file.

## Step 4: iOS App Store Setup

### 4.1 Apple Developer Account Setup

1. Go to [developer.apple.com](https://developer.apple.com)
2. Sign in with your Apple ID
3. Enroll in the Apple Developer Program ($99/year)
4. Create an App ID for your app

### 4.2 App Store Connect Setup

1. Go to [appstoreconnect.apple.com](https://appstoreconnect.apple.com)
2. Create a new app:
   - **Name**: Pomodoro Focus
   - **Bundle ID**: com.andydo.pomodoro-focus
   - **SKU**: pomodoro-focus-ios
   - **Primary Language**: English

### 4.3 Update eas.json with your Apple credentials

```json
{
  "submit": {
    "production": {
      "ios": {
        "appleId": "your-apple-id@example.com",
        "ascAppId": "your-app-store-connect-app-id",
        "appleTeamId": "your-apple-team-id"
      }
    }
  }
}
```

## Step 5: Google Play Store Setup

### 5.1 Google Play Console Setup

1. Go to [play.google.com/console](https://play.google.com/console)
2. Pay the $25 registration fee
3. Create a new app:
   - **App name**: Pomodoro Focus
   - **Default language**: English
   - **App or game**: App
   - **Free or paid**: Free

### 5.2 Create Service Account

1. Go to Google Cloud Console
2. Create a new project or select existing
3. Enable Google Play Developer API
4. Create a service account
5. Download the JSON key file
6. Upload the key to Play Console

### 5.3 Update eas.json with Android credentials

```json
{
  "submit": {
    "production": {
      "android": {
        "serviceAccountKeyPath": "./google-service-account.json",
        "track": "production"
      }
    }
  }
}
```

## Step 6: Build Your Apps

### 6.1 Build for iOS

```bash
eas build --platform ios --profile production
```

### 6.2 Build for Android

```bash
eas build --platform android --profile production
```

### 6.3 Build for Both Platforms

```bash
eas build --platform all --profile production
```

## Step 7: Submit to App Stores

### 7.1 Submit to iOS App Store

```bash
eas submit --platform ios --profile production
```

### 7.2 Submit to Google Play Store

```bash
eas submit --platform android --profile production
```

## Step 8: App Store Listings

### 8.1 iOS App Store Listing

**App Information:**

- **Name**: Pomodoro Focus
- **Subtitle**: Boost Your Productivity
- **Description**:

```
Boost your productivity with Pomodoro Focus! A beautiful, cross-platform Pomodoro timer app that helps you focus for 25 minutes, take 5-minute breaks, and achieve more.

Features:
 Pomodoro Technique - 25-minute focus sessions with 5-minute breaks
 Cross-Platform - Works on iOS, Android, macOS, and Web
 Progress Tracking - Beautiful animated charts and statistics
 Beautiful Design - Clean, minimal interface
 Local Storage - All data stays on your device
 Lightning Fast - Built with React Native and Expo

Perfect for students, professionals, and anyone who wants to improve their focus and productivity. Start your Pomodoro journey today!
```

**Keywords**: pomodoro, productivity, focus, timer, work, study, concentration, time management

**Screenshots**: Take screenshots of your app on different devices

### 8.2 Google Play Store Listing

**App Information:**

- **Short description**: Boost your productivity with focused work sessions
- **Full description**: Same as iOS description
- **Category**: Productivity
- **Content rating**: Everyone

## Step 9: Review Process

### 9.1 iOS App Store Review

- **Review time**: 24-48 hours typically
- **Common rejection reasons**:
  - Missing privacy policy
  - Incomplete app information
  - Technical issues

### 9.2 Google Play Store Review

- **Review time**: 1-3 days typically
- **Common rejection reasons**:
  - Missing privacy policy
  - Incomplete store listing
  - Policy violations

## Step 10: Post-Launch

### 10.1 Monitor Your Apps

- Check App Store Connect for iOS analytics
- Check Google Play Console for Android analytics
- Monitor user reviews and ratings

### 10.2 Updates

To release updates:

1. Update version numbers in `app.json`
2. Run `eas build --platform all --profile production`
3. Run `eas submit --platform all --profile production`

## Important Notes

### Bundle Identifiers

- **iOS**: com.andydo.pomodoro-focus
- **Android**: com.andydo.pomodoro_focus
- **macOS**: com.andydo.pomodoro-focus

### Version Management

- **iOS**: Use `buildNumber` (auto-incremented)
- **Android**: Use `versionCode` (auto-incremented)
- **App Version**: Use `version` in app.json

### Privacy Policy

You'll need a privacy policy URL for both stores. Since your app uses local storage only, you can create a simple privacy policy.

### App Icons

Make sure you have proper app icons in the `./assets/` folder:

- `icon.png` (1024x1024)
- `splash-icon.png` (splash screen)
- `adaptive-icon.png` (Android adaptive icon)
- `favicon.png` (web favicon)

## Troubleshooting

### Common Issues

1. **Build failures**: Check your `app.json` configuration
2. **Submission failures**: Verify your credentials in `eas.json`
3. **Review rejections**: Address feedback and resubmit

### Support

- [Expo Documentation](https://docs.expo.dev/)
- [EAS Build Documentation](https://docs.expo.dev/build/introduction/)
- [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Google Play Policy](https://play.google.com/about/developer-content-policy/)

## Cost Breakdown

- **Apple Developer Program**: $99/year
- **Google Play Console**: $25 one-time
- **EAS Build**: Free tier available, paid plans for more builds
- **Total**: ~$124 first year, $99/year after

Good luck with your app deployment! 
