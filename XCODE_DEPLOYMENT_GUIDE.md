# 🍎 Xcode iOS Deployment Guide

## Option 1: Full Xcode Development (Recommended for App Store)

### Prerequisites
- **macOS** with Xcode installed
- **Apple Developer Account** ($99/year)
- **Xcode** (free from App Store)

### Step 1: Install Xcode
1. Open **App Store** on your Mac
2. Search for **"Xcode"**
3. Click **"Install"** (free, ~15GB download)
4. Wait for installation to complete

### Step 2: Configure Xcode
```bash
# Set Xcode as default developer directory
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer

# Accept Xcode license
sudo xcodebuild -license accept

# Install additional components
sudo xcodebuild -runFirstLaunch
```

### Step 3: Generate iOS Project
```bash
# Generate native iOS project
npx expo run:ios --device

# This will create ios/ folder with Xcode project
```

### Step 4: Open in Xcode
```bash
# Open the project in Xcode
open ios/pomodoro-focus.xcworkspace
```

### Step 5: Configure Code Signing
1. **Select your project** in Xcode navigator
2. **Select your target** (pomodoro-focus)
3. **Go to "Signing & Capabilities" tab**
4. **Check "Automatically manage signing"**
5. **Select your Apple Developer Team**
6. **Verify Bundle Identifier**: `com.andydo.pomodoro-focus`

### Step 6: Build for Device
1. **Connect your iPhone** via USB
2. **Select your device** in Xcode
3. **Click "Build and Run"** (▶️ button)
4. **Trust the developer** on your iPhone (Settings > General > VPN & Device Management)

### Step 7: Archive for App Store
1. **Select "Any iOS Device"** as target
2. **Product menu** → **Archive**
3. **Wait for archive** to complete
4. **Click "Distribute App"**
5. **Select "App Store Connect"**
6. **Follow the upload wizard**

## Option 2: Expo Development Build (Faster Testing)

### Step 1: Install Expo Go
- Download **Expo Go** from App Store on your iPhone

### Step 2: Start Development Server
```bash
# Start the development server
npx expo start --dev-client

# Or for regular Expo Go
npx expo start
```

### Step 3: Test on Device
1. **Scan QR code** with your iPhone camera
2. **Open in Expo Go** app
3. **Test your app** on real device

## Option 3: EAS Build (Cloud Build)

### Step 1: Setup EAS
```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure build
eas build:configure
```

### Step 2: Build for iOS
```bash
# Build for iOS
eas build --platform ios --profile production

# This creates a .ipa file you can install
```

## App Store Submission Process

### Step 1: App Store Connect Setup
1. Go to [appstoreconnect.apple.com](https://appstoreconnect.apple.com)
2. **Create new app**:
   - Name: Pomodoro Focus
   - Bundle ID: com.andydo.pomodoro-focus
   - SKU: pomodoro-focus-ios

### Step 2: App Information
**App Name**: Pomodoro Focus
**Subtitle**: Boost Your Productivity
**Description**:
```
Boost your productivity with Pomodoro Focus! A beautiful Pomodoro timer app that helps you focus for 25 minutes, take 5-minute breaks, and achieve more.

Features:
• Pomodoro Technique - 25-minute focus sessions with 5-minute breaks
• Cross-Platform - Works on iOS, Android, macOS, and Web
• Progress Tracking - Beautiful animated charts and statistics
• Beautiful Design - Clean, minimal interface
• Local Storage - All data stays on your device
• Lightning Fast - Built with React Native and Expo

Perfect for students, professionals, and anyone who wants to improve their focus and productivity. Start your Pomodoro journey today!
```

**Keywords**: pomodoro, productivity, focus, timer, work, study, concentration, time management

### Step 3: App Icons and Screenshots
**Required Icons**:
- App Icon: 1024x1024 PNG
- iPhone Screenshots: 6.7", 6.5", 5.5" displays
- iPad Screenshots (if supporting iPad)

### Step 4: Privacy Policy
You need a privacy policy URL. Since your app uses local storage only, create a simple one:

**Privacy Policy Content**:
```
Pomodoro Focus Privacy Policy

This app does not collect, store, or transmit any personal information. All data remains on your device.

Data Stored Locally:
- Pomodoro session statistics
- App preferences
- Language settings

No data is shared with third parties or transmitted to external servers.

Contact: vudung05032000@gmail.com
```

### Step 5: Submit for Review
1. **Upload your app** via Xcode or EAS
2. **Complete app information** in App Store Connect
3. **Add screenshots** and app description
4. **Submit for review**
5. **Wait 24-48 hours** for Apple's review

## Troubleshooting

### Common Issues
1. **Code Signing Errors**: Check your Apple Developer account and certificates
2. **Build Failures**: Ensure all dependencies are installed
3. **Device Not Recognized**: Trust the developer certificate on your iPhone
4. **Archive Issues**: Clean build folder (Product → Clean Build Folder)

### Xcode Commands
```bash
# Clean build folder
rm -rf ios/build

# Reset iOS simulator
xcrun simctl erase all

# List available simulators
xcrun simctl list devices
```

## Cost Breakdown
- **Apple Developer Program**: $99/year
- **Xcode**: Free
- **Total**: $99/year

## Next Steps After App Store Approval
1. **Monitor analytics** in App Store Connect
2. **Respond to user reviews**
3. **Plan updates** and new features
4. **Consider Android deployment** to Google Play Store

Good luck with your iOS deployment! 🍅📱
