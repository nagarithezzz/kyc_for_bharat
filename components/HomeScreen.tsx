import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  Animated,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';

const { width, height } = Dimensions.get('window');

interface HomeScreenProps {
  selectedLanguage: string;
  onHelpPress: () => void;
  onFlowStart: (flowType: string) => void;
  onOfflineMode: () => void;
  isVoiceGuidanceEnabled: boolean;
  onVoiceGuidanceToggle: (enabled: boolean) => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ selectedLanguage, onHelpPress, onFlowStart, onOfflineMode, isVoiceGuidanceEnabled, onVoiceGuidanceToggle }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Language-specific content
  const getLanguageContent = (lang: string) => {
    switch (lang) {
      case 'hi':
        return {
          title: 'नमस्ते! आपको सत्यापित करते हैं',
          subtitle: 'KYC शुरू करने का तरीका चुनें',
          digilocker: 'डिजिटल लॉकर',
          digilockerTagline: 'तुरंत',
          documentUpload: 'दस्तावेज़ अपलोड',
          documentUploadTagline: 'मैनुअल',
          faceVerification: 'चेहरा सत्यापन',
          faceVerificationTagline: 'सेल्फी',
          help: 'आवाज़ सहायता',
          voiceGuidanceToggle: 'आवाज़ मार्गदर्शन',
          voiceHelp: 'आइए आपको सत्यापित करते हैं। आप डिजिलॉकर, पैन या आधार अपलोड करके मैन्युअल सत्यापन, और चेहरे की सत्यापन के माध्यम से खुद को सत्यापित कर सकते हैं। डिजिलॉकर एक सरकारी पोर्टल है। मैन्युअल अपलोड की हमारी टीम द्वारा जांच की जाएगी। डेटा का उपयोग केवल आपके बैंक KYC के लिए किया जाएगा।'
        };
      case 'ta':
        return {
          title: 'உங்களை சரிபார்க்கலாம்',
          subtitle: 'உங்கள் KYC-ஐத் தொடர ஒரு முறையைத் தேர்ந்தெடுக்கவும்',
          digilocker: 'டிஜிட்டல் லாக்கர்',
          digilockerTagline: 'உடனடியாக ஆவணங்களைப் பெறுங்கள்',
          documentUpload: 'ஆவணம் பதிவேற்றவும்',
          documentUploadTagline: 'ஆதார், PAN அல்லது பிற ID பதிவேற்றவும்',
          faceVerification: 'முக சரிபார்ப்பு',
          faceVerificationTagline: 'உறுதிப்படுத்த ஒரு விரைவான சுய படம் எடுக்கவும்',
          help: 'AI Buddy-உடன் பேசுங்கள்',
          voiceGuidanceToggle: 'குரல் வழிகாட்டுதல்',
          voiceHelp: 'உங்களை சரிபார்ப்போம். நீங்கள் டிஜிலாக்கர், PAN அல்லது ஆதார் பதிவேற்றி கைமுறை சரிபார்ப்பு, மற்றும் முக சரிபார்ப்பு மூலம் உங்களை சரிபார்க்கலாம். டிஜிலாக்கர் ஒரு அரசு போர்டல். கைமுறை பதிவேற்றம் எங்கள் குழுவால் சரிபார்க்கப்படும். தரவு உங்கள் வங்கி KYC க்கு மட்டுமே பயன்படுத்தப்படும்।'
        };
      case 'te':
        return {
          title: 'మిమ్మల్ని ధృవీకరిద్దాం',
          subtitle: 'మీ KYC-ని కొనసాగించడానికి ఒక పద్ధతిని ఎంచుకోండి',
          digilocker: 'డిజిటల్ లాకర్',
          digilockerTagline: 'తక్షణం పత్రాలను పొందండి',
          documentUpload: 'పత్రం అప్లోడ్ చేయండి',
          documentUploadTagline: 'ఆధార్, PAN లేదా ఇతర ID అప్లోడ్ చేయండి',
          faceVerification: 'ముఖ ధృవీకరణ',
          faceVerificationTagline: 'నిర్ధారణ కోసం త్వరిత సెల్ఫీ తీయండి',
          help: 'AI Buddy-తో మాట్లాడండి',
          voiceGuidanceToggle: 'వాయిస్ మార్గదర్శకత్వం',
          voiceHelp: 'మిమ్మల్ని ధృవీకరిద్దాం. మీరు డిజిలాకర్, PAN లేదా ఆధార్ అప్లోడ్ చేసి మాన్యువల్ ధృవీకరణ, మరియు ముఖ ధృవీకరణ ద్వారా మిమ్మల్ని ధృవీకరించుకోవచ్చు. డిజిలాకర్ ఒక ప్రభుత్వ పోర్టల్. మాన్యువల్ అప్లోడ్ మా బృందం ద్వారా ధృవీకరించబడుతుంది. డేటా మీ బ్యాంక్ KYC కోసం మాత్రమే ఉపయోగించబడుతుంది।'
        };
      case 'bn':
        return {
          title: 'আসুন আপনাকে যাচাই করি',
          subtitle: 'আপনার KYC চালিয়ে যেতে একটি পদ্ধতি বেছে নিন',
          digilocker: 'ডিজিটাল লকার',
          digilockerTagline: 'তাত্ক্ষণিকভাবে নথি পান',
          documentUpload: 'নথি আপলোড করুন',
          documentUploadTagline: 'আধার, PAN বা অন্যান্য ID আপলোড করুন',
          faceVerification: 'মুখ যাচাই',
          faceVerificationTagline: 'নিশ্চিত করতে দ্রুত সেলফি নিন',
          help: 'AI Buddy-র সাথে কথা বলুন',
          voiceGuidanceToggle: 'ভয়েস গাইডেন্স',
          voiceHelp: 'আসুন আপনাকে যাচাই করি। আপনি ডিজিলকার, প্যান বা আধার আপলোড করে ম্যানুয়াল যাচাই, এবং মুখের যাচাইয়ের মাধ্যমে নিজেকে যাচাই করতে পারেন। ডিজিলকার একটি সরকারী পোর্টাল। ম্যানুয়াল আপলোড আমাদের দল দ্বারা যাচাই করা হবে। ডেটা শুধুমাত্র আপনার ব্যাঙ্ক KYC এর জন্য ব্যবহার করা হবে।'
        };
      case 'gu':
        return {
          title: 'ચાલો તમને ચકાસીએ',
          subtitle: 'તમારી KYC ચાલુ રાખવા માટે એક પદ્ધતિ પસંદ કરો',
          digilocker: 'ડિજિટલ લોકર',
          digilockerTagline: 'તાત્કાલિક દસ્તાવેજો મેળવો',
          documentUpload: 'દસ્તાવેજ અપલોડ કરો',
          documentUploadTagline: 'આધાર, PAN અથવા અન્ય ID અપલોડ કરો',
          faceVerification: 'ચહેરો ચકાસણી',
          faceVerificationTagline: 'પુષ્ટિ માટે ઝડપી સેલ્ફી લો',
          help: 'AI Buddy-સાથે વાત કરો',
          voiceGuidanceToggle: 'વૉઇસ માર્ગદર્શન',
          voiceHelp: 'ચાલો તમને ચકાસીએ। તમે ડિજિલોકર, PAN અથવા આધાર અપલોડ કરી મેન્યુઅલ ચકાસણી, અને ચહેરાની ચકાસણી દ્વારા તમારી જાતને ચકાસી શકો છો। ડિજિલોકર એક સરકારી પોર્ટલ છે, મેન્યુઅલ અપલોડ અમારી ટીમ દ્વારા ચકાસવામાં આવશે અને ડેટા ફક્ત તમારા બેંક KYC માટે જ વપરાશમાં લેવામાં આવશે।'
        };
      case 'mr':
        return {
          title: 'चला तुम्हाला तपासू',
          subtitle: 'तुमची KYC सुरू ठेवण्यासाठी एक पद्धत निवडा',
          digilocker: 'डिजिटल लॉकर',
          digilockerTagline: 'ताबडतोब कागदपत्रे मिळवा',
          documentUpload: 'दस्तऐवज अपलोड करा',
          documentUploadTagline: 'आधार, PAN किंवा इतर ID अपलोड करा',
          faceVerification: 'चेहरा तपासणी',
          faceVerificationTagline: 'पुष्टीकरणासाठी द्रुत सेल्फी घ्या',
          help: 'AI Buddy-शी बोला',
          voiceGuidanceToggle: 'व्हॉईस मार्गदर्शन',
          voiceHelp: 'चला तुमची पडताळणी करूया। तुम्ही डिजिलॉकर, पैन किंवा आधार अपलोड करून मॅन्युअल पडताळणी, आणि चेहऱ्याची पडताळणी याद्वारे स्वतःची पडताळणी करू शकता। डिजिलॉकर हे सरकारी पोर्टल आहे, मॅन्युअल अपलोड आमच्या टीमद्वारे पडताळले जाईल आणि डेटा फक्त तुमच्या बँक KYC साठी वापरला जाईल।'
        };
      case 'pa':
        return {
          title: 'ਆਓ ਤੁਹਾਨੂੰ ਜਾਂਚੀਏ',
          subtitle: 'ਆਪਣੀ KYC ਜਾਰੀ ਰੱਖਣ ਲਈ ਇੱਕ ਤਰੀਕਾ ਚੁਣੋ',
          digilocker: 'ਡਿਜੀਟਲ ਲੌਕਰ',
          digilockerTagline: 'ਤੁਰੰਤ ਦਸਤਾਵੇਜ਼ ਪ੍ਰਾਪਤ ਕਰੋ',
          documentUpload: 'ਦਸਤਾਵੇਜ਼ ਅਪਲੋਡ ਕਰੋ',
          documentUploadTagline: 'ਆਧਾਰ, PAN ਜਾਂ ਹੋਰ ID ਅਪਲੋਡ ਕਰੋ',
          faceVerification: 'ਚਿਹਰਾ ਜਾਂਚ',
          faceVerificationTagline: 'ਪੁਸ਼ਟੀ ਲਈ ਤੇਜ਼ ਸੈਲਫੀ ਲਓ',
          help: 'AI Buddy-ਨਾਲ ਗੱਲ ਕਰੋ',
          voiceGuidanceToggle: 'ਵੌਇਸ ਗਾਈਡੈਂਸ',
          voiceHelp: 'ਆਓ ਤੁਹਾਨੂੰ ਜਾਂਚੀਏ। ਤੁਸੀਂ ਡਿਜਿਲਾਕਰ, ਪੈਨ ਜਾਂ ਆਧਾਰ ਅਪਲੋਡ ਕਰਕੇ ਮੈਨੂਅਲ ਜਾਂਚ, ਅਤੇ ਚਿਹਰੇ ਦੀ ਜਾਂਚ ਰਾਹੀਂ ਆਪਣੀ ਜਾਂਚ ਕਰ ਸਕਦੇ ਹੋ। ਡਿਜਿਲਾਕਰ ਇੱਕ ਸਰਕਾਰੀ ਪੋਰਟਲ ਹੈ, ਮੈਨੂਅਲ ਅਪਲੋਡ ਸਾਡੀ ਟੀਮ ਦੁਆਰਾ ਜਾਂਚਿਆ ਜਾਵੇਗਾ ਅਤੇ ਡੇਟਾ ਸਿਰਫ ਤੁਹਾਡੇ ਬੈਂਕ KYC ਲਈ ਵਰਤਿਆ ਜਾਵੇਗਾ।'
        };
      case 'or':
        return {
          title: 'ଆସନ୍ତୁ ଆପଣଙ୍କୁ ଯାଞ୍ଚ କରିବା',
          subtitle: 'ଆପଣଙ୍କର KYC ଜାରି ରଖିବା ପାଇଁ ଏକ ପଦ୍ଧତି ବାଛନ୍ତୁ',
          digilocker: 'ଡିଜିଟାଲ୍ ଲକର୍',
          digilockerTagline: 'ତୁରନ୍ତ ଦସ୍ତାବେଜ୍ ପାଆନ୍ତୁ',
          documentUpload: 'ଦସ୍ତାବେଜ୍ ଅପଲୋଡ୍ କରନ୍ତୁ',
          documentUploadTagline: 'ଆଧାର, PAN କିମ୍ବା ଅନ୍ୟ ID ଅପଲୋଡ୍ କରନ୍ତୁ',
          faceVerification: 'ମୁଖ ଯାଞ୍ଚ',
          faceVerificationTagline: 'ନିଶ୍ଚିତକରଣ ପାଇଁ ଦ୍ରୁତ ସେଲଫି ନିଅନ୍ତୁ',
          help: 'AI Buddy-ସହିତ କଥା ହୁଅନ୍ତୁ',
          voiceGuidanceToggle: 'ଭଏସ୍ ଗାଇଡାନ୍ସ',
          voiceHelp: 'ଚାଲନ୍ତୁ ଆପଣଙ୍କୁ ଯାଞ୍ଚ କରିବା। ଆପଣ ଡିଜିଲକର, PAN କିମ୍ବା ଆଧାର ଅପଲୋଡ୍ କରି ମାନୁଆଲ ଯାଞ୍ଚ, ଏବଂ ମୁଖ ଯାଞ୍ଚ ମାଧ୍ୟମରେ ନିଜକୁ ଯାଞ୍ଚ କରିପାରିବେ। ଡିଜିଲକର ଏକ ସରକାରୀ ପୋର୍ଟାଲ, ମାନୁଆଲ ଅପଲୋଡ୍ ଆମ ଦଳ ଦ୍ୱାରା ଯାଞ୍ଚ ହେବ ଏବଂ ଡାଟା କେବଳ ଆପଣଙ୍କ ବ୍ୟାଙ୍କ KYC ପାଇଁ ବ୍ୟବହୃତ ହେବ।'
        };
      case 'as':
        return {
          title: 'আহক আপোনাক যাচাই কৰোঁ',
          subtitle: 'আপোনাৰ KYC অব্যাহত ৰাখিবলৈ এটা পদ্ধতি বাছক',
          digilocker: 'ডিজিটেল লকাৰ',
          digilockerTagline: 'তৎক্ষণাত কাগজ-পত্ৰ পোৱক',
          documentUpload: 'কাগজ আপলোড কৰক',
          documentUploadTagline: 'আধাৰ, PAN বা অন্যান্য ID আপলোড কৰক',
          faceVerification: 'মুখ যাচাই',
          faceVerificationTagline: 'নিশ্চিত কৰিবলৈ দ্ৰুত ছেলফি লওক',
          help: 'AI Buddy-ৰ সৈতে কথা পাতক',
          voiceGuidanceToggle: 'ভয়েছ গাইডেন্স',
          voiceHelp: 'আহক আপোনাক যাচাই কৰোঁ। আপুনি ডিজিলকাৰ, PAN বা আধাৰ আপলোড কৰি মেনুৱেল যাচাই, আৰু মুখৰ যাচাইৰ জৰিয়তে নিজকে যাচাই কৰিব পাৰে। ডিজিলকাৰ এটা চৰকাৰী পৰ্টেল, মেনুৱেল আপলোড আমাৰ দলৰ দ্বাৰা যাচাই কৰা হব আৰু ডেটা কেৱল আপোনাৰ বেংক KYC ৰ বাবে ব্যৱহাৰ কৰা হব।'
        };
      case 'kn':
        return {
          title: 'ನಿಮ್ಮನ್ನು ಪರಿಶೀಲಿಸೋಣ',
          subtitle: 'ನಿಮ್ಮ KYC-ಅನ್ನು ಮುಂದುವರಿಸಲು ಒಂದು ವಿಧಾನವನ್ನು ಆಯ್ಕೆಮಾಡಿ',
          digilocker: 'ಡಿಜಿಟಲ್ ಲಾಕರ್',
          digilockerTagline: 'ತಕ್ಷಣ ದಾಖಲೆಗಳನ್ನು ಪಡೆಯಿರಿ',
          documentUpload: 'ದಾಖಲೆ ಅಪ್ಲೋಡ್ ಮಾಡಿ',
          documentUploadTagline: 'ಆಧಾರ್, PAN ಅಥವಾ ಇತರ ID ಅಪ್ಲೋಡ್ ಮಾಡಿ',
          faceVerification: 'ಮುಖ ಪರಿಶೀಲನೆ',
          faceVerificationTagline: 'ಖಚಿತಪಡಿಸಲು ತ್ವರಿತ ಸೆಲ್ಫಿ ತೆಗೆದುಕೊಳ್ಳಿ',
          help: 'AI Buddy-ಜೊತೆ ಮಾತನಾಡಿ',
          voiceGuidanceToggle: 'ವಾಯ್ಸ್ ಗೈಡೆನ್ಸ್',
          voiceHelp: 'ನಿಮ್ಮನ್ನು ಪರಿಶೀಲಿಸೋಣ। ನೀವು ಡಿಜಿಲಾಕರ್, PAN ಅಥವಾ ಆಧಾರ್ ಅಪ್ಲೋಡ್ ಮಾಡಿ ಮ್ಯಾನುಯಲ್ ಪರಿಶೀಲನೆ, ಮತ್ತು ಮುಖದ ಪರಿಶೀಲನೆ ಮೂಲಕ ನಿಮ್ಮನ್ನು ಪರಿಶೀಲಿಸಬಹುದು। ಡಿಜಿಲಾಕರ್ ಒಂದು ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್, ಮ್ಯಾನುಯಲ್ ಅಪ್ಲೋಡ್ ನಮ್ಮ ತಂಡದಿಂದ ಪರಿಶೀಲಿಸಲ್ಪಡುತ್ತದೆ ಮತ್ತು ಡೇಟಾವನ್ನು ನಿಮ್ಮ ಬ್ಯಾಂಕ್ KYC ಗಾಗಿ ಮಾತ್ರ ಬಳಸಲಾಗುತ್ತದೆ।'
        };
      case 'ml':
        return {
          title: 'നിങ്ങളെ പരിശോധിക്കാം',
          subtitle: 'നിങ്ങളുടെ KYC തുടരാൻ ഒരു രീതി തിരഞ്ഞെടുക്കുക',
          digilocker: 'ഡിജിറ്റൽ ലോക്കർ',
          digilockerTagline: 'ഉടനെ രേഖകൾ നേടുക',
          documentUpload: 'പ്രമാണം അപ്ലോഡ് ചെയ്യുക',
          documentUploadTagline: 'ആധാർ, PAN അല്ലെങ്കിൽ മറ്റ് ID അപ്ലോഡ് ചെയ്യുക',
          faceVerification: 'മുഖ പരിശോധന',
          faceVerificationTagline: 'സ്ഥിരീകരിക്കാൻ വേഗത്തിലുള്ള സെൽഫി എടുക്കുക',
          help: 'AI Buddy-യുമായി സംസാരിക്കുക',
          voiceGuidanceToggle: 'വോയ്സ് ഗൈഡൻസ്',
          voiceHelp: 'നിങ്ങളെ പരിശോധിക്കാം। നിങ്ങൾക്ക് ഡിജിലോക്കർ, PAN അല്ലെങ്കിൽ ആധാർ അപ്ലോഡ് ചെയ്ത് മാനുവൽ പരിശോധന, കൂടാതെ മുഖ പരിശോധനയിലൂടെ നിങ്ങളെ പരിശോധിക്കാം। ഡിജിലോക്കർ ഒരു സർക്കാർ പോർട്ടൽ ആണ്, മാനുവൽ അപ്ലോഡ് ഞങ്ങളുടെ ടീം പരിശോധിക്കും, ഡാറ്റ നിങ്ങളുടെ ബാങ്ക് KYC യ്ക്ക് മാത്രമേ ഉപയോഗിക്കൂ।'
        };
      default: // English
        return {
          title: 'Hello! Let\'s Get You Verified',
          subtitle: 'Choose how you\'d like to start KYC',
          digilocker: 'DigiLocker',
          digilockerTagline: 'Instant',
          documentUpload: 'Upload Document',
          documentUploadTagline: 'Manual',
          faceVerification: 'Face Verification',
          faceVerificationTagline: 'Selfie',
          help: 'Voice Assist',
          voiceGuidanceToggle: 'Voice Guidance',
          voiceHelp: 'Let\'s get you verified. You can verify yourself using DigiLocker, uploading your PAN or Aadhaar for manual verification, and through face verification. DigiLocker is a government portal. Manual upload will be verified by our team. The data is used only for your bank KYC purposes.'
        };
    }
  };

  const content = getLanguageContent(selectedLanguage);

  // Auto-play voice when toggle is enabled, stop when disabled
  useEffect(() => {
    if (isVoiceGuidanceEnabled) {
      // Small delay to ensure component is fully rendered
      const timer = setTimeout(() => {
        playWelcomeVoice();
      }, 500);
      return () => clearTimeout(timer);
    } else {
      // Stop audio immediately when toggle is turned off
      Speech.stop();
    }
  }, [isVoiceGuidanceEnabled]);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const handleDigiLockerPress = () => {
    onFlowStart('digilocker');
  };

  const handleDocumentUploadPress = () => {
    onFlowStart('document');
  };

  const handleFaceVerificationPress = () => {
    onFlowStart('face');
  };

  const playWelcomeVoice = async () => {
    if (!isVoiceGuidanceEnabled) {
      return; // Don't provide voice guidance if toggle is disabled
    }

    try {
      await Speech.speak(content.voiceHelp, {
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

  const handleVoiceGuidanceToggle = () => {
    // Toggle the voice guidance state
    onVoiceGuidanceToggle(!isVoiceGuidanceEnabled);
  };

  const handleChatPress = () => {
    // Chat icon does nothing when clicked
    console.log('Chat pressed - no action');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient
        colors={['#E6F2FF', '#D1E7FF', '#FFFFFF']}
        style={styles.container}
      >
        {/* Background Pattern */}
        <View style={styles.backgroundPattern}>
          <MaterialIcons name="verified" size={90} color="rgba(26, 115, 232, 0.06)" style={styles.patternIcon1} />
          <MaterialIcons name="security" size={70} color="rgba(26, 115, 232, 0.05)" style={styles.patternIcon2} />
          <MaterialIcons name="check-circle" size={80} color="rgba(26, 115, 232, 0.04)" style={styles.patternIcon3} />
          <MaterialIcons name="shield" size={60} color="rgba(26, 115, 232, 0.03)" style={styles.patternIcon4} />
          <MaterialIcons name="lock" size={55} color="rgba(26, 115, 232, 0.025)" style={styles.patternIcon5} />
          <MaterialIcons name="fingerprint" size={50} color="rgba(26, 115, 232, 0.02)" style={styles.patternIcon6} />
          <MaterialIcons name="account-balance" size={45} color="rgba(26, 115, 232, 0.015)" style={styles.patternIcon7} />
        </View>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.illustrationContainer}>
            <View style={styles.personIllustration}>
              <MaterialIcons name="person" size={60} color="#4A90E2" />
              <MaterialIcons name="credit-card" size={40} color="#1A73E8" style={styles.idCard} />
            </View>
          </View>
          <Text style={styles.title}>{content.title}</Text>
          <Text style={styles.subtitle}>{content.subtitle}</Text>
        </View>

        {/* Voice Guidance Toggle */}
        <View style={styles.voiceToggleContainer}>
          <TouchableOpacity 
            style={[styles.voiceToggle, isVoiceGuidanceEnabled && styles.voiceToggleActive]}
            onPress={handleVoiceGuidanceToggle}
          >
            <MaterialIcons 
              name={isVoiceGuidanceEnabled ? "volume-up" : "volume-off"} 
              size={20} 
              color={isVoiceGuidanceEnabled ? "#FFFFFF" : "#666"} 
            />
            <Text style={[styles.voiceToggleText, isVoiceGuidanceEnabled && styles.voiceToggleTextActive]}>
              {content.voiceGuidanceToggle}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Main Tiles */}
        <View style={styles.tilesContainer}>
          {/* DigiLocker Tile */}
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <TouchableOpacity 
              style={[styles.tile, styles.digilockerTile]}
              onPress={handleDigiLockerPress}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
            >
              <View style={styles.tileIllustration}>
                <MaterialIcons name="account-balance-wallet" size={60} color="#FFFFFF" />
              </View>
              <Text style={styles.tileTitle}>{content.digilocker}</Text>
              <Text style={styles.tileTagline}>{content.digilockerTagline}</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Document Upload Tile */}
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <TouchableOpacity 
              style={[styles.tile, styles.uploadTile]}
              onPress={handleDocumentUploadPress}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
            >
              <View style={styles.tileIllustration}>
                <MaterialIcons name="cloud-upload" size={60} color="#FFFFFF" />
              </View>
              <Text style={styles.tileTitle}>{content.documentUpload}</Text>
              <Text style={styles.tileTagline}>{content.documentUploadTagline}</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Face Verification Tile */}
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <TouchableOpacity 
              style={[styles.tile, styles.faceTile]}
              onPress={handleFaceVerificationPress}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
            >
              <View style={styles.tileIllustration}>
                <MaterialIcons name="camera-front" size={60} color="#FFFFFF" />
              </View>
              <Text style={styles.tileTitle}>{content.faceVerification}</Text>
              <Text style={styles.tileTagline}>{content.faceVerificationTagline}</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>

        {/* Help Section */}
        <View style={styles.helpSection}>
          <TouchableOpacity style={styles.chatButton} onPress={handleChatPress}>
            <MaterialIcons 
              name="chat" 
              size={24} 
              color="#FFFFFF" 
            />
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
    paddingHorizontal: 16,
  },
  backgroundPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  patternIcon1: {
    position: 'absolute',
    top: 80,
    right: 20,
  },
  patternIcon2: {
    position: 'absolute',
    top: 180,
    left: 15,
  },
  patternIcon3: {
    position: 'absolute',
    bottom: 180,
    right: 30,
  },
  patternIcon4: {
    position: 'absolute',
    top: 300,
    right: 60,
  },
  patternIcon5: {
    position: 'absolute',
    bottom: 300,
    left: 40,
  },
  patternIcon6: {
    position: 'absolute',
    top: 400,
    right: 60,
  },
  patternIcon7: {
    position: 'absolute',
    bottom: 400,
    right: 20,
  },
  header: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 20,
    zIndex: 1,
    paddingHorizontal: 20,
  },
  illustrationContainer: {
    marginBottom: 16,
    paddingVertical: 8,
  },
  personIllustration: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    width: 80,
    height: 80,
    overflow: 'hidden',
  },
  idCard: {
    position: 'absolute',
    top: 15,
    right: 5,
    transform: [{ rotate: '15deg' }],
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1A73E8',
    textAlign: 'center',
    letterSpacing: -0.5,
    lineHeight: 38,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 18,
    color: '#5F6368',
    textAlign: 'center',
    fontWeight: '500',
    lineHeight: 24,
    maxWidth: width - 60,
  },
  tilesContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    gap: 18,
    zIndex: 1,
    paddingTop: 20,
    paddingBottom: 100,
  },
  tile: {
    width: width - 32,
    minHeight: 130,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  digilockerTile: {
    backgroundColor: '#8E24AA',
  },
  uploadTile: {
    backgroundColor: '#1976D2',
  },
  faceTile: {
    backgroundColor: '#FF6B35',
  },
  tileIllustration: {
    marginBottom: 8,
    alignItems: 'center',
    justifyContent: 'center',
    width: 70,
    height: 70,
    overflow: 'hidden',
  },
  tileTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 2,
    letterSpacing: -0.2,
    lineHeight: 24,
    paddingHorizontal: 8,
  },
  tileTagline: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.95)',
    textAlign: 'center',
    fontWeight: '600',
    lineHeight: 18,
    paddingHorizontal: 4,
  },
  voiceToggleContainer: {
    alignItems: 'center',
    marginBottom: 20,
    zIndex: 1,
  },
  voiceToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  voiceToggleActive: {
    backgroundColor: '#1A73E8',
    borderColor: '#1A73E8',
  },
  voiceToggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginLeft: 8,
  },
  voiceToggleTextActive: {
    color: '#FFFFFF',
  },
  helpSection: {
    position: 'absolute',
    bottom: 40,
    right: 24,
    alignItems: 'center',
    zIndex: 2,
  },
  chatButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#1A73E8',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#1A73E8',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    marginBottom: 10,
  },
});

export default HomeScreen;
