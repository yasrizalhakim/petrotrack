# PetroTrack Mobile — Setup Guide (Windows / PowerShell)

Bare React Native — no Expo. Builds a real Android APK.

## Prerequisites — install in this order

| Tool | Version | Link |
|------|---------|------|
| Node.js | 18 LTS | https://nodejs.org |
| JDK | 17 | https://adoptium.net |
| Android Studio | Latest | https://developer.android.com/studio |
| React Native CLI | Latest | `npm install -g react-native-cli` |

## Step 1 — Android Studio setup

1. Open Android Studio → SDK Manager
2. Install **Android SDK Platform 34**
3. Install **Android SDK Build-Tools 34.0.0**
4. Install **Android Emulator**
5. Create a Virtual Device: Pixel 6 → API 34

## Step 2 — Environment variables (PowerShell / System)

Add these to your Windows environment variables:

```powershell
# Add to System Environment Variables
ANDROID_HOME = C:\Users\<YourUsername>\AppData\Local\Android\Sdk
JAVA_HOME    = C:\Program Files\Eclipse Adoptium\jdk-17.x.x-hotspot

# Add to PATH:
%ANDROID_HOME%\platform-tools
%ANDROID_HOME%\emulator
%JAVA_HOME%\bin
```

Verify:
```powershell
adb --version
java -version
```

## Step 3 — Initialise the bare RN project

The `mobile/` folder in this repo contains the JS source files but NOT the
Android native project (it's too large to commit). You generate it once:

```powershell
# From the repo root
npx react-native init PetroTrackApp --version 0.73.4 --skip-install
```

Then copy the generated android/ and ios/ folders into mobile/:
```powershell
Copy-Item -Recurse PetroTrackApp\android mobile\android
Remove-Item -Recurse -Force PetroTrackApp
```

Then install JS dependencies:
```powershell
cd mobile
npm install
```

## Step 4 — Update android/app/build.gradle

Inside `mobile/android/app/build.gradle`, make sure:

```gradle
android {
    compileSdkVersion 34

    defaultConfig {
        applicationId "com.petrotrack"
        minSdkVersion 24
        targetSdkVersion 34
        versionCode 1
        versionName "1.0.0"
    }
}
```

## Step 5 — Run on Android emulator

```powershell
# Terminal 1 — Metro bundler
cd mobile
npx react-native start

# Terminal 2 — launch app on emulator
cd mobile
npx react-native run-android
```

The app will open on your Android emulator connected to the backend
running at http://10.0.2.2:3000 (emulator's alias for localhost).

## Step 6 — Run on a real Android device

1. Enable Developer Options on your phone
2. Enable USB Debugging
3. Connect via USB
4. Run: `adb devices` — your device should appear
5. Run: `npx react-native run-android`

For a real device the API base URL in `src/api/client.js` must be changed
from `http://10.0.2.2:3000/api` to your PC's local IP, e.g.:
```
http://192.168.1.x:3000/api
```

## Build a release APK locally

```powershell
cd mobile\android
.\gradlew assembleRelease
```

Output: `mobile\android\app\build\outputs\apk\release\app-release.apk`

Install directly on a device:
```powershell
adb install mobile\android\app\build\outputs\apk\release\app-release.apk
```

## Azure Pipelines (CI)

The pipeline (`azure-pipelines.yml` at repo root) automatically:
- Runs lint + tests on every push
- Builds the Docker backend image and pushes to Docker Hub
- Builds the release APK
- Publishes the APK as a downloadable pipeline artifact

Download the APK from: Azure DevOps → Pipelines → your build → Artifacts → PetroTrack-APK

## API base URL reference

| Environment | URL to use in client.js |
|-------------|------------------------|
| Android emulator | `http://10.0.2.2:3000/api` |
| Real device (USB/WiFi) | `http://192.168.x.x:3000/api` |
| Docker Compose (same machine) | `http://10.0.2.2:3000/api` |
