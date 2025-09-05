import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Speech from 'expo-speech';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface LanguageSelectionProps {
  onLanguageSelect: (language: string) => void;
}

const LanguageSelection: React.FC<LanguageSelectionProps> = ({ onLanguageSelect }) => {
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Preload speech engine on component mount
  useEffect(() => {
    const preloadSpeech = async () => {
      try {
        // Preload with a simple word to initialize the speech engine
        await Speech.speak('Hello', {
          language: 'en',
          pitch: 1.0,
          rate: 1.0,
          quality: 'low',
        });
        Speech.stop(); // Stop immediately after preload
      } catch (error) {
        console.log('Speech preload error:', error);
      }
    };

    preloadSpeech();
  }, []);

  // Pulse animation for loading state
  useEffect(() => {
    if (isLoading) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isLoading, pulseAnim]);

  const languages = [
    { code: 'en', name: 'English', nativeName: 'English', pronunciation: 'English' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिंदी', pronunciation: 'Hindi' },
    { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', pronunciation: 'Tamil' },
    { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', pronunciation: 'Telugu' },
    { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', pronunciation: 'Bengali' },
    { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', pronunciation: 'Gujarati' },
    { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', pronunciation: 'Kannada' },
    { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', pronunciation: 'Malayalam' },
    { code: 'mr', name: 'Marathi', nativeName: 'मराठी', pronunciation: 'Marathi' },
    { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', pronunciation: 'Punjabi' },
  ];


  const playAudio = async (languageCode: string, pronunciation: string) => {
    try {
      // Stop any currently playing audio
      if (playingAudio) {
        Speech.stop();
        setPlayingAudio(null);
        setIsLoading(null);
        return;
      }

      // Show loading state immediately
      setIsLoading(languageCode);

      // Optimized speech settings for faster response
      await Speech.speak(pronunciation, {
        language: languageCode,
        pitch: 1.0,
        rate: 1.2, // Faster speech rate
        quality: 'low', // Lower quality for faster processing
        onStart: () => {
          console.log('Speech started');
          setIsLoading(null);
          setPlayingAudio(languageCode);
        },
        onDone: () => {
          setPlayingAudio(null);
        },
        onError: (error) => {
          console.log('Speech error:', error);
          setPlayingAudio(null);
          setIsLoading(null);
        },
      });

    } catch (error) {
      console.log('Error playing audio:', error);
      setPlayingAudio(null);
      setIsLoading(null);
    }
  };


  const handleLanguageSelect = (languageCode: string) => {
    setSelectedLanguage(languageCode);
    onLanguageSelect(languageCode);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <LinearGradient
        colors={['#E6F2FF', '#D1E7FF', '#FFFFFF']}
        style={styles.container}
        start={{ x: 0.5, y: 0.5 }}
        end={{ x: 1, y: 1 }}
        locations={[0, 0.7, 1]}
      >
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header Section */}
          <View style={styles.headerSection}>
            <Text style={styles.title}>Choose Your Language</Text>
          </View>
          
          {/* Language Grid */}
          <View style={styles.languageGrid}>
            {languages.map((language) => (
              <TouchableOpacity
                key={language.code}
                style={[
                  styles.languageCard,
                  selectedLanguage === language.code && styles.languageCardSelected
                ]}
                onPress={() => handleLanguageSelect(language.code)}
              >
                {/* Checkmark for selected */}
                {selectedLanguage === language.code && (
                  <View style={styles.checkmarkContainer}>
                    <MaterialIcons name="check-circle" size={24} color="#4A90E2" />
                  </View>
                )}
                
                {/* Speaker icon for individual audio */}
                <Animated.View
                  style={[
                    styles.speakerButton,
                    isLoading === language.code && styles.speakerButtonLoading,
                    isLoading === language.code && { transform: [{ scale: pulseAnim }] }
                  ]}
                >
                  <TouchableOpacity
                    style={styles.speakerButtonInner}
                    onPress={() => playAudio(language.code, language.pronunciation)}
                  >
                    <MaterialIcons 
                      name={
                        playingAudio === language.code 
                          ? "pause-circle-filled" 
                          : "volume-up"
                      } 
                      size={20} 
                      color={
                        playingAudio === language.code 
                          ? "#4A90E2" 
                          : "#1A3C6E"
                      } 
                    />
                  </TouchableOpacity>
                </Animated.View>
                
                {/* Language content */}
                <View style={styles.languageContent}>
                  <Text 
                    style={[
                      styles.languageName,
                      selectedLanguage === language.code && styles.languageNameSelected
                    ]}
                    numberOfLines={2}
                    adjustsFontSizeToFit={true}
                    minimumFontScale={0.8}
                  >
                    {language.nativeName}
                  </Text>
                  <Text 
                    style={[
                      styles.languageCode,
                      selectedLanguage === language.code && styles.languageCodeSelected
                    ]}
                    numberOfLines={1}
                    adjustsFontSizeToFit={true}
                    minimumFontScale={0.7}
                  >
                    {language.name}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* Continue Button - Fixed at bottom with safe area */}
        {selectedLanguage && (
          <SafeAreaView style={styles.continueButtonSafeArea} edges={['bottom']}>
            <View style={styles.continueButtonContainer}>
              <TouchableOpacity
                style={styles.continueButton}
                onPress={() => {
                  // For now, nothing happens as requested
                  console.log('Continue button pressed with language:', selectedLanguage);
                }}
              >
                <LinearGradient
                  colors={['#4A90E2', '#1A3C6E']}
                  style={styles.continueButtonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.continueButtonText}>Continue</Text>
                  <MaterialIcons name="arrow-forward" size={20} color="#FFFFFF" />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        )}
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1A3C6E',
    textAlign: 'center',
    fontFamily: 'System',
  },
  languageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  languageCard: {
    width: (width - 60) / 2,
    minHeight: 120,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#1A3C6E',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  languageCardSelected: {
    backgroundColor: '#F8FBFF',
    borderColor: '#4A90E2',
    shadowColor: '#4A90E2',
    shadowOpacity: 0.25,
    elevation: 12,
  },
  checkmarkContainer: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  speakerButton: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(26, 60, 110, 0.1)',
  },
  speakerButtonInner: {
    width: '100%',
    height: '100%',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  speakerButtonLoading: {
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
    opacity: 0.8,
  },
  languageContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    paddingHorizontal: 6,
  },
  languageName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1A3C6E',
    textAlign: 'center',
    marginBottom: 4,
    lineHeight: 22,
    minHeight: 22,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  languageNameSelected: {
    color: '#1A3C6E',
    fontWeight: '900',
  },
  languageCode: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 14,
    minHeight: 14,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  languageCodeSelected: {
    color: '#4A90E2',
    fontWeight: '600',
  },
  continueButtonSafeArea: {
    backgroundColor: 'transparent',
  },
  continueButtonContainer: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(26, 60, 110, 0.1)',
  },
  continueButton: {
    borderRadius: 25,
    shadowColor: '#1A3C6E',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 10,
  },
  continueButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: 25,
  },
  continueButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginRight: 8,
    letterSpacing: 0.5,
  },
});

export default LanguageSelection;
