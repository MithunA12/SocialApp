// app.config.js
console.log("app.config.js is now being used");
export default {
    expo: {
        name: "Worldview",
        slug: "Worldview",
        version: "1.0.0",
        orientation: "portrait",
        icon: "app/assets/Worldview-Logo.png",
        scheme: "myapp",
        userInterfaceStyle: "automatic",
        splash: {
            image: "app/assets/Worldview-Splash.png",
            resizeMode: "contain",
            backgroundColor: "#121318"
        },
        ios: {
            supportsTablet: true,
            googleServicesFile: "ios/GoogleService-Info.plist",
            buildNumber: "1",
            infoPlist: {
                NSCameraUsageDescription: "This app requires access to the camera to capture photos and videos.",
                NSMicrophoneUsageDescription: "This app requires access to the microphone to record audio while capturing videos.",
                NSPhotoLibraryUsageDescription: "This app needs access to your photo library to select photos and videos. The selected photos and videos will be used to create the post and subsequently be shown to other users. ",
                NSPhotoLibraryAddUsageDescription: "This app needs permission to save photos and videos to your photo library. The selected photos and videos will be used to create the post and subsequently be shown to other users. "
            },
            bundleIdentifier: "com.mithuna12.Worldview"
        },
        android: {
            adaptiveIcon: {
                foregroundImage: "app/assets/Worldview-Logo.png",
                backgroundColor: "#ffffff"
            },
            permissions: [
                "CAMERA",
                "RECORD_AUDIO",
                "READ_EXTERNAL_STORAGE",
                "WRITE_EXTERNAL_STORAGE"
            ],
            "package": "com.mithuna12.Worldview"
        },
        web: {
            bundler: "metro",
            output: "static",
            favicon: "assets/images/favicon.png"
        },
        plugins: [
            "@react-native-firebase/app",
            "@react-native-firebase/auth",
            // "@react-native-firebase/firestore",
            // "@react-native-firebase/storage",
            "expo-router",
            [
                "expo-build-properties",
                {
                    ios: {
                        useModularHeaders: true,
                        useFrameworks: "static"
                    },
                    android: {}
                }
            ]
        ],
        experiments: {
            typedRoutes: true
        },
        extra: {
            eas: {
                projectId: "a0ae6a9b-5b15-41b6-a461-f28a81e9f0e0"
            }
        }
    }
};
