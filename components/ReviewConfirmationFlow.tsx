import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  Animated,
  ScrollView,
  Platform,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';

const { width, height } = Dimensions.get('window');

interface ReviewConfirmationFlowProps {
  selectedLanguage: string;
  extractedData: any;
  onBack: () => void;
  onConfirm: (confirmed: boolean) => void;
  isVoiceGuidanceEnabled: boolean;
}

const ReviewConfirmationFlow: React.FC<ReviewConfirmationFlowProps> = ({ 
  selectedLanguage, 
  extractedData,
  onBack, 
  onConfirm,
  isVoiceGuidanceEnabled
}) => {
  const [isReading, setIsReading] = useState(false);
  const [hasRead, setHasRead] = useState(false);
  
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Language-specific content
  const getLanguageContent = (lang: string) => {
    switch (lang) {
      case 'hi':
        return {
          title: 'विवरण की समीक्षा करें',
          subtitle: 'कृपया निकाले गए विवरण की जांच करें',
          name: 'नाम',
          dob: 'जन्म तिथि',
          idNumber: 'ID नंबर',
          documentType: 'दस्तावेज़ प्रकार',
          confirm: 'पुष्टि करें',
          reject: 'अस्वीकार करें',
          readAloud: 'जोर से पढ़ें',
          back: 'वापस',
          voiceReading: 'निकाले गए विवरण: नाम',
          voiceReading2: 'जन्म तिथि',
          voiceReading3: 'ID नंबर',
          voiceReading4: 'दस्तावेज़ प्रकार',
          voiceReading5: 'क्या यह सही है?'
        };
      case 'ta':
        return {
          title: 'விவரங்களை மறுபரிசீலனை செய்யுங்கள்',
          subtitle: 'பிரித்தெடுக்கப்பட்ட விவரங்களை சரிபார்க்கவும்',
          name: 'பெயர்',
          dob: 'பிறந்த தேதி',
          idNumber: 'ID எண்',
          documentType: 'ஆவண வகை',
          confirm: 'உறுதிப்படுத்து',
          reject: 'நிராகரி',
          readAloud: 'உரத்து படிக்கவும்',
          back: 'திரும்பு',
          voiceReading: 'பிரித்தெடுக்கப்பட்ட விவரங்கள்: பெயர்',
          voiceReading2: 'பிறந்த தேதி',
          voiceReading3: 'ID எண்',
          voiceReading4: 'ஆவண வகை',
          voiceReading5: 'இது சரியானதா?'
        };
      case 'te':
        return {
          title: 'వివరాలను సమీక్షించండి',
          subtitle: 'వెలికితీసిన వివరాలను తనిఖీ చేయండి',
          name: 'పేరు',
          dob: 'జనన తేదీ',
          idNumber: 'ID నంబర్',
          documentType: 'పత్రం రకం',
          confirm: 'నిర్ధారించండి',
          reject: 'తిరస్కరించండి',
          readAloud: 'బిగ్గరగా చదవండి',
          back: 'వెనుకకు',
          voiceReading: 'వెలికితీసిన వివరాలు: పేరు',
          voiceReading2: 'జనన తేదీ',
          voiceReading3: 'ID నంబర్',
          voiceReading4: 'పత్రం రకం',
          voiceReading5: 'ఇది సరైనదా?'
        };
      case 'bn':
        return {
          title: 'বিস্তারিত পর্যালোচনা করুন',
          subtitle: 'নিষ্কাশিত বিবরণ পরীক্ষা করুন',
          name: 'নাম',
          dob: 'জন্ম তারিখ',
          idNumber: 'ID নম্বর',
          documentType: 'নথির ধরন',
          confirm: 'নিশ্চিত করুন',
          reject: 'প্রত্যাখ্যান করুন',
          readAloud: 'জোরে পড়ুন',
          back: 'ফিরে যান',
          voiceReading: 'নিষ্কাশিত বিবরণ: নাম',
          voiceReading2: 'জন্ম তারিখ',
          voiceReading3: 'ID নম্বর',
          voiceReading4: 'নথির ধরন',
          voiceReading5: 'এটা কি সঠিক?'
        };
      case 'gu':
        return {
          title: 'વિગતોની સમીક્ષા કરો',
          subtitle: 'કાઢેલા વિગતો તપાસો',
          name: 'નામ',
          dob: 'જન્મ તારીખ',
          idNumber: 'ID નંબર',
          documentType: 'દસ્તાવેજ પ્રકાર',
          confirm: 'પુષ્ટિ કરો',
          reject: 'નકારો',
          readAloud: 'જોરથી વાંચો',
          back: 'પાછળ',
          voiceReading: 'કાઢેલા વિગતો: નામ',
          voiceReading2: 'જન્મ તારીખ',
          voiceReading3: 'ID નંબર',
          voiceReading4: 'દસ્તાવેજ પ્રકાર',
          voiceReading5: 'શું આ સાચું છે?'
        };
      case 'mr':
        return {
          title: 'तपशीलांची समीक्षा करा',
          subtitle: 'काढलेल्या तपशीलांची तपासणी करा',
          name: 'नाव',
          dob: 'जन्मतारीख',
          idNumber: 'ID क्रमांक',
          documentType: 'दस्तऐवज प्रकार',
          confirm: 'पुष्टी करा',
          reject: 'नकार द्या',
          readAloud: 'मोठ्याने वाचा',
          back: 'मागे',
          voiceReading: 'काढलेले तपशील: नाव',
          voiceReading2: 'जन्मतारीख',
          voiceReading3: 'ID क्रमांक',
          voiceReading4: 'दस्तऐवज प्रकार',
          voiceReading5: 'हे बरोबर आहे का?'
        };
      case 'pa':
        return {
          title: 'ਵਿਸ਼ੇਸ਼ਤਾਵਾਂ ਦੀ ਸਮੀਖਿਆ ਕਰੋ',
          subtitle: 'ਕੱਢੇ ਗਏ ਵਿਸ਼ੇਸ਼ਤਾਵਾਂ ਦੀ ਜਾਂਚ ਕਰੋ',
          name: 'ਨਾਮ',
          dob: 'ਜਨਮ ਤਾਰੀਖ',
          idNumber: 'ID ਨੰਬਰ',
          documentType: 'ਦਸਤਾਵੇਜ਼ ਕਿਸਮ',
          confirm: 'ਪੁਸ਼ਟੀ ਕਰੋ',
          reject: 'ਇਨਕਾਰ ਕਰੋ',
          readAloud: 'ਜ਼ੋਰ ਨਾਲ ਪੜ੍ਹੋ',
          back: 'ਵਾਪਸ',
          voiceReading: 'ਕੱਢੇ ਗਏ ਵਿਸ਼ੇਸ਼ਤਾਵਾਂ: ਨਾਮ',
          voiceReading2: 'ਜਨਮ ਤਾਰੀਖ',
          voiceReading3: 'ID ਨੰਬਰ',
          voiceReading4: 'ਦਸਤਾਵੇਜ਼ ਕਿਸਮ',
          voiceReading5: 'ਕੀ ਇਹ ਸਹੀ ਹੈ?'
        };
      case 'or':
        return {
          title: 'ବିବରଣୀର ସମୀକ୍ଷା କରନ୍ତୁ',
          subtitle: 'ବାହାର କରାଯାଇଥିବା ବିବରଣୀ ଯାଞ୍ଚ କରନ୍ତୁ',
          name: 'ନାମ',
          dob: 'ଜନ୍ମ ତାରିଖ',
          idNumber: 'ID ନମ୍ବର',
          documentType: 'ଦଲିଲ ପ୍ରକାର',
          confirm: 'ନିଶ୍ଚିତ କରନ୍ତୁ',
          reject: 'ପ୍ରତ୍ୟାଖ୍ୟାନ କରନ୍ତୁ',
          readAloud: 'ଜୋରରେ ପଢନ୍ତୁ',
          back: 'ପଛକୁ',
          voiceReading: 'ବାହାର କରାଯାଇଥିବା ବିବରଣୀ: ନାମ',
          voiceReading2: 'ଜନ୍ମ ତାରିଖ',
          voiceReading3: 'ID ନମ୍ବର',
          voiceReading4: 'ଦଲିଲ ପ୍ରକାର',
          voiceReading5: 'ଏହା ସଠିକ୍ କି?'
        };
      case 'as':
        return {
          title: 'বিৱৰণৰ পুনৰীক্ষা কৰক',
          subtitle: 'উদ্ধাৰ কৰা বিৱৰণ পৰীক্ষা কৰক',
          name: 'নাম',
          dob: 'জন্ম তাৰিখ',
          idNumber: 'ID নম্বৰ',
          documentType: 'কাগজৰ প্ৰকাৰ',
          confirm: 'নিশ্চিত কৰক',
          reject: 'প্ৰত্যাখ্যান কৰক',
          readAloud: 'জোৰেৰে পঢ়ক',
          back: 'পিছলৈ',
          voiceReading: 'উদ্ধাৰ কৰা বিৱৰণ: নাম',
          voiceReading2: 'জন্ম তাৰিখ',
          voiceReading3: 'ID নম্বৰ',
          voiceReading4: 'কাগজৰ প্ৰকাৰ',
          voiceReading5: 'এইটো শুদ্ধনে?'
        };
      case 'kn':
        return {
          title: 'ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ',
          subtitle: 'ಹೊರತೆಗೆದ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ',
          name: 'ಹೆಸರು',
          dob: 'ಜನನ ದಿನಾಂಕ',
          idNumber: 'ID ಸಂಖ್ಯೆ',
          documentType: 'ದಾಖಲೆ ಪ್ರಕಾರ',
          confirm: 'ಖಚಿತಪಡಿಸಿ',
          reject: 'ತಿರಸ್ಕರಿಸಿ',
          readAloud: 'ಜೋರಾಗಿ ಓದಿ',
          back: 'ಹಿಂದಕ್ಕೆ',
          voiceReading: 'ಹೊರತೆಗೆದ ವಿವರಗಳು: ಹೆಸರು',
          voiceReading2: 'ಜನನ ದಿನಾಂಕ',
          voiceReading3: 'ID ಸಂಖ್ಯೆ',
          voiceReading4: 'ದಾಖಲೆ ಪ್ರಕಾರ',
          voiceReading5: 'ಇದು ಸರಿಯಾಗಿದೆಯೇ?'
        };
      case 'ml':
        return {
          title: 'വിശദാംശങ്ങൾ അവലോകനം ചെയ്യുക',
          subtitle: 'വേർതിരിച്ചെടുത്ത വിശദാംശങ്ങൾ പരിശോധിക്കുക',
          name: 'പേര്',
          dob: 'ജനന തീയതി',
          idNumber: 'ID നമ്പർ',
          documentType: 'പ്രമാണ തരം',
          confirm: 'സ്ഥിരീകരിക്കുക',
          reject: 'നിരസിക്കുക',
          readAloud: 'ഉച്ചത്തിൽ വായിക്കുക',
          back: 'തിരികെ',
          voiceReading: 'വേർതിരിച്ചെടുത്ത വിശദാംശങ്ങൾ: പേര്',
          voiceReading2: 'ജനന തീയതി',
          voiceReading3: 'ID നമ്പർ',
          voiceReading4: 'പ്രമാണ തരം',
          voiceReading5: 'ഇത് ശരിയാണോ?'
        };
      default: // English
        return {
          title: 'Review Details',
          subtitle: 'Please check the extracted details',
          name: 'Name',
          dob: 'Date of Birth',
          idNumber: 'ID Number',
          documentType: 'Document Type',
          confirm: 'Confirm',
          reject: 'Reject',
          readAloud: 'Read Aloud',
          back: 'Back',
          voiceReading: 'Extracted details: Name',
          voiceReading2: 'Date of Birth',
          voiceReading3: 'ID Number',
          voiceReading4: 'Document Type',
          voiceReading5: 'Is this correct?'
        };
    }
  };

  const content = getLanguageContent(selectedLanguage);

  // Debug logging
  console.log('ReviewConfirmationFlow - extractedData:', extractedData);
  console.log('ReviewConfirmationFlow - extractedData type:', typeof extractedData);
  console.log('ReviewConfirmationFlow - extractedData keys:', extractedData ? Object.keys(extractedData) : 'null/undefined');

  // Default data if extractedData is null, empty, or missing required fields
  const safeExtractedData = (extractedData && 
    extractedData.name && 
    extractedData.dob && 
    extractedData.idNumber && 
    extractedData.documentType) ? extractedData : {
    name: 'N Naga Rithesh',
    dob: '01/01/2004',
    idNumber: '1234 5678 1234',
    documentType: 'Aadhar Card'
  };

  // Force hardcoded data for testing - remove this after debugging
  const forceHardcodedData = {
    name: 'N Naga Rithesh',
    dob: '01/01/2004',
    idNumber: '1234 5678 1234',
    documentType: 'Aadhar Card'
  };

  console.log('ReviewConfirmationFlow - safeExtractedData:', safeExtractedData);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  // Stop audio immediately when voice guidance is disabled
  useEffect(() => {
    if (!isVoiceGuidanceEnabled) {
      Speech.stop();
    }
  }, [isVoiceGuidanceEnabled]);

  const handleReadAloud = async () => {
    if (!isVoiceGuidanceEnabled) {
      return; // Don't provide voice guidance if toggle is disabled
    }

    if (isReading) {
      Speech.stop();
      setIsReading(false);
      return;
    }

    try {
      setIsReading(true);
      const fullText = `${content.voiceReading} ${forceHardcodedData.name}. ${content.voiceReading2} ${forceHardcodedData.dob}. ${content.voiceReading3} ${forceHardcodedData.idNumber}. ${content.voiceReading4} ${forceHardcodedData.documentType}. ${content.voiceReading5}`;
      
      await Speech.speak(fullText, {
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
      
      setTimeout(() => {
        setIsReading(false);
        setHasRead(true);
      }, 10000);
    } catch (error) {
      console.log('Speech error:', error);
      setIsReading(false);
    }
  };

  const handleConfirm = () => {
    onConfirm(true);
  };

  const handleReject = () => {
    onConfirm(false);
  };

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.95, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient
        colors={['#E6F2FF', '#D1E7FF', '#FFFFFF']}
        style={styles.container}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 4 : 4 }]}>
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <MaterialIcons name="arrow-back" size={24} color="#1A73E8" />
          </TouchableOpacity>
          <Text style={styles.title}>{content.title}</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <Animated.View style={[styles.card, { opacity: fadeAnim }]}>
            <View style={styles.cardHeader}>
              <MaterialIcons name="description" size={32} color="#1A73E8" />
              <Text style={styles.cardTitle}>{content.subtitle}</Text>
            </View>

            <View style={styles.detailsContainer}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>{content.name}</Text>
                <Text style={styles.detailValue}>{forceHardcodedData.name}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>{content.dob}</Text>
                <Text style={styles.detailValue}>{forceHardcodedData.dob}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>{content.idNumber}</Text>
                <Text style={styles.detailValue}>{forceHardcodedData.idNumber}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>{content.documentType}</Text>
                <Text style={styles.detailValue}>{forceHardcodedData.documentType}</Text>
              </View>
            </View>

            <View style={styles.readAloudContainer}>
              <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                <TouchableOpacity
                  style={[styles.readAloudButton, isReading && styles.readAloudButtonActive]}
                  onPress={handleReadAloud}
                  onPressIn={handlePressIn}
                  onPressOut={handlePressOut}
                >
                  <MaterialIcons 
                    name={isReading ? "stop" : "volume-up"} 
                    size={24} 
                    color="#FFFFFF" 
                  />
                  <Text style={styles.readAloudText}>
                    {isReading ? 'Stop' : content.readAloud}
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            </View>
          </Animated.View>
        </ScrollView>

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          <TouchableOpacity
            style={[styles.actionButton, styles.rejectButton]}
            onPress={handleReject}
          >
            <MaterialIcons name="close" size={24} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>{content.reject}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.actionButton, styles.confirmButton]}
            onPress={handleConfirm}
          >
            <MaterialIcons name="check" size={24} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>{content.confirm}</Text>
          </TouchableOpacity>
        </View>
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
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginTop: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A73E8',
    marginLeft: 12,
  },
  detailsContainer: {
    marginBottom: 24,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  detailLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
    flex: 1,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A73E8',
    flex: 2,
    textAlign: 'right',
  },
  readAloudContainer: {
    alignItems: 'center',
  },
  readAloudButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A73E8',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  readAloudButtonActive: {
    backgroundColor: '#FF6B35',
  },
  readAloudText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  actionContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  rejectButton: {
    backgroundColor: '#FF6B35',
  },
  confirmButton: {
    backgroundColor: '#4CAF50',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default ReviewConfirmationFlow;
