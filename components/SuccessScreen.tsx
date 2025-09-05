import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';

const { width, height } = Dimensions.get('window');

interface SuccessScreenProps {
  selectedLanguage: string;
  onReturnToApp: () => void;
  isVoiceGuidanceEnabled: boolean;
}

const SuccessScreen: React.FC<SuccessScreenProps> = ({ 
  selectedLanguage, 
  onReturnToApp,
  isVoiceGuidanceEnabled
}) => {
  const [showConfetti, setShowConfetti] = useState(false);
  
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const confettiAnim = useRef(new Animated.Value(0)).current;
  const checkmarkAnim = useRef(new Animated.Value(0)).current;

  // Language-specific content
  const getLanguageContent = (lang: string) => {
    switch (lang) {
      case 'hi':
        return {
          title: 'आपकी KYC पूरी हो गई!',
          subtitle: 'बधाई हो! आपका सत्यापन सफलतापूर्वक पूरा हो गया है।',
          downloadPDF: 'PDF डाउनलोड करें',
          returnToApp: 'पार्टनर ऐप पर वापस जाएं',
          successMessage: 'आपका KYC सत्यापन सफलतापूर्वक पूरा हो गया है।',
          voiceSuccess: 'बधाई हो! आपकी KYC सफलतापूर्वक पूरी हो गई है।'
        };
      case 'ta':
        return {
          title: 'உங்கள் KYC முடிந்தது!',
          subtitle: 'வாழ்த்துக்கள்! உங்கள் சரிபார்ப்பு வெற்றிகரமாக முடிந்தது.',
          downloadPDF: 'PDF பதிவிறக்கவும்',
          returnToApp: 'பார்ட்னர் ஆப்-க்கு திரும்பவும்',
          successMessage: 'உங்கள் KYC சரிபார்ப்பு வெற்றிகரமாக முடிந்தது.',
          voiceSuccess: 'வாழ்த்துக்கள்! உங்கள் KYC வெற்றிகரமாக முடிந்தது.'
        };
      case 'te':
        return {
          title: 'మీ KYC పూర్తయింది!',
          subtitle: 'అభినందనలు! మీ ధృవీకరణ విజయవంతంగా పూర్తయింది.',
          downloadPDF: 'PDF డౌన్‌లోడ్ చేయండి',
          returnToApp: 'పార్ట్నర్ యాప్‌కు తిరిగి వెళ్లండి',
          successMessage: 'మీ KYC ధృవీకరణ విజయవంతంగా పూర్తయింది.',
          voiceSuccess: 'అభినందనలు! మీ KYC విజయవంతంగా పూర్తయింది.'
        };
      case 'bn':
        return {
          title: 'আপনার KYC সম্পূর্ণ!',
          subtitle: 'অভিনন্দন! আপনার যাচাই সফলভাবে সম্পূর্ণ হয়েছে।',
          downloadPDF: 'PDF ডাউনলোড করুন',
          returnToApp: 'পার্টনার অ্যাপে ফিরে যান',
          successMessage: 'আপনার KYC যাচাই সফলভাবে সম্পূর্ণ হয়েছে।',
          voiceSuccess: 'অভিনন্দন! আপনার KYC সফলভাবে সম্পূর্ণ হয়েছে।'
        };
      case 'gu':
        return {
          title: 'તમારી KYC પૂર્ણ!',
          subtitle: 'અભિનંદન! તમારી ચકાસણી સફળતાપૂર્વક પૂર્ણ થઈ છે.',
          downloadPDF: 'PDF ડાઉનલોડ કરો',
          returnToApp: 'પાર્ટનર એપ પર પાછા જાઓ',
          successMessage: 'તમારી KYC ચકાસણી સફળતાપૂર્વક પૂર્ણ થઈ છે.',
          voiceSuccess: 'અભિનંદન! તમારી KYC સફળતાપૂર્વક પૂર્ણ થઈ છે.'
        };
      case 'mr':
        return {
          title: 'तुमची KYC पूर्ण!',
          subtitle: 'अभिनंदन! तुमची पडताळणी यशस्वीरित्या पूर्ण झाली आहे.',
          downloadPDF: 'PDF डाउनलोड करा',
          returnToApp: 'पार्टनर अॅपवर परत जा',
          successMessage: 'तुमची KYC पडताळणी यशस्वीरित्या पूर्ण झाली आहे.',
          voiceSuccess: 'अभिनंदन! तुमची KYC यशस्वीरित्या पूर्ण झाली आहे.'
        };
      case 'pa':
        return {
          title: 'ਤੁਹਾਡੀ KYC ਪੂਰੀ!',
          subtitle: 'ਵਧਾਈਆਂ! ਤੁਹਾਡੀ ਜਾਂਚ ਸਫਲਤਾਪੂਰਵਕ ਪੂਰੀ ਹੋ ਗਈ ਹੈ।',
          downloadPDF: 'PDF ਡਾਉਨਲੋਡ ਕਰੋ',
          returnToApp: 'ਪਾਰਟਨਰ ਐਪ ਵਿੱਚ ਵਾਪਸ ਜਾਓ',
          successMessage: 'ਤੁਹਾਡੀ KYC ਜਾਂਚ ਸਫਲਤਾਪੂਰਵਕ ਪੂਰੀ ਹੋ ਗਈ ਹੈ।',
          voiceSuccess: 'ਵਧਾਈਆਂ! ਤੁਹਾਡੀ KYC ਸਫਲਤਾਪੂਰਵਕ ਪੂਰੀ ਹੋ ਗਈ ਹੈ।'
        };
      case 'or':
        return {
          title: 'ଆପଣଙ୍କର KYC ସମ୍ପୂର୍ଣ୍ଣ!',
          subtitle: 'ଅଭିନନ୍ଦନ! ଆପଣଙ୍କର ଯାଞ୍ଚ ସଫଳତାପୂର୍ବକ ସମ୍ପୂର୍ଣ୍ଣ ହୋଇଛି।',
          downloadPDF: 'PDF ଡାଉନଲୋଡ୍ କରନ୍ତୁ',
          returnToApp: 'ପାର୍ଟନର୍ ଆପ୍ କୁ ଫେରିଯାନ୍ତୁ',
          successMessage: 'ଆପଣଙ୍କର KYC ଯାଞ୍ଚ ସଫଳତାପୂର୍ବକ ସମ୍ପୂର୍ଣ୍ଣ ହୋଇଛି।',
          voiceSuccess: 'ଅଭିନନ୍ଦନ! ଆପଣଙ୍କର KYC ସଫଳତାପୂର୍ବକ ସମ୍ପୂର୍ଣ୍ଣ ହୋଇଛି।'
        };
      case 'as':
        return {
          title: 'আপোনাৰ KYC সম্পূৰ্ণ!',
          subtitle: 'অভিনন্দন! আপোনাৰ যাচাই সফলভাৱে সম্পূৰ্ণ হৈছে।',
          downloadPDF: 'PDF ডাউনলোড কৰক',
          returnToApp: 'পাৰ্টনাৰ এপলৈ উভতি যাওক',
          successMessage: 'আপোনাৰ KYC যাচাই সফলভাৱে সম্পূৰ্ণ হৈছে।',
          voiceSuccess: 'অভিনন্দন! আপোনাৰ KYC সফলভাৱে সম্পূৰ্ণ হৈছে।'
        };
      case 'kn':
        return {
          title: 'ನಿಮ್ಮ KYC ಪೂರ್ಣಗೊಂಡಿದೆ!',
          subtitle: 'ಅಭಿನಂದನೆಗಳು! ನಿಮ್ಮ ಪರಿಶೀಲನೆ ಯಶಸ್ವಿಯಾಗಿ ಪೂರ್ಣಗೊಂಡಿದೆ.',
          downloadPDF: 'PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
          returnToApp: 'ಪಾರ್ಟನರ್ ಆಪ್‌ಗೆ ಹಿಂತಿರುಗಿ',
          successMessage: 'ನಿಮ್ಮ KYC ಪರಿಶೀಲನೆ ಯಶಸ್ವಿಯಾಗಿ ಪೂರ್ಣಗೊಂಡಿದೆ.',
          voiceSuccess: 'ಅಭಿನಂದನೆಗಳು! ನಿಮ್ಮ KYC ಯಶಸ್ವಿಯಾಗಿ ಪೂರ್ಣಗೊಂಡಿದೆ.'
        };
      case 'ml':
        return {
          title: 'നിങ്ങളുടെ KYC പൂർണ്ണമായി!',
          subtitle: 'അഭിനന്ദനങ്ങൾ! നിങ്ങളുടെ പരിശോധന വിജയകരമായി പൂർണ്ണമായി.',
          downloadPDF: 'PDF ഡൗൺലോഡ് ചെയ്യുക',
          returnToApp: 'പാർട്ട്നർ ആപ്പിലേക്ക് തിരികെ പോകുക',
          successMessage: 'നിങ്ങളുടെ KYC പരിശോധന വിജയകരമായി പൂർണ്ണമായി.',
          voiceSuccess: 'അഭിനന്ദനങ്ങൾ! നിങ്ങളുടെ KYC വിജയകരമായി പൂർണ്ണമായി.'
        };
      default: // English
        return {
          title: 'Your KYC is Complete!',
          subtitle: 'Congratulations! Your verification has been successfully completed.',
          downloadPDF: 'Download PDF',
          returnToApp: 'Return to Partner App',
          successMessage: 'Your KYC verification has been successfully completed.',
          voiceSuccess: 'Congratulations! Your KYC has been successfully completed.'
        };
    }
  };

  const content = getLanguageContent(selectedLanguage);

  useEffect(() => {
    // Start animations
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Start checkmark animation
    Animated.timing(checkmarkAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    // Start confetti after a delay
    setTimeout(() => {
      setShowConfetti(true);
      Animated.timing(confettiAnim, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      }).start();
    }, 1500);

    // Speak success message
    speakSuccessMessage();
  }, []);

  // Stop audio immediately when voice guidance is disabled
  useEffect(() => {
    if (!isVoiceGuidanceEnabled) {
      Speech.stop();
    }
  }, [isVoiceGuidanceEnabled]);

  const speakSuccessMessage = async () => {
    if (!isVoiceGuidanceEnabled) {
      return; // Don't provide voice guidance if toggle is disabled
    }

    try {
      await Speech.speak(content.voiceSuccess, {
        language: selectedLanguage === 'hi' ? 'hi-IN' : 
                 selectedLanguage === 'ta' ? 'ta-IN' :
                 selectedLanguage === 'te' ? 'te-IN' :
                 selectedLanguage === 'bn' ? 'bn-IN' :
                 selectedLanguage === 'gu' ? 'gu-IN' :
                 selectedLanguage === 'mr' ? 'mr-IN' :
                 selectedLanguage === 'pa' ? 'pa-IN' :
                 selectedLanguage === 'or' ? 'or-IN' :
                 selectedLanguage === 'as' ? 'as-IN' :
                 selectedLanguage === 'kn' ? 'kn-IN' :
                 selectedLanguage === 'ml' ? 'ml-IN' : 'en-IN',
        rate: 0.7,
        pitch: 1.0,
      });
    } catch (error) {
      console.log('Speech error:', error);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient
        colors={['#E6F2FF', '#D1E7FF', '#FFFFFF']}
        style={styles.container}
      >
        {/* Confetti Animation */}
        {showConfetti && (
          <View style={styles.confettiContainer}>
            {[...Array(20)].map((_, index) => (
              <Animated.View
                key={index}
                style={[
                  styles.confetti,
                  {
                    left: Math.random() * width,
                    top: -50,
                    backgroundColor: ['#FF6B35', '#4CAF50', '#1A73E8', '#FFC107'][Math.floor(Math.random() * 4)],
                    transform: [
                      {
                        translateY: confettiAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, height + 100],
                        }),
                      },
                      {
                        rotate: confettiAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0deg', '360deg'],
                        }),
                      },
                    ],
                  },
                ]}
              />
            ))}
          </View>
        )}

        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          {/* Success Icon */}
          <Animated.View 
            style={[
              styles.iconContainer,
              {
                transform: [
                  { scale: scaleAnim },
                  {
                    rotate: checkmarkAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0deg', '360deg'],
                    }),
                  },
                ],
              },
            ]}
          >
            <MaterialIcons name="check-circle" size={120} color="#4CAF50" />
          </Animated.View>

          {/* Success Text */}
          <View style={styles.textContainer}>
            <Text style={styles.title}>{content.title}</Text>
            <Text style={styles.subtitle}>{content.subtitle}</Text>
            <Text style={styles.successMessage}>{content.successMessage}</Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.returnButton} onPress={onReturnToApp}>
              <MaterialIcons name="arrow-forward" size={24} color="#1A73E8" />
              <Text style={styles.returnButtonText}>{content.returnToApp}</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#E6F2FF',
  },
  container: {
    flex: 1,
  },
  confettiContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  confetti: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 2,
  },
  iconContainer: {
    marginBottom: 40,
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#4CAF50',
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A73E8',
    textAlign: 'center',
    marginBottom: 20,
  },
  successMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  buttonContainer: {
    width: '100%',
    gap: 16,
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1A73E8',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  returnButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#1A73E8',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 25,
  },
  returnButtonText: {
    color: '#1A73E8',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default SuccessScreen;
