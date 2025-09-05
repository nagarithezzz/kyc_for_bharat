# KYC For Bharat 🇮🇳

A comprehensive KYC (Know Your Customer) mobile application designed specifically for Indian users, with multi-language support and accessibility features.

## 🌟 Features

### Complete KYC Flow
- **Splash Screen** - Welcome screen with KYC illustration
- **Language Selection** - 12 Indian languages with voice pronunciation
- **Home Screen** - Three verification methods with voice assistance
- **Document Upload** - Camera capture with auto-detection
- **Face Authentication** - Step-by-step face verification
- **Review & Confirmation** - Voice read-back of extracted details
- **Success Screen** - Celebration with confetti animation
- **Offline Mode** - Network monitoring and auto-retry

### Multi-Language Support
- Hindi (हिंदी)
- Tamil (தமிழ்)
- Telugu (తెలుగు)
- Bengali (বাংলা)
- Gujarati (ગુજરાતી)
- Marathi (मराठी)
- Punjabi (ਪੰਜਾਬੀ)
- Odia (ଓଡ଼ିଆ)
- Assamese (অসমীয়া)
- Kannada (ಕನ್ನಡ)
- Malayalam (മലയാളം)
- English

### Accessibility Features
- Voice guidance in all languages
- Large touch targets
- High contrast colors
- Clear visual feedback
- Step-by-step instructions

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- Expo CLI
- iOS Simulator or Android Emulator (for testing)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd KYCForBharat
   ```

2. **Install dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Start the development server**
   ```bash
   npx expo start
   ```

4. **Run on device/simulator**
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app

## 📱 App Flow

### 1. Splash Screen
- Soft gradient background
- KYC illustration
- "Simple KYC for Everyone in India" message
- Activity indicator animation
- 2-second duration

### 2. Language Selection
- Grid layout with 12 languages
- Native script display
- Voice pronunciation on tap
- Continue button (appears after selection)
- Scrollable interface

### 3. Home Screen
- Three main verification options:
  - **DigiLocker** - Government portal integration
  - **Document Upload** - Manual document capture
  - **Face Verification** - Biometric authentication
- Voice assistance button
- Multi-language support

### 4. Document Upload Flow
- Live camera with edge detection
- Auto-capture functionality
- Live preview with "Looks good ✅ / Retake 🔄"
- Progress tracking
- Image compression simulation

### 5. Face Authentication Flow
- Front-facing camera
- Step-by-step instructions:
  - Blink twice
  - Turn head left
  - Turn head right
  - Smile
- Visual feedback with green border
- Progress indicator

### 6. Review & Confirmation
- Display extracted details
- Voice read-back in selected language
- Confirm/Reject options
- Retry flow if rejected

### 7. Success Screen
- Animated checkmark
- Confetti celebration
- PDF download option
- Return to partner app

### 8. Offline Mode
- Network connectivity monitoring
- Progress saving
- Auto-retry when online
- Offline continuation option

## 🛠 Technical Stack

- **React Native** - Mobile app framework
- **Expo** - Development platform
- **TypeScript** - Type safety
- **expo-camera** - Camera functionality
- **expo-speech** - Text-to-speech
- **expo-linear-gradient** - Gradient backgrounds
- **@react-native-community/netinfo** - Network monitoring
- **react-native-safe-area-context** - Safe area handling

## 🎨 Design Principles

- **India-First Design** - Tailored for Indian users
- **Accessibility** - Inclusive for all users
- **Multi-language** - Native script support
- **Voice Guidance** - Audio instructions
- **Visual Feedback** - Clear user guidance
- **Offline Support** - Works without internet

## 📋 Dependencies

```json
{
  "@expo/vector-icons": "^15.0.2",
  "@react-native-community/netinfo": "^11.4.1",
  "expo": "~53.0.22",
  "expo-av": "^15.1.7",
  "expo-camera": "^16.1.11",
  "expo-linear-gradient": "~14.1.5",
  "expo-speech": "^13.1.7",
  "expo-splash-screen": "^0.30.10",
  "expo-status-bar": "~2.2.3",
  "react": "19.0.0",
  "react-native": "0.79.6",
  "react-native-safe-area-context": "^5.6.1",
  "react-native-svg": "^15.12.1"
}
```

## 🚀 Deployment

### Development Build
```bash
npx expo start
```

### Production Build
```bash
npx expo build:android
npx expo build:ios
```

## 📱 Testing

1. **Language Selection** - Test all 12 languages
2. **Voice Features** - Test speech synthesis
3. **Camera Flow** - Test document capture
4. **Face Auth** - Test biometric verification
5. **Offline Mode** - Test network handling
6. **Accessibility** - Test with screen readers

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Designed for Indian users
- Multi-language support
- Accessibility features
- Voice guidance system
- Offline functionality

---

**Made with ❤️ for Bharat** 🇮🇳