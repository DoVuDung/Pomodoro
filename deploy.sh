#!/bin/bash

# Pomodoro Focus - Deployment Script
# This script helps you deploy your app to App Store and Play Store

echo "🍅 Pomodoro Focus - Deployment Script"
echo "======================================"

# Check if EAS CLI is installed
if ! command -v eas &> /dev/null; then
    echo "❌ EAS CLI not found. Installing..."
    npm install -g eas-cli
fi

# Check if user is logged in to Expo
echo "🔐 Checking Expo login status..."
if ! eas whoami &> /dev/null; then
    echo "❌ Not logged in to Expo. Please login:"
    eas login
fi

echo "✅ Logged in as: $(eas whoami)"

# Configure EAS if not already configured
if [ ! -f "eas.json" ]; then
    echo "⚙️  Configuring EAS build..."
    eas build:configure
fi

echo ""
echo "🚀 Ready to build and deploy!"
echo ""
echo "Choose an option:"
echo "1) Build for iOS (App Store)"
echo "2) Build for Android (Play Store)"
echo "3) Build for both platforms"
echo "4) Submit to App Store (iOS)"
echo "5) Submit to Play Store (Android)"
echo "6) Submit to both stores"
echo "7) Exit"
echo ""

read -p "Enter your choice (1-7): " choice

case $choice in
    1)
        echo "🍎 Building for iOS..."
        eas build --platform ios --profile production
        ;;
    2)
        echo "🤖 Building for Android..."
        eas build --platform android --profile production
        ;;
    3)
        echo "📱 Building for both platforms..."
        eas build --platform all --profile production
        ;;
    4)
        echo "🍎 Submitting to App Store..."
        eas submit --platform ios --profile production
        ;;
    5)
        echo "🤖 Submitting to Play Store..."
        eas submit --platform android --profile production
        ;;
    6)
        echo "📱 Submitting to both stores..."
        eas submit --platform all --profile production
        ;;
    7)
        echo "👋 Goodbye!"
        exit 0
        ;;
    *)
        echo "❌ Invalid choice. Please run the script again."
        exit 1
        ;;
esac

echo ""
echo "✅ Operation completed!"
echo ""
echo "📋 Next steps:"
echo "1. Check your build status at: https://expo.dev/accounts/$(eas whoami)/projects/pomodoro-focus/builds"
echo "2. Download your app from the build page"
echo "3. Test your app thoroughly"
echo "4. Submit to app stores if building was successful"
echo ""
echo "📖 For detailed instructions, see DEPLOYMENT_GUIDE.md"
