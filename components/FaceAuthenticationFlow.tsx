import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  Animated,
  Alert,
  Platform,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { CameraView, useCameraPermissions } from 'expo-camera';

const { width, height } = Dimensions.get('window');

interface FaceAuthenticationFlowProps {
  selectedLanguage: string;
  onBack: () => void;
  onSuccess: (faceData: any) => void;
  isVoiceGuidanceEnabled: boolean;
}

const FaceAuthenticationFlow: React.FC<FaceAuthenticationFlowProps> = ({ 
  selectedLanguage, 
  onBack, 
  onSuccess,
  isVoiceGuidanceEnabled
}) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [currentStep, setCurrentStep] = useState(0);
  const [isDetecting, setIsDetecting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [detectionProgress, setDetectionProgress] = useState(0);
  
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const borderAnim = useRef(new Animated.Value(0)).current;
  const cameraRef = useRef<any>(null);

  const steps = [
    { action: 'blink', instruction: 'blink twice', icon: 'visibility' },
    { action: 'turnLeft', instruction: 'turn your head left', icon: 'keyboard-arrow-left' },
    { action: 'turnRight', instruction: 'turn your head right', icon: 'keyboard-arrow-right' },
    { action: 'smile', instruction: 'smile', icon: 'mood' },
  ];

  // Language-specific content
  const getLanguageContent = (lang: string) => {
    switch (lang) {
      case 'hi':
        return {
          title: 'चेहरा सत्यापन',
          instruction: 'कृपया दो बार पलक झपकाएं',
          turnLeft: 'अपना सिर बाईं ओर मोड़ें',
          turnRight: 'अपना सिर दाईं ओर मोड़ें',
          smile: 'मुस्कुराएं',
          detecting: 'पता लगाया जा रहा है...',
          success: 'सफल!',
          trustSignal: 'यह सिर्फ पुष्टि के लिए है कि यह आप हैं। डेटा सुरक्षित है।',
          back: 'वापस',
          next: 'अगला',
          complete: 'पूरा',
          voiceInstruction: 'चेहरा सत्यापन शुरू करें। कृपया निर्देशों का पालन करें।'
        };
      case 'ta':
        return {
          title: 'முக சரிபார்ப்பு',
          instruction: 'தயவுசெய்து இரண்டு முறை கண் சிமிட்டுங்கள்',
          turnLeft: 'உங்கள் தலையை இடதுபுறம் திருப்புங்கள்',
          turnRight: 'உங்கள் தலையை வலதுபுறம் திருப்புங்கள்',
          smile: 'புன்னகையுங்கள்',
          detecting: 'கண்டறியப்படுகிறது...',
          success: 'வெற்றி!',
          trustSignal: 'இது நீங்கள் என்பதை உறுதிப்படுத்த மட்டுமே. தரவு பாதுகாப்பானது.',
          back: 'திரும்பு',
          next: 'அடுத்து',
          complete: 'முடிந்தது',
          voiceInstruction: 'முக சரிபார்ப்பு தொடங்குங்கள். தயவுசெய்து வழிமுறைகளைப் பின்பற்றுங்கள்.'
        };
      case 'te':
        return {
          title: 'ముఖ ధృవీకరణ',
          instruction: 'దయచేసి రెండు సార్లు కళ్ళు మిటకరించండి',
          turnLeft: 'మీ తలను ఎడమవైపు తిప్పండి',
          turnRight: 'మీ తలను కుడివైపు తిప్పండి',
          smile: 'నవ్వండి',
          detecting: 'గుర్తించబడుతోంది...',
          success: 'విజయం!',
          trustSignal: 'ఇది మీరు అని నిర్ధారించడానికి మాత్రమే. డేటా సురక్షితం.',
          back: 'వెనుకకు',
          next: 'తదుపరి',
          complete: 'పూర్తి',
          voiceInstruction: 'ముఖ ధృవీకరణ ప్రారంభించండి. దయచేసి సూచనలను అనుసరించండి.'
        };
      case 'bn':
        return {
          title: 'মুখ যাচাই',
          instruction: 'দয়া করে দুবার চোখের পাতা ফেলুন',
          turnLeft: 'আপনার মাথা বাম দিকে ঘুরান',
          turnRight: 'আপনার মাথা ডান দিকে ঘুরান',
          smile: 'হাসুন',
          detecting: 'শনাক্ত করা হচ্ছে...',
          success: 'সফল!',
          trustSignal: 'এটি শুধুমাত্র নিশ্চিত করার জন্য যে এটি আপনি। ডেটা নিরাপদ।',
          back: 'ফিরে যান',
          next: 'পরবর্তী',
          complete: 'সম্পূর্ণ',
          voiceInstruction: 'মুখ যাচাই শুরু করুন। দয়া করে নির্দেশাবলী অনুসরণ করুন।'
        };
      case 'gu':
        return {
          title: 'ચહેરો ચકાસણી',
          instruction: 'કૃપા કરીને બે વાર આંખ ઝપકાવો',
          turnLeft: 'તમારું માથું ડાબી બાજુ ફેરવો',
          turnRight: 'તમારું માથું જમણી બાજુ ફેરવો',
          smile: 'હસો',
          detecting: 'શોધાઈ રહ્યું છે...',
          success: 'સફળ!',
          trustSignal: 'આ ફક્ત ખાતરી કરવા માટે છે કે તે તમે છો. ડેટા સુરક્ષિત છે.',
          back: 'પાછળ',
          next: 'આગળ',
          complete: 'પૂર્ણ',
          voiceInstruction: 'ચહેરો ચકાસણી શરૂ કરો. કૃપા કરીને સૂચનાઓનું પાલન કરો.'
        };
      case 'mr':
        return {
          title: 'चेहरा तपासणी',
          instruction: 'कृपया दोनदा डोळे मिटकावा',
          turnLeft: 'तुमचे डोके डावीकडे फिरवा',
          turnRight: 'तुमचे डोके उजवीकडे फिरवा',
          smile: 'हसा',
          detecting: 'शोधले जात आहे...',
          success: 'यशस्वी!',
          trustSignal: 'हे फक्त तुम्ही आहात याची खात्री करण्यासाठी आहे. डेटा सुरक्षित आहे.',
          back: 'मागे',
          next: 'पुढे',
          complete: 'पूर्ण',
          voiceInstruction: 'चेहरा तपासणी सुरू करा. कृपया सूचनांचे पालन करा.'
        };
      case 'pa':
        return {
          title: 'ਚਿਹਰਾ ਜਾਂਚ',
          instruction: 'ਕਿਰਪਾ ਕਰਕੇ ਦੋ ਵਾਰ ਅੱਖਾਂ ਝਪਕਾਓ',
          turnLeft: 'ਆਪਣਾ ਸਿਰ ਖੱਬੇ ਪਾਸੇ ਮੋੜੋ',
          turnRight: 'ਆਪਣਾ ਸਿਰ ਸੱਜੇ ਪਾਸੇ ਮੋੜੋ',
          smile: 'ਮੁਸਕਰਾਓ',
          detecting: 'ਪਤਾ ਲਗਾਇਆ ਜਾ ਰਿਹਾ ਹੈ...',
          success: 'ਸਫਲ!',
          trustSignal: 'ਇਹ ਸਿਰਫ਼ ਇਹ ਪੁਸ਼ਟੀ ਕਰਨ ਲਈ ਹੈ ਕਿ ਇਹ ਤੁਸੀਂ ਹੋ। ਡੇਟਾ ਸੁਰੱਖਿਤ ਹੈ।',
          back: 'ਵਾਪਸ',
          next: 'ਅਗਲਾ',
          complete: 'ਪੂਰਾ',
          voiceInstruction: 'ਚਿਹਰਾ ਜਾਂਚ ਸ਼ੁਰੂ ਕਰੋ। ਕਿਰਪਾ ਕਰਕੇ ਨਿਰਦੇਸ਼ਾਂ ਦਾ ਪਾਲਣ ਕਰੋ।'
        };
      case 'or':
        return {
          title: 'ମୁଖ ଯାଞ୍ଚ',
          instruction: 'ଦୟାକରି ଦୁଇଥର ଆଖି ଝପକାନ୍ତୁ',
          turnLeft: 'ଆପଣଙ୍କର ମୁଣ୍ଡକୁ ବାମକୁ ବୁଲାନ୍ତୁ',
          turnRight: 'ଆପଣଙ୍କର ମୁଣ୍ଡକୁ ଡାହାଣକୁ ବୁଲାନ୍ତୁ',
          smile: 'ହସନ୍ତୁ',
          detecting: 'ଖୋଜାଯାଉଛି...',
          success: 'ସଫଳ!',
          trustSignal: 'ଏହା କେବଳ ନିଶ୍ଚିତ କରିବା ପାଇଁ ଯେ ଏହା ଆପଣ। ଡାଟା ସୁରକ୍ଷିତ।',
          back: 'ପଛକୁ',
          next: 'ପରବର୍ତ୍ତୀ',
          complete: 'ସମ୍ପୂର୍ଣ୍ଣ',
          voiceInstruction: 'ମୁଖ ଯାଞ୍ଚ ଆରମ୍ଭ କରନ୍ତୁ। ଦୟାକରି ନିର୍ଦ୍ଦେଶାବଳୀ ଅନୁସରଣ କରନ୍ତୁ।'
        };
      case 'as':
        return {
          title: 'মুখ যাচাই',
          instruction: 'অনুগ্ৰহ কৰি দুবাৰ চকুৰ পতা ফেলক',
          turnLeft: 'আপোনাৰ মূৰ বাওঁফালে ঘূৰাওক',
          turnRight: 'আপোনাৰ মূৰ সোঁফালে ঘূৰাওক',
          smile: 'হাঁহক',
          detecting: 'শনাক্ত কৰা হৈছে...',
          success: 'সফল!',
          trustSignal: 'এইটো কেৱল নিশ্চিত কৰিবলৈ যে এইটো আপুনি। ডেটা নিৰাপদ।',
          back: 'পিছলৈ',
          next: 'পৰৱৰ্তী',
          complete: 'সম্পূৰ্ণ',
          voiceInstruction: 'মুখ যাচাই আৰম্ভ কৰক। অনুগ্ৰহ কৰি নিৰ্দেশাবলী অনুসৰণ কৰক।'
        };
      case 'kn':
        return {
          title: 'ಮುಖ ಪರಿಶೀಲನೆ',
          instruction: 'ದಯವಿಟ್ಟು ಎರಡು ಬಾರಿ ಕಣ್ಣು ಮಿಟಕಿಸಿ',
          turnLeft: 'ನಿಮ್ಮ ತಲೆಯನ್ನು ಎಡಕ್ಕೆ ತಿರುಗಿಸಿ',
          turnRight: 'ನಿಮ್ಮ ತಲೆಯನ್ನು ಬಲಕ್ಕೆ ತಿರುಗಿಸಿ',
          smile: 'ನಗಿಸಿ',
          detecting: 'ಗುರುತಿಸಲಾಗುತ್ತಿದೆ...',
          success: 'ಯಶಸ್ವಿ!',
          trustSignal: 'ಇದು ನೀವು ಎಂದು ಖಚಿತಪಡಿಸಲು ಮಾತ್ರ. ಡೇಟಾ ಸುರಕ್ಷಿತ.',
          back: 'ಹಿಂದಕ್ಕೆ',
          next: 'ಮುಂದೆ',
          complete: 'ಪೂರ್ಣ',
          voiceInstruction: 'ಮುಖ ಪರಿಶೀಲನೆ ಪ್ರಾರಂಭಿಸಿ. ದಯವಿಟ್ಟು ಸೂಚನೆಗಳನ್ನು ಅನುಸರಿಸಿ.'
        };
      case 'ml':
        return {
          title: 'മുഖ പരിശോധന',
          instruction: 'ദയവായി രണ്ട് തവണ കണ്ണ് കൊണ്ട് കണ്ണടയ്ക്കുക',
          turnLeft: 'നിങ്ങളുടെ തല ഇടതുവശത്തേക്ക് തിരിക്കുക',
          turnRight: 'നിങ്ങളുടെ തല വലതുവശത്തേക്ക് തിരിക്കുക',
          smile: 'പുഞ്ചിരിക്കുക',
          detecting: 'കണ്ടെത്തുന്നു...',
          success: 'വിജയം!',
          trustSignal: 'ഇത് നിങ്ങളാണെന്ന് ഉറപ്പാക്കാൻ മാത്രമാണ്. ഡാറ്റ സുരക്ഷിതമാണ്.',
          back: 'തിരികെ',
          next: 'അടുത്തത്',
          complete: 'പൂർണ്ണം',
          voiceInstruction: 'മുഖ പരിശോധന ആരംഭിക്കുക. ദയവായി നിർദ്ദേശങ്ങൾ പാലിക്കുക.'
        };
      default: // English
        return {
          title: 'Face Authentication',
          instruction: 'Please blink twice',
          turnLeft: 'Turn your head left',
          turnRight: 'Turn your head right',
          smile: 'Smile',
          detecting: 'Detecting...',
          success: 'Success!',
          trustSignal: 'This is just to confirm it\'s you. Data is safe.',
          back: 'Back',
          next: 'Next',
          complete: 'Complete',
          voiceInstruction: 'Start face authentication. Please follow the instructions.'
        };
    }
  };

  const content = getLanguageContent(selectedLanguage);

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
    speakInstruction();
  }, []);

  // Stop audio immediately when voice guidance is disabled
  useEffect(() => {
    if (!isVoiceGuidanceEnabled) {
      Speech.stop();
    }
  }, [isVoiceGuidanceEnabled]);

  useEffect(() => {
    if (currentStep < steps.length) {
      speakCurrentInstruction();
    }
  }, [currentStep]);

  const speakInstruction = async () => {
    if (!isVoiceGuidanceEnabled) {
      return; // Don't provide voice guidance if toggle is disabled
    }

    try {
      await Speech.speak(content.voiceInstruction, {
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

  const speakCurrentInstruction = async () => {
    if (!isVoiceGuidanceEnabled) {
      return; // Don't provide voice guidance if toggle is disabled
    }

    const step = steps[currentStep];
    let instruction = '';
    
    switch (step.action) {
      case 'blink':
        instruction = content.instruction;
        break;
      case 'turnLeft':
        instruction = content.turnLeft;
        break;
      case 'turnRight':
        instruction = content.turnRight;
        break;
      case 'smile':
        instruction = content.smile;
        break;
    }

    try {
      await Speech.speak(instruction, {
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

  const handleActionDetected = () => {
    setIsDetecting(true);
    
    // Animate green border
    Animated.sequence([
      Animated.timing(borderAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: false,
      }),
      Animated.timing(borderAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: false,
      }),
    ]).start();

    // Simulate detection
    setTimeout(() => {
      setIsDetecting(false);
      setDetectionProgress(prev => prev + 25);
      
      if (currentStep < steps.length - 1) {
        setCurrentStep(prev => prev + 1);
      } else {
        setIsCompleted(true);
        onSuccess({
          type: 'face',
          stepsCompleted: steps.length,
          confidence: 95
        });
      }
    }, 2000);
  };

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.95, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();
  };

  if (!permission) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.loadingText}>Requesting camera permission...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.errorText}>Camera permission denied</Text>
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <Text style={styles.backButtonText}>{content.back}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient
        colors={['#E6F2FF', '#D1E7FF', '#FFFFFF']}
        style={styles.container}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 4 : 4 }]}>
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <MaterialIcons name="arrow-back" size={24} color="#1A73E8" />
          </TouchableOpacity>
          <Text style={styles.title}>{content.title}</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Progress Indicator */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${detectionProgress}%` }
              ]} 
            />
          </View>
          <Text style={styles.progressText}>
            {currentStep + 1} / {steps.length} - {content.detecting}
          </Text>
        </View>

        {/* Camera View */}
        <View style={styles.cameraContainer}>
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing="front"
          />
          <View style={styles.cameraOverlay}>
            <Animated.View 
              style={[
                styles.faceFrame,
                {
                  borderColor: borderAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['#00FF00', '#4CAF50'],
                  }),
                }
              ]}
            >
              <View style={styles.faceFrameInner} />
            </Animated.View>
            
            <View style={styles.instructionContainer}>
              <MaterialIcons 
                name={steps[currentStep]?.icon || 'face'} 
                size={60} 
                color="#FFFFFF" 
              />
              <Text style={styles.instructionText}>
                {currentStep < steps.length ? 
                  (currentStep === 0 ? content.instruction :
                   currentStep === 1 ? content.turnLeft :
                   currentStep === 2 ? content.turnRight : content.smile) :
                  content.success
                }
              </Text>
            </View>
          </View>
        </View>

        {/* Trust Signal */}
        <View style={styles.trustContainer}>
          <MaterialIcons name="security" size={20} color="#4CAF50" />
          <Text style={styles.trustText}>{content.trustSignal}</Text>
        </View>

        {/* Action Button */}
        <SafeAreaView style={styles.actionContainer} edges={['bottom']}>
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <TouchableOpacity
              style={[
                styles.actionButton,
                isDetecting && styles.actionButtonDisabled
              ]}
              onPress={handleActionDetected}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              disabled={isDetecting || isCompleted}
            >
              <MaterialIcons 
                name={isDetecting ? "hourglass-empty" : 
                      isCompleted ? "check" : "touch-app"} 
                size={32} 
                color="#FFFFFF" 
              />
              <Text style={styles.actionButtonText}>
                {isDetecting ? content.detecting :
                 isCompleted ? content.complete :
                 currentStep < steps.length ? content.next : content.complete}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </SafeAreaView>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A73E8',
  },
  placeholder: {
    width: 40,
  },
  progressContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
  },
  progressText: {
    textAlign: 'center',
    marginTop: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#1A73E8',
  },
  cameraContainer: {
    flex: 1,
    marginHorizontal: 20,
    borderRadius: 20,
    overflow: 'hidden',
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  faceFrame: {
    width: 250,
    height: 250,
    borderRadius: 125,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  faceFrameInner: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  instructionContainer: {
    position: 'absolute',
    bottom: 50,
    alignItems: 'center',
  },
  instructionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 16,
    paddingHorizontal: 20,
  },
  trustContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    marginHorizontal: 20,
    borderRadius: 12,
  },
  trustText: {
    fontSize: 14,
    color: '#4CAF50',
    marginLeft: 8,
    flex: 1,
  },
  actionContainer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingBottom: 30,
  },
  actionButton: {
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
  actionButtonDisabled: {
    backgroundColor: '#CCCCCC',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  loadingText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    marginTop: 50,
  },
  errorText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#FF6B35',
    marginTop: 50,
  },
});

export default FaceAuthenticationFlow;
