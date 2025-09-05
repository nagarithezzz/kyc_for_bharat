import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  Animated,
} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

interface OfflineModeProps {
  selectedLanguage: string;
  onRetry: () => void;
  onContinueOffline: () => void;
}

const OfflineMode: React.FC<OfflineModeProps> = ({ 
  selectedLanguage, 
  onRetry,
  onContinueOffline 
}) => {
  const [isOnline, setIsOnline] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);
  
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Language-specific content
  const getLanguageContent = (lang: string) => {
    switch (lang) {
      case 'hi':
        return {
          title: 'कोई इंटरनेट नहीं',
          subtitle: 'चिंता न करें, हमने आपकी प्रगति सहेजी है।',
          message: 'हम स्वचालित रूप से पुनः प्रयास करेंगे जब आप ऑनलाइन होंगे।',
          retry: 'अभी पुनः प्रयास करें',
          continueOffline: 'ऑफ़लाइन जारी रखें',
          backOnline: 'आप अब ऑनलाइन हैं!',
          retrying: 'पुनः प्रयास कर रहे हैं...',
          offlineIcon: '🌐✖️',
          onlineIcon: '🌐✅'
        };
      case 'ta':
        return {
          title: 'இணையம் இல்லை',
          subtitle: 'கவலைப்பட வேண்டாம், உங்கள் முன்னேற்றத்தை சேமித்துள்ளோம்.',
          message: 'நீங்கள் ஆன்லைனில் இருக்கும்போது தானாக மீண்டும் முயற்சி செய்வோம்.',
          retry: 'இப்போது மீண்டும் முயற்சி செய்யுங்கள்',
          continueOffline: 'ஆஃப்லைனில் தொடரவும்',
          backOnline: 'நீங்கள் இப்போது ஆன்லைனில் இருக்கிறீர்கள்!',
          retrying: 'மீண்டும் முயற்சி செய்கிறோம்...',
          offlineIcon: '🌐✖️',
          onlineIcon: '🌐✅'
        };
      case 'te':
        return {
          title: 'ఇంటర్నెట్ లేదు',
          subtitle: 'చింతించకండి, మేము మీ పురోగతిని సేవ్ చేసాము.',
          message: 'మీరు ఆన్‌లైన్‌లో ఉన్నప్పుడు మేము స్వయంచాలకంగా మళ్లీ ప్రయత్నిస్తాము.',
          retry: 'ఇప్పుడు మళ్లీ ప్రయత్నించండి',
          continueOffline: 'ఆఫ్‌లైన్‌లో కొనసాగించండి',
          backOnline: 'మీరు ఇప్పుడు ఆన్‌లైన్‌లో ఉన్నారు!',
          retrying: 'మళ్లీ ప్రయత్నిస్తున్నాము...',
          offlineIcon: '🌐✖️',
          onlineIcon: '🌐✅'
        };
      case 'bn':
        return {
          title: 'ইন্টারনেট নেই',
          subtitle: 'চিন্তা করবেন না, আমরা আপনার অগ্রগতি সংরক্ষণ করেছি।',
          message: 'আপনি অনলাইনে থাকলে আমরা স্বয়ংক্রিয়ভাবে পুনরায় চেষ্টা করব।',
          retry: 'এখনই পুনরায় চেষ্টা করুন',
          continueOffline: 'অফলাইনে চালিয়ে যান',
          backOnline: 'আপনি এখন অনলাইনে আছেন!',
          retrying: 'পুনরায় চেষ্টা করা হচ্ছে...',
          offlineIcon: '🌐✖️',
          onlineIcon: '🌐✅'
        };
      case 'gu':
        return {
          title: 'ઇન્ટરનેટ નથી',
          subtitle: 'ચિંતા કરશો નહીં, અમે તમારી પ્રગતિ સેવ કરી છે.',
          message: 'જ્યારે તમે ઓનલાઇન હશો ત્યારે અમે આપમેળે ફરીથી પ્રયાસ કરીશું.',
          retry: 'હમણાં ફરીથી પ્રયાસ કરો',
          continueOffline: 'ઓફલાઇન ચાલુ રાખો',
          backOnline: 'તમે હવે ઓનલાઇન છો!',
          retrying: 'ફરીથી પ્રયાસ કરી રહ્યા છીએ...',
          offlineIcon: '🌐✖️',
          onlineIcon: '🌐✅'
        };
      case 'mr':
        return {
          title: 'इंटरनेट नाही',
          subtitle: 'काळजी करू नका, आम्ही तुमची प्रगती सेव्ह केली आहे.',
          message: 'जेव्हा तुम्ही ऑनलाइन असाल तेव्हा आम्ही आपोआप पुन्हा प्रयत्न करू.',
          retry: 'आता पुन्हा प्रयत्न करा',
          continueOffline: 'ऑफलाइन सुरू ठेवा',
          backOnline: 'तुम्ही आता ऑनलाइन आहात!',
          retrying: 'पुन्हा प्रयत्न करत आहोत...',
          offlineIcon: '🌐✖️',
          onlineIcon: '🌐✅'
        };
      case 'pa':
        return {
          title: 'ਇੰਟਰਨੈੱਟ ਨਹੀਂ',
          subtitle: 'ਚਿੰਤਾ ਨਾ ਕਰੋ, ਅਸੀਂ ਤੁਹਾਡੀ ਤਰੱਕੀ ਸੇਵ ਕੀਤੀ ਹੈ।',
          message: 'ਜਦੋਂ ਤੁਸੀਂ ਔਨਲਾਈਨ ਹੋਵੋਗੇ ਤਾਂ ਅਸੀਂ ਆਪਣੇ ਆਪ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰਾਂਗੇ।',
          retry: 'ਹੁਣੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ',
          continueOffline: 'ਔਫਲਾਈਨ ਜਾਰੀ ਰੱਖੋ',
          backOnline: 'ਤੁਸੀਂ ਹੁਣ ਔਨਲਾਈਨ ਹੋ!',
          retrying: 'ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰ ਰਹੇ ਹਾਂ...',
          offlineIcon: '🌐✖️',
          onlineIcon: '🌐✅'
        };
      case 'or':
        return {
          title: 'ଇଣ୍ଟରନେଟ୍ ନାହିଁ',
          subtitle: 'ଚିନ୍ତା କରନ୍ତୁ ନାହିଁ, ଆମେ ଆପଣଙ୍କର ଅଗ୍ରଗତି ସେଭ୍ କରିଛୁ।',
          message: 'ଯେତେବେଳେ ଆପଣ ଅନଲାଇନ୍ ରହିବେ ସେତେବେଳେ ଆମେ ସ୍ୱୟଂଚାଳିତ ଭାବରେ ପୁନର୍ବାର ଚେଷ୍ଟା କରିବୁ।',
          retry: 'ଏବେ ପୁନର୍ବାର ଚେଷ୍ଟା କରନ୍ତୁ',
          continueOffline: 'ଅଫଲାଇନ୍ ଜାରି ରଖନ୍ତୁ',
          backOnline: 'ଆପଣ ଏବେ ଅନଲାଇନ୍ ଅଛନ୍ତି!',
          retrying: 'ପୁନର୍ବାର ଚେଷ୍ଟା କରୁଛୁ...',
          offlineIcon: '🌐✖️',
          onlineIcon: '🌐✅'
        };
      case 'as':
        return {
          title: 'ইণ্টাৰনেট নাই',
          subtitle: 'চিন্তা নকৰিব, আমি আপোনাৰ অগ্ৰগতি সেভ কৰিছো।',
          message: 'আপুনি অনলাইনত থকাৰ সময়ত আমি স্বয়ংক্ৰিয়ভাৱে পুনৰ চেষ্টা কৰিম।',
          retry: 'এতিয়াই পুনৰ চেষ্টা কৰক',
          continueOffline: 'অফলাইনত চলাই ৰাখক',
          backOnline: 'আপুনি এতিয়া অনলাইনত আছেন!',
          retrying: 'পুনৰ চেষ্টা কৰি আছো...',
          offlineIcon: '🌐✖️',
          onlineIcon: '🌐✅'
        };
      case 'kn':
        return {
          title: 'ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ',
          subtitle: 'ಚಿಂತಿಸಬೇಡಿ, ನಾವು ನಿಮ್ಮ ಪ್ರಗತಿಯನ್ನು ಸೇವ್ ಮಾಡಿದ್ದೇವೆ.',
          message: 'ನೀವು ಆನ್‌ಲೈನ್‌ನಲ್ಲಿರುವಾಗ ನಾವು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸುತ್ತೇವೆ.',
          retry: 'ಈಗ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
          continueOffline: 'ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಮುಂದುವರಿಸಿ',
          backOnline: 'ನೀವು ಈಗ ಆನ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದೀರಿ!',
          retrying: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸುತ್ತಿದ್ದೇವೆ...',
          offlineIcon: '🌐✖️',
          onlineIcon: '🌐✅'
        };
      case 'ml':
        return {
          title: 'ഇന്റർനെറ്റ് ഇല്ല',
          subtitle: 'വിഷമിക്കേണ്ട, ഞങ്ങൾ നിങ്ങളുടെ പുരോഗതി സേവ് ചെയ്തു.',
          message: 'നിങ്ങൾ ഓൺലൈനിൽ ആയിരിക്കുമ്പോൾ ഞങ്ങൾ സ്വയം പുനരാരംഭിക്കും.',
          retry: 'ഇപ്പോൾ വീണ്ടും ശ്രമിക്കുക',
          continueOffline: 'ഓഫ്‌ലൈനിൽ തുടരുക',
          backOnline: 'നിങ്ങൾ ഇപ്പോൾ ഓൺലൈനിൽ ആണ്!',
          retrying: 'വീണ്ടും ശ്രമിക്കുന്നു...',
          offlineIcon: '🌐✖️',
          onlineIcon: '🌐✅'
        };
      default: // English
        return {
          title: 'No Internet',
          subtitle: 'Don\'t worry, we saved your progress.',
          message: 'We\'ll retry automatically once you\'re online.',
          retry: 'Retry Now',
          continueOffline: 'Continue Offline',
          backOnline: 'You\'re back online!',
          retrying: 'Retrying...',
          offlineIcon: '🌐✖️',
          onlineIcon: '🌐✅'
        };
    }
  };

  const content = getLanguageContent(selectedLanguage);

  useEffect(() => {
    // Start animations
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();

    // Start pulse animation
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();

    // Monitor network status
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected ?? false);
      if (state.isConnected && !isOnline) {
        // Just came back online
        setTimeout(() => {
          onRetry();
        }, 2000);
      }
    });

    return () => {
      pulseAnimation.stop();
      unsubscribe();
    };
  }, []);

  const handleRetry = async () => {
    setIsRetrying(true);
    setRetryCount(prev => prev + 1);
    
    // Simulate retry attempt
    setTimeout(() => {
      setIsRetrying(false);
      if (isOnline) {
        onRetry();
      }
    }, 2000);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient
        colors={['#E6F2FF', '#D1E7FF', '#FFFFFF']}
        style={styles.container}
      >
        {/* Offline Indicator */}
        <View style={styles.offlineIndicator}>
          <Text style={styles.offlineIcon}>
            {isOnline ? content.onlineIcon : content.offlineIcon}
          </Text>
        </View>

        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          {/* Main Icon */}
          <Animated.View 
            style={[
              styles.iconContainer,
              { transform: [{ scale: pulseAnim }] }
            ]}
          >
            <MaterialIcons 
              name={isOnline ? "wifi" : "wifi-off"} 
              size={80} 
              color={isOnline ? "#4CAF50" : "#FF6B35"} 
            />
          </Animated.View>

          {/* Status Text */}
          <View style={styles.textContainer}>
            <Text style={styles.title}>
              {isOnline ? content.backOnline : content.title}
            </Text>
            <Text style={styles.subtitle}>{content.subtitle}</Text>
            <Text style={styles.message}>{content.message}</Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={[
                styles.retryButton,
                isRetrying && styles.retryButtonDisabled
              ]} 
              onPress={handleRetry}
              disabled={isRetrying}
            >
              <MaterialIcons 
                name={isRetrying ? "hourglass-empty" : "refresh"} 
                size={24} 
                color="#FFFFFF" 
              />
              <Text style={styles.buttonText}>
                {isRetrying ? content.retrying : content.retry}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.continueButton} 
              onPress={onContinueOffline}
            >
              <MaterialIcons name="offline-bolt" size={24} color="#1A73E8" />
              <Text style={styles.continueButtonText}>{content.continueOffline}</Text>
            </TouchableOpacity>
          </View>

          {/* Retry Count */}
          {retryCount > 0 && (
            <Text style={styles.retryCount}>
              Retry attempts: {retryCount}
            </Text>
          )}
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
  offlineIndicator: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 2,
  },
  offlineIcon: {
    fontSize: 24,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  iconContainer: {
    marginBottom: 40,
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A73E8',
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#4CAF50',
    textAlign: 'center',
    marginBottom: 20,
  },
  message: {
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
  retryButton: {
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
  retryButtonDisabled: {
    backgroundColor: '#CCCCCC',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  continueButton: {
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
  continueButtonText: {
    color: '#1A73E8',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  retryCount: {
    fontSize: 14,
    color: '#999',
    marginTop: 20,
  },
});

export default OfflineMode;
