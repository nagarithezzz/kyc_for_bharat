import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  Animated,
  Image,
  Alert,
  Platform,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { CameraView, useCameraPermissions } from 'expo-camera';

const { width, height } = Dimensions.get('window');

interface DocumentUploadFlowProps {
  selectedLanguage: string;
  onBack: () => void;
  onSuccess: (documentData: any) => void;
  isVoiceGuidanceEnabled: boolean;
}

const DocumentUploadFlow: React.FC<DocumentUploadFlowProps> = ({ 
  selectedLanguage, 
  onBack, 
  onSuccess,
  isVoiceGuidanceEnabled
}) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [isGood, setIsGood] = useState<boolean | null>(null);
  
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const cameraRef = useRef<any>(null);

  // Language-specific content
  const getLanguageContent = (lang: string) => {
    switch (lang) {
      case 'hi':
        return {
          title: 'दस्तावेज़ अपलोड करें',
          instruction: 'आधार / PAN / वोटर ID की फोटो लें',
          looksGood: 'अच्छा लग रहा है ✅',
          retake: 'फिर से लें 🔄',
          processing: 'प्रोसेसिंग...',
          uploadSuccess: 'अपलोड सफल!',
          back: 'वापस',
          capture: 'कैप्चर करें',
          autoDetect: 'ऑटो-डिटेक्ट हो रहा है...',
          edgeDetection: 'किनारे का पता लगाया जा रहा है...',
          voiceInstruction: 'आधार, PAN या वोटर ID की फोटो लें। कैमरा को दस्तावेज़ के ऊपर रखें।'
        };
      case 'ta':
        return {
          title: 'ஆவணம் பதிவேற்றவும்',
          instruction: 'ஆதார் / PAN / வோட்டர் ID படம் எடுக்கவும்',
          looksGood: 'நன்றாக இருக்கிறது ✅',
          retake: 'மீண்டும் எடுக்கவும் 🔄',
          processing: 'செயலாக்கப்படுகிறது...',
          uploadSuccess: 'பதிவேற்றம் வெற்றி!',
          back: 'திரும்பு',
          capture: 'பிடிக்கவும்',
          autoDetect: 'ஆட்டோ-டிடெக்ட் செய்யப்படுகிறது...',
          edgeDetection: 'விளிம்புகள் கண்டறியப்படுகின்றன...',
          voiceInstruction: 'ஆதார், PAN அல்லது வோட்டர் ID படம் எடுக்கவும்। கேமராவை ஆவணத்தின் மேல் வைக்கவும்।'
        };
      case 'te':
        return {
          title: 'పత్రం అప్లోడ్ చేయండి',
          instruction: 'ఆధార్ / PAN / వోటర్ ID ఫోటో తీయండి',
          looksGood: 'మంచిది కనిపిస్తోంది ✅',
          retake: 'మళ్లీ తీయండి 🔄',
          processing: 'ప్రాసెస్ చేస్తోంది...',
          uploadSuccess: 'అప్లోడ్ విజయవంతం!',
          back: 'వెనుకకు',
          capture: 'క్యాప్చర్ చేయండి',
          autoDetect: 'ఆటో-డిటెక్ట్ చేస్తోంది...',
          edgeDetection: 'అంచులు గుర్తించబడుతున్నాయి...',
          voiceInstruction: 'ఆధార్, PAN లేదా వోటర్ ID ఫోటో తీయండి। కెమెరాను పత్రంపై ఉంచండి।'
        };
      case 'bn':
        return {
          title: 'নথি আপলোড করুন',
          instruction: 'আধার / PAN / ভোটার ID ফটো নিন',
          looksGood: 'ভালো লাগছে ✅',
          retake: 'আবার নিন 🔄',
          processing: 'প্রসেসিং...',
          uploadSuccess: 'আপলোড সফল!',
          back: 'ফিরে যান',
          capture: 'ক্যাপচার করুন',
          autoDetect: 'অটো-ডিটেক্ট হচ্ছে...',
          edgeDetection: 'প্রান্ত সনাক্ত করা হচ্ছে...',
          voiceInstruction: 'আধার, PAN বা ভোটার ID ফটো নিন। ক্যামেরা নথির উপর রাখুন।'
        };
      case 'gu':
        return {
          title: 'દસ્તાવેજ અપલોડ કરો',
          instruction: 'આધાર / PAN / મતદાર ID ફોટો લો',
          looksGood: 'સારું લાગે છે ✅',
          retake: 'ફરીથી લો 🔄',
          processing: 'પ્રોસેસિંગ...',
          uploadSuccess: 'અપલોડ સફળ!',
          back: 'પાછળ',
          capture: 'કેપ્ચર કરો',
          autoDetect: 'ઓટો-ડિટેક્ટ થઈ રહ્યું છે...',
          edgeDetection: 'ધાર શોધાઈ રહી છે...',
          voiceInstruction: 'આધાર, PAN અથવા મતદાર ID ફોટો લો। કેમેરા દસ્તાવેજ પર મૂકો।'
        };
      case 'mr':
        return {
          title: 'दस्तऐवज अपलोड करा',
          instruction: 'आधार / PAN / मतदार ID फोटो घ्या',
          looksGood: 'चांगले दिसत आहे ✅',
          retake: 'पुन्हा घ्या 🔄',
          processing: 'प्रोसेसिंग...',
          uploadSuccess: 'अपलोड यशस्वी!',
          back: 'मागे',
          capture: 'कॅप्चर करा',
          autoDetect: 'ऑटो-डिटेक्ट होत आहे...',
          edgeDetection: 'कडा शोधली जात आहे...',
          voiceInstruction: 'आधार, PAN किंवा मतदार ID फोटो घ्या। कॅमेरा दस्तऐवजावर ठेवा।'
        };
      case 'pa':
        return {
          title: 'ਦਸਤਾਵੇਜ਼ ਅਪਲੋਡ ਕਰੋ',
          instruction: 'ਆਧਾਰ / PAN / ਵੋਟਰ ID ਫੋਟੋ ਲਓ',
          looksGood: 'ਚੰਗਾ ਲੱਗ ਰਿਹਾ ਹੈ ✅',
          retake: 'ਫਿਰ ਲਓ 🔄',
          processing: 'ਪ੍ਰੋਸੈਸਿੰਗ...',
          uploadSuccess: 'ਅਪਲੋਡ ਸਫਲ!',
          back: 'ਵਾਪਸ',
          capture: 'ਕੈਪਚਰ ਕਰੋ',
          autoDetect: 'ਆਟੋ-ਡਿਟੈਕਟ ਹੋ ਰਿਹਾ ਹੈ...',
          edgeDetection: 'ਕਿਨਾਰੇ ਲੱਭੇ ਜਾ ਰਹੇ ਹਨ...',
          voiceInstruction: 'ਆਧਾਰ, PAN ਜਾਂ ਵੋਟਰ ID ਫੋਟੋ ਲਓ। ਕੈਮਰਾ ਦਸਤਾਵੇਜ਼ ਉੱਤੇ ਰੱਖੋ।'
        };
      case 'or':
        return {
          title: 'ଦସ୍ତାବେଜ୍ ଅପଲୋଡ୍ କରନ୍ତୁ',
          instruction: 'ଆଧାର / PAN / ଭୋଟର୍ ID ଫଟୋ ନିଅନ୍ତୁ',
          looksGood: 'ଭଲ ଲାଗୁଛି ✅',
          retake: 'ପୁନର୍ବାର ନିଅନ୍ତୁ 🔄',
          processing: 'ପ୍ରକ୍ରିୟାକରଣ...',
          uploadSuccess: 'ଅପଲୋଡ୍ ସଫଳ!',
          back: 'ପଛକୁ',
          capture: 'କ୍ୟାପ୍ଚର୍ କରନ୍ତୁ',
          autoDetect: 'ଅଟୋ-ଡିଟେକ୍ଟ୍ ହେଉଛି...',
          edgeDetection: 'ଧାର ଖୋଜାଯାଉଛି...',
          voiceInstruction: 'ଆଧାର, PAN କିମ୍ବା ଭୋଟର୍ ID ଫଟୋ ନିଅନ୍ତୁ। କ୍ୟାମେରା ଦସ୍ତାବେଜ୍ ଉପରେ ରଖନ୍ତୁ।'
        };
      case 'as':
        return {
          title: 'কাগজ আপলোড কৰক',
          instruction: 'আধাৰ / PAN / ভোটাৰ ID ফটো লওক',
          looksGood: 'ভাল লাগিছে ✅',
          retake: 'আকৌ লওক 🔄',
          processing: 'প্ৰচেছিং...',
          uploadSuccess: 'আপলোড সফল!',
          back: 'পিছলৈ',
          capture: 'কেপচাৰ কৰক',
          autoDetect: 'অটো-ডিটেক্ট হৈ আছে...',
          edgeDetection: 'কাষৰ সন্ধান কৰা হৈছে...',
          voiceInstruction: 'আধাৰ, PAN বা ভোটাৰ ID ফটো লওক। কেমেৰা কাগজৰ ওপৰত ৰাখক।'
        };
      case 'kn':
        return {
          title: 'ದಾಖಲೆ ಅಪ್ಲೋಡ್ ಮಾಡಿ',
          instruction: 'ಆಧಾರ್ / PAN / ಮತದಾರ ID ಫೋಟೋ ತೆಗೆದುಕೊಳ್ಳಿ',
          looksGood: 'ಒಳ್ಳೆಯದಾಗಿದೆ ✅',
          retake: 'ಮತ್ತೆ ತೆಗೆದುಕೊಳ್ಳಿ 🔄',
          processing: 'ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಲಾಗುತ್ತಿದೆ...',
          uploadSuccess: 'ಅಪ್ಲೋಡ್ ಯಶಸ್ವಿ!',
          back: 'ಹಿಂದಕ್ಕೆ',
          capture: 'ಕ್ಯಾಪ್ಚರ್ ಮಾಡಿ',
          autoDetect: 'ಆಟೋ-ಡಿಟೆಕ್ಟ್ ಆಗುತ್ತಿದೆ...',
          edgeDetection: 'ಅಂಚುಗಳು ಪತ್ತೆಯಾಗುತ್ತಿವೆ...',
          voiceInstruction: 'ಆಧಾರ್, PAN ಅಥವಾ ಮತದಾರ ID ಫೋಟೋ ತೆಗೆದುಕೊಳ್ಳಿ। ಕ್ಯಾಮೆರಾವನ್ನು ದಾಖಲೆಯ ಮೇಲೆ ಇರಿಸಿ।'
        };
      case 'ml':
        return {
          title: 'പ്രമാണം അപ്ലോഡ് ചെയ്യുക',
          instruction: 'ആധാർ / PAN / വോട്ടർ ID ഫോട്ടോ എടുക്കുക',
          looksGood: 'നല്ലതായി തോന്നുന്നു ✅',
          retake: 'വീണ്ടും എടുക്കുക 🔄',
          processing: 'പ്രോസസ്സിംഗ്...',
          uploadSuccess: 'അപ്ലോഡ് വിജയിച്ചു!',
          back: 'തിരികെ',
          capture: 'കാപ്ചർ ചെയ്യുക',
          autoDetect: 'ഓട്ടോ-ഡിറ്റക്റ്റ് ചെയ്യുന്നു...',
          edgeDetection: 'അരികുകൾ കണ്ടെത്തുന്നു...',
          voiceInstruction: 'ആധാർ, PAN അല്ലെങ്കിൽ വോട്ടർ ID ഫോട്ടോ എടുക്കുക। കാമറ പ്രമാണത്തിന്റെ മുകളിൽ വയ്ക്കുക।'
        };
      default: // English
        return {
          title: 'Upload Document',
          instruction: 'Take photo of Aadhaar / PAN / Voter ID',
          looksGood: 'Looks good ✅',
          retake: 'Retake 🔄',
          processing: 'Processing...',
          uploadSuccess: 'Upload Successful!',
          back: 'Back',
          capture: 'Capture',
          autoDetect: 'Auto-detecting...',
          edgeDetection: 'Detecting edges...',
          voiceInstruction: 'Take photo of Aadhaar, PAN or Voter ID. Position camera over the document.'
        };
    }
  };

  const content = getLanguageContent(selectedLanguage);

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
    // Speak instruction on mount
    speakInstruction();
  }, []);

  // Stop audio immediately when voice guidance is disabled
  useEffect(() => {
    if (!isVoiceGuidanceEnabled) {
      Speech.stop();
    }
  }, [isVoiceGuidanceEnabled]);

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

  const handleCapture = async () => {
    if (cameraRef.current && !isCapturing) {
      setIsCapturing(true);
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          base64: false,
        });
        
        setCapturedImage(photo.uri);
        setShowPreview(true);
        
        // Simulate auto-detection
        setTimeout(() => {
          setIsGood(true);
          speakInstruction();
        }, 2000);
        
      } catch (error) {
        console.log('Capture error:', error);
        Alert.alert('Error', 'Failed to capture photo');
      } finally {
        setIsCapturing(false);
      }
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setShowPreview(false);
    setIsGood(null);
  };

  const handleConfirm = async () => {
    setIsProcessing(true);
    
    // Simulate processing with progress
    for (let i = 0; i <= 100; i += 10) {
      setUploadProgress(i);
      Animated.timing(progressAnim, {
        toValue: i / 100,
        duration: 200,
        useNativeDriver: false,
      }).start();
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    // Simulate success
    setTimeout(() => {
      setIsProcessing(false);
      onSuccess({
        type: 'document',
        imageUri: capturedImage,
        extractedData: {
          name: 'John Doe',
          dob: '01/01/1990',
          idNumber: '123456789012',
          documentType: 'Aadhaar'
        }
      });
    }, 1000);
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

        {!showPreview ? (
          /* Camera View */
          <View style={styles.cameraContainer}>
            <CameraView
              ref={cameraRef}
              style={styles.camera}
              facing="back"
            />
            <View style={styles.cameraOverlay}>
              <View style={styles.documentFrame}>
                <View style={styles.corner} style={[styles.corner, styles.topLeft]} />
                <View style={styles.corner} style={[styles.corner, styles.topRight]} />
                <View style={styles.corner} style={[styles.corner, styles.bottomLeft]} />
                <View style={styles.corner} style={[styles.corner, styles.bottomRight]} />
              </View>
              
              <View style={styles.instructionContainer}>
                <MaterialIcons name="camera-alt" size={80} color="#FFFFFF" />
                <Text style={styles.instructionText}>{content.instruction}</Text>
                <Text style={styles.autoDetectText}>{content.autoDetect}</Text>
              </View>
            </View>

            <SafeAreaView style={styles.captureContainer} edges={['bottom']}>
              <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                <TouchableOpacity
                  style={[styles.captureButton, isCapturing && styles.captureButtonDisabled]}
                  onPress={handleCapture}
                  onPressIn={handlePressIn}
                  onPressOut={handlePressOut}
                  disabled={isCapturing}
                >
                  <MaterialIcons 
                    name={isCapturing ? "hourglass-empty" : "camera-alt"} 
                    size={40} 
                    color="#FFFFFF" 
                  />
                </TouchableOpacity>
              </Animated.View>
            </SafeAreaView>
          </View>
        ) : (
          /* Preview View */
          <View style={styles.previewContainer}>
            <Image source={{ uri: capturedImage! }} style={styles.previewImage} />
            
            <SafeAreaView style={styles.previewOverlay} edges={['bottom']}>
              <View style={styles.previewActions}>
                <TouchableOpacity 
                  style={[styles.actionButton, styles.retakeButton]} 
                  onPress={handleRetake}
                >
                  <Text style={styles.actionButtonText}>{content.retake}</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.actionButton, styles.confirmButton]} 
                  onPress={handleConfirm}
                  disabled={isProcessing}
                >
                  <Text style={styles.actionButtonText}>
                    {isProcessing ? content.processing : content.looksGood}
                  </Text>
                </TouchableOpacity>
              </View>
            </SafeAreaView>

            {isProcessing && (
              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <Animated.View 
                    style={[
                      styles.progressFill, 
                      { width: progressAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0%', '100%'],
                      })}
                    ]} 
                  />
                </View>
                <Text style={styles.progressText}>
                  {uploadProgress}% - {content.uploadSuccess}
                </Text>
              </View>
            )}
          </View>
        )}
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
  cameraContainer: {
    flex: 1,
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
  documentFrame: {
    width: width * 0.8,
    height: width * 0.6,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#00FF00',
    borderWidth: 3,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  instructionContainer: {
    position: 'absolute',
    bottom: 100,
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
  autoDetectText: {
    fontSize: 14,
    color: '#CCCCCC',
    textAlign: 'center',
    marginTop: 8,
  },
  captureContainer: {
    position: 'absolute',
    bottom: 50,
    alignSelf: 'center',
    paddingBottom: 20,
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#1A73E8',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  captureButtonDisabled: {
    backgroundColor: '#CCCCCC',
  },
  previewContainer: {
    flex: 1,
  },
  previewImage: {
    flex: 1,
    width: '100%',
    resizeMode: 'contain',
  },
  previewOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingVertical: 20,
    paddingBottom: 30,
  },
  previewActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
  },
  actionButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    minWidth: 120,
    alignItems: 'center',
  },
  retakeButton: {
    backgroundColor: '#FF6B35',
  },
  confirmButton: {
    backgroundColor: '#4CAF50',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  progressContainer: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 16,
    borderRadius: 12,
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

export default DocumentUploadFlow;
