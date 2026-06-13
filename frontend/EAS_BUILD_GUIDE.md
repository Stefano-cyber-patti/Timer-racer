# Timer Run - EAS Build Guide

## Prerequisites

1. **Expo Account**: Create an account at https://expo.dev
2. **EAS CLI**: Install globally with `npm install -g eas-cli`
3. **Login**: Run `eas login` to authenticate

## Project Configuration

### 1. Configure EAS Project

```bash
cd /app/frontend
eas init
```

This will link your project to your Expo account and update `app.json` with the correct `projectId`.

### 2. Update app.json

Make sure `app.json` contains:
- Unique `bundleIdentifier` (iOS) and `package` (Android)
- Correct `owner` matching your Expo username
- Valid `projectId` in `extra.eas`

### 3. Configure eas.json

The `eas.json` file is already configured with:
- **development**: For development builds with expo-dev-client
- **preview**: For internal testing (APK for Android)
- **production**: For app store submission

## Building the App

### Development Build (Testing)

```bash
# iOS Simulator
eas build --profile development --platform ios

# Android APK
eas build --profile development --platform android
```

### Preview Build (Internal Testing)

```bash
# Both platforms
eas build --profile preview --platform all
```

### Production Build (App Store)

```bash
# iOS for App Store
eas build --profile production --platform ios

# Android AAB for Play Store
eas build --profile production --platform android
```

## App Store Submission

### iOS App Store

1. **Apple Developer Account** ($99/year): https://developer.apple.com
2. **App Store Connect**: Create your app listing
3. **Update eas.json** with your credentials:
   - `appleId`: Your Apple ID email
   - `ascAppId`: App Store Connect App ID
   - `appleTeamId`: Your Apple Team ID

```bash
eas submit --platform ios --latest
```

### Google Play Store

1. **Google Play Developer Account** ($25 one-time): https://play.google.com/console
2. **Service Account Key**: Create and download JSON key
3. **Place key** in project root as `google-services.json`

```bash
eas submit --platform android --latest
```

## Icon and Splash Screen

### Required Assets

| Asset | Size | Path |
|-------|------|------|
| iOS Icon | 1024x1024 | `assets/images/icon.png` |
| Android Adaptive Icon | 1024x1024 | `assets/images/adaptive-icon.png` |
| Splash Icon | 200x200 (or larger) | `assets/images/splash-icon.png` |
| Favicon | 48x48 | `assets/images/favicon.png` |

### Converting SVG to PNG

Use the SVG files in `assets/images/` and convert them:

```bash
# Using online tool like svg2png.com or Figma
# Or with ImageMagick:
convert -background none -resize 1024x1024 timer-run-icon.svg icon.png
convert -background none -resize 1024x1024 timer-run-icon.svg adaptive-icon.png
```

## Environment Variables

For production, set these in EAS Secrets:

```bash
eas secret:create --name STRIPE_SECRET_KEY --value "sk_live_..."
eas secret:create --name ADMOB_APP_ID --value "ca-app-pub-..."
```

## Version Management

- `version` in app.json: User-visible version (e.g., "3.2.0")
- `buildNumber` (iOS) / `versionCode` (Android): Auto-incremented by EAS

## Troubleshooting

### Build Fails

1. Check logs: `eas build:list`
2. View details: `eas build:view`
3. Run doctor: `npx expo-doctor`

### Missing Credentials

```bash
# Reset iOS credentials
eas credentials --platform ios

# Reset Android credentials
eas credentials --platform android
```

## Quick Commands Reference

```bash
# Check project configuration
npx expo-doctor

# List recent builds
eas build:list

# Download build artifact
eas build:download

# Check submission status
eas submit:list
```

## Support

- Expo Documentation: https://docs.expo.dev/build/introduction/
- EAS Build Docs: https://docs.expo.dev/eas/
- Community: https://chat.expo.dev
